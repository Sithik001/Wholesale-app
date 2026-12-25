import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { DEMO_USERS } from '../data/seedData';
import { dataService } from '../services/dataService';
import {
  CartItem,
  Order,
  OrderItem,
  OrderStatus,
  Product,
  ProductInput,
  ToastMessage,
  ToastType,
  User,
  UserRole,
} from '../types';
import { generateId, generateOrderNumber } from '../utils/format';

export interface CartTotals {
  totalUnits: number;
  lineCount: number;
  retailTotal: number;
  subtotal: number;
  savingsTotal: number;
}

export interface ResolvedCartItem {
  product: Product;
  quantity: number;
  unitPrice: number;
  retailUnitPrice: number;
  lineTotal: number;
  lineRetailTotal: number;
  minQty: number;
}

interface ActionResult {
  ok: boolean;
  error?: string;
}

interface AppContextValue {
  isHydrating: boolean;
  user: User | null;
  products: Product[];
  cart: CartItem[];
  orders: Order[];
  toast: ToastMessage | null;
  resolvedCart: ResolvedCartItem[];
  cartTotals: CartTotals;
  getUnitPrice: (product: Product, role?: UserRole) => number;
  getMinOrderQty: (product: Product, role?: UserRole) => number;
  loginAsRole: (role: UserRole) => Promise<void>;
  logout: () => Promise<void>;
  addToCart: (productId: string, quantity: number) => ActionResult;
  updateCartQuantity: (productId: string, quantity: number) => ActionResult;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  placeOrder: (note?: string) => Promise<Order | null>;
  addProduct: (input: ProductInput) => Promise<ActionResult>;
  updateProduct: (
    productId: string,
    patch: Partial<ProductInput>
  ) => Promise<ActionResult>;
  toggleProductStock: (productId: string) => Promise<void>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  refreshData: () => Promise<void>;
  showToast: (message: string, type?: ToastType) => void;
  dismissToast: () => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [isHydrating, setIsHydrating] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const showToast = useCallback(
    (message: string, type: ToastType = 'info') => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
      const next: ToastMessage = {
        id: generateId('toast'),
        message,
        type,
      };
      setToast(next);
      toastTimerRef.current = setTimeout(() => {
        setToast((current) => (current?.id === next.id ? null : current));
        toastTimerRef.current = null;
      }, 2800);
    },
    []
  );

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        const data = await dataService.hydrateAll();
        if (!isMounted) return;
        setProducts(data.products);
        setOrders(data.orders);
        setUser(data.session);
        if (data.session && data.session.role !== 'admin') {
          const savedCart = await dataService.loadCart(data.session.id);
          if (isMounted) setCart(savedCart);
        }
      } catch (error) {
        console.warn('Hydration failed', error);
      } finally {
        if (isMounted) setIsHydrating(false);
      }
    })();

    return () => {
      isMounted = false;
    };
  }, []);

  const getUnitPrice = useCallback(
    (product: Product, role?: UserRole): number => {
      const activeRole = role ?? user?.role ?? 'customer';
      return activeRole === 'dealer'
        ? product.wholesalePrice
        : product.retailPrice;
    },
    [user?.role]
  );

  const getMinOrderQty = useCallback(
    (product: Product, role?: UserRole): number => {
      const activeRole = role ?? user?.role ?? 'customer';
      return activeRole === 'dealer' ? Math.max(1, product.moq) : 1;
    },
    [user?.role]
  );

  const persistCartForUser = useCallback(
    (userId: string, nextCart: CartItem[]) => {
      dataService.saveCart(userId, nextCart).catch(() => {
        showToast('Failed to persist cart locally.', 'error');
      });
    },
    [showToast]
  );

  const loginAsRole = useCallback(
    async (role: UserRole) => {
      const demoUser = DEMO_USERS[role];
      setUser(demoUser);
      await dataService.saveSession(demoUser);
      if (role !== 'admin') {
        const savedCart = await dataService.loadCart(demoUser.id);
        setCart(savedCart);
      } else {
        setCart([]);
      }
      showToast(
        `Signed in as ${role.charAt(0).toUpperCase() + role.slice(1)} (${demoUser.email})`,
        'success'
      );
    },
    [showToast]
  );

  const logout = useCallback(async () => {
    setUser(null);
    setCart([]);
    await dataService.clearSession();
    showToast('Signed out. Choose a portal role to continue.', 'info');
  }, [showToast]);

  const addToCart = useCallback(
    (productId: string, quantity: number): ActionResult => {
      if (!user || user.role === 'admin') {
        return { ok: false, error: 'Only Customer and Dealer accounts can add items.' };
      }

      const product = products.find((p) => p.id === productId);
      if (!product) {
        return { ok: false, error: 'Product not found.' };
      }
      if (!product.inStock || product.stockCount <= 0) {
        showToast(`${product.name} is currently out of stock.`, 'error');
        return { ok: false, error: 'Product is out of stock.' };
      }

      const minQty = getMinOrderQty(product, user.role);
      if (product.stockCount < minQty) {
        const msg = `Only ${product.stockCount} in stock — below dealer MOQ of ${minQty}.`;
        showToast(msg, 'error');
        return { ok: false, error: msg };
      }

      if (quantity < minQty) {
        const msg = `Minimum order quantity for dealers is ${minQty} units.`;
        showToast(msg, 'error');
        return { ok: false, error: msg };
      }

      const existing = cart.find((item) => item.productId === productId);
      const nextQty = (existing?.quantity ?? 0) + quantity;
      if (nextQty > product.stockCount) {
        const remaining = product.stockCount - (existing?.quantity ?? 0);
        const msg =
          remaining > 0
            ? `Only ${remaining} more unit(s) available in stock.`
            : `Maximum stock (${product.stockCount}) already in cart.`;
        showToast(msg, 'error');
        return { ok: false, error: msg };
      }

      const nextCart = existing
        ? cart.map((item) =>
            item.productId === productId ? { ...item, quantity: nextQty } : item
          )
        : [...cart, { productId, quantity: nextQty }];

      setCart(nextCart);
      persistCartForUser(user.id, nextCart);
      showToast(`Added ${quantity} × ${product.name} to cart.`, 'success');
      return { ok: true };
    },
    [cart, getMinOrderQty, persistCartForUser, products, showToast, user]
  );

  const updateCartQuantity = useCallback(
    (productId: string, quantity: number): ActionResult => {
      if (!user || user.role === 'admin') {
        return { ok: false, error: 'Cart is unavailable for admin role.' };
      }

      const product = products.find((p) => p.id === productId);
      if (!product) {
        return { ok: false, error: 'Product no longer exists.' };
      }

      const minQty = getMinOrderQty(product, user.role);
      if (quantity < minQty) {
        const msg =
          user.role === 'dealer'
            ? `Dealer MOQ requires at least ${minQty} units.`
            : 'Quantity must be at least 1.';
        showToast(msg, 'error');
        return { ok: false, error: msg };
      }

      if (quantity > product.stockCount) {
        const msg = `Only ${product.stockCount} unit(s) currently in stock.`;
        showToast(msg, 'error');
        return { ok: false, error: msg };
      }

      const nextCart = cart.map((item) =>
        item.productId === productId ? { ...item, quantity } : item
      );
      setCart(nextCart);
      persistCartForUser(user.id, nextCart);
      return { ok: true };
    },
    [cart, getMinOrderQty, persistCartForUser, products, showToast, user]
  );

  const removeFromCart = useCallback(
    (productId: string) => {
      if (!user) return;
      const product = products.find((p) => p.id === productId);
      const nextCart = cart.filter((item) => item.productId !== productId);
      setCart(nextCart);
      persistCartForUser(user.id, nextCart);
      showToast(
        product ? `Removed ${product.name} from cart.` : 'Item removed from cart.',
        'info'
      );
    },
    [cart, persistCartForUser, products, showToast, user]
  );

  const clearCart = useCallback(() => {
    if (!user) return;
    setCart([]);
    dataService.clearCart(user.id).catch(() => {});
  }, [user]);

  const resolvedCart = useMemo<ResolvedCartItem[]>(() => {
    if (!user || user.role === 'admin') return [];
    const results: ResolvedCartItem[] = [];
    for (const item of cart) {
      const product = products.find((p) => p.id === item.productId);
      if (!product) continue;
      const unitPrice = getUnitPrice(product, user.role);
      const retailUnitPrice = product.retailPrice;
      const minQty = getMinOrderQty(product, user.role);
      results.push({
        product,
        quantity: item.quantity,
        unitPrice,
        retailUnitPrice,
        lineTotal: unitPrice * item.quantity,
        lineRetailTotal: retailUnitPrice * item.quantity,
        minQty,
      });
    }
    return results;
  }, [cart, getMinOrderQty, getUnitPrice, products, user]);

  const cartTotals = useMemo<CartTotals>(() => {
    return resolvedCart.reduce<CartTotals>(
      (acc, row) => ({
        totalUnits: acc.totalUnits + row.quantity,
        lineCount: acc.lineCount + 1,
        retailTotal: acc.retailTotal + row.lineRetailTotal,
        subtotal: acc.subtotal + row.lineTotal,
        savingsTotal:
          acc.savingsTotal + Math.max(0, row.lineRetailTotal - row.lineTotal),
      }),
      {
        totalUnits: 0,
        lineCount: 0,
        retailTotal: 0,
        subtotal: 0,
        savingsTotal: 0,
      }
    );
  }, [resolvedCart]);

  const placeOrder = useCallback(
    async (note?: string): Promise<Order | null> => {
      if (!user || user.role === 'admin') {
        showToast('Sign in as Customer or Dealer to place orders.', 'error');
        return null;
      }
      if (resolvedCart.length === 0) {
        showToast('Your cart is empty.', 'error');
        return null;
      }

      // Validate stock & MOQ at checkout time
      for (const row of resolvedCart) {
        if (!row.product.inStock || row.product.stockCount <= 0) {
          showToast(
            `${row.product.name} is out of stock. Please remove it to continue.`,
            'error'
          );
          return null;
        }
        if (row.quantity < row.minQty) {
          showToast(
            `${row.product.name} requires a minimum of ${row.minQty} units.`,
            'error'
          );
          return null;
        }
        if (row.quantity > row.product.stockCount) {
          showToast(
            `Only ${row.product.stockCount} units of ${row.product.name} remain in stock.`,
            'error'
          );
          return null;
        }
      }

      const orderItems: OrderItem[] = resolvedCart.map((row) => ({
        productId: row.product.id,
        name: row.product.name,
        sku: row.product.sku,
        quantity: row.quantity,
        unitPrice: row.unitPrice,
        retailUnitPrice: row.retailUnitPrice,
        lineTotal: row.lineTotal,
      }));

      const newOrder: Order = {
        id: generateId('ord'),
        orderNumber: generateOrderNumber(),
        userId: user.id,
        userEmail: user.email,
        userName: user.name,
        role: user.role,
        items: orderItems,
        retailTotal: cartTotals.retailTotal,
        totalAmount: cartTotals.subtotal,
        savingsAmount: cartTotals.savingsTotal,
        status: 'Pending',
        note: note?.trim() ? note.trim() : undefined,
        createdAt: new Date().toISOString(),
      };

      // Deduct inventory atomically with order placement
      const updatedProducts = products.map((product) => {
        const line = resolvedCart.find((r) => r.product.id === product.id);
        if (!line) return product;
        const nextStock = Math.max(0, product.stockCount - line.quantity);
        return {
          ...product,
          stockCount: nextStock,
          inStock: nextStock > 0 ? product.inStock : false,
          updatedAt: new Date().toISOString(),
        };
      });

      const updatedOrders = [newOrder, ...orders];
      setOrders(updatedOrders);
      setProducts(updatedProducts);
      setCart([]);

      try {
        await Promise.all([
          dataService.saveOrders(updatedOrders),
          dataService.saveProducts(updatedProducts),
          dataService.clearCart(user.id),
        ]);
        showToast(`Order ${newOrder.orderNumber} placed!`, 'success');
        return newOrder;
      } catch {
        showToast('Order created, but failed to persist locally.', 'error');
        return newOrder;
      }
    },
    [cartTotals, orders, products, resolvedCart, showToast, user]
  );

  const addProduct = useCallback(
    async (input: ProductInput): Promise<ActionResult> => {
      if (user?.role !== 'admin') {
        return { ok: false, error: 'Admin permission required.' };
      }
      const newProduct: Product = {
        ...input,
        id: generateId('prod'),
        updatedAt: new Date().toISOString(),
      };
      const nextProducts = [newProduct, ...products];
      setProducts(nextProducts);
      try {
        await dataService.saveProducts(nextProducts);
        showToast(`Added "${newProduct.name}" to catalog.`, 'success');
        return { ok: true };
      } catch {
        showToast('Failed to save product.', 'error');
        return { ok: false, error: 'Failed to save product.' };
      }
    },
    [products, showToast, user?.role]
  );

  const updateProduct = useCallback(
    async (
      productId: string,
      patch: Partial<ProductInput>
    ): Promise<ActionResult> => {
      if (user?.role !== 'admin') {
        return { ok: false, error: 'Admin permission required.' };
      }
      const exists = products.some((p) => p.id === productId);
      if (!exists) {
        return { ok: false, error: 'Product not found.' };
      }
      const nextProducts = products.map((product) =>
        product.id === productId
          ? { ...product, ...patch, updatedAt: new Date().toISOString() }
          : product
      );
      setProducts(nextProducts);
      try {
        await dataService.saveProducts(nextProducts);
        showToast('Product updated successfully.', 'success');
        return { ok: true };
      } catch {
        showToast('Failed to update product.', 'error');
        return { ok: false, error: 'Failed to update product.' };
      }
    },
    [products, showToast, user?.role]
  );

  const toggleProductStock = useCallback(
    async (productId: string) => {
      if (user?.role !== 'admin') return;
      const target = products.find((p) => p.id === productId);
      if (!target) return;
      const nextInStock = !target.inStock;
      const nextStockCount =
        nextInStock && target.stockCount === 0 ? 10 : target.stockCount;
      const nextProducts = products.map((product) =>
        product.id === productId
          ? {
              ...product,
              inStock: nextInStock,
              stockCount: nextStockCount,
              updatedAt: new Date().toISOString(),
            }
          : product
      );
      setProducts(nextProducts);
      try {
        await dataService.saveProducts(nextProducts);
        showToast(
          `${target.name} marked ${nextInStock ? 'In Stock' : 'Out of Stock'}.`,
          nextInStock ? 'success' : 'info'
        );
      } catch {
        showToast('Failed to save stock status.', 'error');
      }
    },
    [products, showToast, user?.role]
  );

  const updateOrderStatus = useCallback(
    async (orderId: string, status: OrderStatus) => {
      if (user?.role !== 'admin') return;
      const target = orders.find((o) => o.id === orderId);
      if (!target) return;
      const nextOrders = orders.map((order) =>
        order.id === orderId ? { ...order, status } : order
      );
      setOrders(nextOrders);
      try {
        await dataService.saveOrders(nextOrders);
        showToast(`Order ${target.orderNumber} updated to ${status}.`, 'success');
      } catch {
        showToast('Failed to update order status.', 'error');
      }
    },
    [orders, showToast, user?.role]
  );

  const refreshData = useCallback(async () => {
    try {
      const [nextProducts, nextOrders] = await Promise.all([
        dataService.loadProducts(),
        dataService.loadOrders(),
      ]);
      setProducts(nextProducts);
      setOrders(nextOrders);
      if (user && user.role !== 'admin') {
        const nextCart = await dataService.loadCart(user.id);
        setCart(nextCart);
      }
    } catch {
      showToast('Could not refresh local data.', 'error');
    }
  }, [showToast, user]);

  const value = useMemo<AppContextValue>(
    () => ({
      isHydrating,
      user,
      products,
      cart,
      orders,
      toast,
      resolvedCart,
      cartTotals,
      getUnitPrice,
      getMinOrderQty,
      loginAsRole,
      logout,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      placeOrder,
      addProduct,
      updateProduct,
      toggleProductStock,
      updateOrderStatus,
      refreshData,
      showToast,
      dismissToast,
    }),
    [
      addProduct,
      addToCart,
      cart,
      cartTotals,
      clearCart,
      dismissToast,
      getMinOrderQty,
      getUnitPrice,
      isHydrating,
      loginAsRole,
      logout,
      orders,
      placeOrder,
      products,
      refreshData,
      removeFromCart,
      resolvedCart,
      showToast,
      toast,
      toggleProductStock,
      updateCartQuantity,
      updateOrderStatus,
      updateProduct,
      user,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside <AppProvider>.');
  }
  return ctx;
}
