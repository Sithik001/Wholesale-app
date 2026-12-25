import { OrderStatus, UserRole } from '../types';

export const colors = {
  background: '#F4F6FA',
  surface: '#FFFFFF',
  surfaceAlt: '#F8FAFC',
  border: '#E2E8F0',
  borderStrong: '#CBD5E1',
  textPrimary: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#64748B',
  primary: '#1E40AF',
  primaryDark: '#1E3A8A',
  primaryLight: '#DBEAFE',
  success: '#047857',
  successLight: '#D1FAE5',
  warning: '#B45309',
  warningLight: '#FEF3C7',
  danger: '#B91C1C',
  dangerLight: '#FEE2E2',
  info: '#0369A1',
  infoLight: '#E0F2FE',
  overlay: 'rgba(15, 23, 42, 0.5)',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
};

export const shadow = {
  card: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  elevated: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 6,
  },
};

export const roleTheme: Record<
  UserRole,
  {
    label: string;
    shortLabel: string;
    color: string;
    bg: string;
    border: string;
  }
> = {
  customer: {
    label: 'Customer Portal',
    shortLabel: 'CUSTOMER',
    color: '#1D4ED8',
    bg: '#DBEAFE',
    border: '#93C5FD',
  },
  dealer: {
    label: 'Dealer Portal',
    shortLabel: 'DEALER',
    color: '#047857',
    bg: '#D1FAE5',
    border: '#6EE7B7',
  },
  admin: {
    label: 'Admin Portal',
    shortLabel: 'ADMIN',
    color: '#6D28D9',
    bg: '#EDE9FE',
    border: '#C4B5FD',
  },
};

export const statusTheme: Record<
  OrderStatus,
  {
    color: string;
    bg: string;
    border: string;
  }
> = {
  Pending: {
    color: '#B45309',
    bg: '#FEF3C7',
    border: '#FCD34D',
  },
  Approved: {
    color: '#1D4ED8',
    bg: '#DBEAFE',
    border: '#93C5FD',
  },
  Shipped: {
    color: '#6D28D9',
    bg: '#EDE9FE',
    border: '#C4B5FD',
  },
  Delivered: {
    color: '#047857',
    bg: '#D1FAE5',
    border: '#6EE7B7',
  },
};

export const ORDER_STATUS_STEPS: OrderStatus[] = [
  'Pending',
  'Approved',
  'Shipped',
  'Delivered',
];
