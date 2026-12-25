import AsyncStorage from '@react-native-async-storage/async-storage';
import { INITIAL_ORDERS, INITIAL_PRODUCTS } from '../data/seedData';
import { CartItem, Order, Product, User } from '../types';

const STORAGE_KEYS = {
  SESSION: '@califnco/session_v1',
  PRODUCTS: '@califnco/products_v1',
  CART_PREFIX: '@califnco/cart_v1_',
  ORDERS: '@califnco/orders_v1',
} as const;

export interface HydratedData {
  session: User | null;
  products: Product[];
  orders: Order[];
}

async function readJson<T>(key: string): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch (error) {
    console.warn(`[dataService] Failed to read key "${key}"`, error);
    return null;
  }
}

async function writeJson<T>(key: string, value: T): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn(`[dataService] Failed to write key "${key}"`, error);
    throw new Error('Unable to save changes to device storage.');
  }
}

export const dataService = {
  async hydrateAll(): Promise<HydratedData> {
    const [session, storedProducts, storedOrders] = await Promise.all([
      readJson<User>(STORAGE_KEYS.SESSION),
      readJson<Product[]>(STORAGE_KEYS.PRODUCTS),
      readJson<Order[]>(STORAGE_KEYS.ORDERS),
    ]);

    let products = storedProducts;
    if (!Array.isArray(products) || products.length === 0) {
      products = INITIAL_PRODUCTS;
      await writeJson(STORAGE_KEYS.PRODUCTS, products);
    }

    let orders = storedOrders;
    if (!Array.isArray(orders)) {
      orders = INITIAL_ORDERS;
      await writeJson(STORAGE_KEYS.ORDERS, orders);
    }

    return {
      session: session ?? null,
      products,
      orders,
    };
  },

  async saveSession(user: User): Promise<void> {
    await writeJson(STORAGE_KEYS.SESSION, user);
  },

  async clearSession(): Promise<void> {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.SESSION);
    } catch (error) {
      console.warn('[dataService] Failed to clear session', error);
    }
  },

  async loadProducts(): Promise<Product[]> {
    const stored = await readJson<Product[]>(STORAGE_KEYS.PRODUCTS);
    if (Array.isArray(stored) && stored.length > 0) {
      return stored;
    }
    await writeJson(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS);
    return INITIAL_PRODUCTS;
  },

  async saveProducts(products: Product[]): Promise<void> {
    await writeJson(STORAGE_KEYS.PRODUCTS, products);
  },

  async resetProducts(): Promise<Product[]> {
    await writeJson(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS);
    return INITIAL_PRODUCTS;
  },

  async loadCart(userId: string): Promise<CartItem[]> {
    const stored = await readJson<CartItem[]>(
      `${STORAGE_KEYS.CART_PREFIX}${userId}`
    );
    return Array.isArray(stored) ? stored : [];
  },

  async saveCart(userId: string, cart: CartItem[]): Promise<void> {
    await writeJson(`${STORAGE_KEYS.CART_PREFIX}${userId}`, cart);
  },

  async clearCart(userId: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(`${STORAGE_KEYS.CART_PREFIX}${userId}`);
    } catch (error) {
      console.warn('[dataService] Failed to clear cart', error);
    }
  },

  async loadOrders(): Promise<Order[]> {
    const stored = await readJson<Order[]>(STORAGE_KEYS.ORDERS);
    if (Array.isArray(stored)) {
      return stored;
    }
    await writeJson(STORAGE_KEYS.ORDERS, INITIAL_ORDERS);
    return INITIAL_ORDERS;
  },

  async saveOrders(orders: Order[]): Promise<void> {
    await writeJson(STORAGE_KEYS.ORDERS, orders);
  },
};
