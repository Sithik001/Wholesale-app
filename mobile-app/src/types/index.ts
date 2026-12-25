export type UserRole = 'customer' | 'dealer' | 'admin';

export type OrderStatus = 'Pending' | 'Approved' | 'Shipped' | 'Delivered';

export type ProductCategory =
  | 'Audio'
  | 'Power'
  | 'Smart Home'
  | 'Lighting'
  | 'Accessories';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  businessName?: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: ProductCategory;
  imagePlaceholder: {
    icon: string;
    bgColor: string;
    accentColor: string;
    label: string;
  };
  retailPrice: number; // INR
  wholesalePrice: number; // INR
  moq: number; // Minimum Order Quantity for dealers
  stockCount: number;
  inStock: boolean;
  warranty: string;
  description: string;
  updatedAt: string;
}

export type ProductInput = Omit<Product, 'id' | 'updatedAt'>;

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface OrderItem {
  productId: string;
  name: string;
  sku: string;
  quantity: number;
  unitPrice: number;
  retailUnitPrice: number;
  lineTotal: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  userEmail: string;
  userName: string;
  role: Exclude<UserRole, 'admin'>;
  items: OrderItem[];
  retailTotal: number;
  totalAmount: number;
  savingsAmount: number;
  status: OrderStatus;
  note?: string;
  createdAt: string;
}

export type ToastType = 'success' | 'error' | 'info';

export interface ToastMessage {
  id: string;
  message: string;
  type: ToastType;
}

export type CatalogStackParamList = {
  CatalogHome: undefined;
  ProductDetails: { productId: string };
};

export type ShopTabParamList = {
  CatalogTab: undefined;
  CartTab: undefined;
  OrdersTab: undefined;
};

export type RootStackParamList = {
  Login: undefined;
  ShopTabs: undefined;
  AdminDashboard: undefined;
};
