import React, { useMemo, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { RoleHeader } from '../components/RoleHeader';
import { ProductVisual } from '../components/ProductVisual';
import { ProductFormModal } from '../components/ProductFormModal';
import { OrderStatusBadge, StockStatusBadge } from '../components/StatusBadge';
import { EmptyState } from '../components/StateViews';
import { Order, OrderStatus, Product, ProductInput } from '../types';
import {
  calculateSavingsPercent,
  formatDateTime,
  formatINR,
} from '../utils/format';
import {
  ORDER_STATUS_STEPS,
  colors,
  radius,
  roleTheme,
  shadow,
  spacing,
  statusTheme,
} from '../theme';

type AdminTab = 'products' | 'orders';
type OrderFilter = 'All' | OrderStatus;

const ORDER_FILTERS: OrderFilter[] = ['All', ...ORDER_STATUS_STEPS];

export const AdminDashboardScreen: React.FC = () => {
  const {
    products,
    orders,
    addProduct,
    updateProduct,
    toggleProductStock,
    updateOrderStatus,
    refreshData,
  } = useApp();

  const [activeTab, setActiveTab] = useState<AdminTab>('products');
  const [productQuery, setProductQuery] = useState('');
  const [orderFilter, setOrderFilter] = useState<OrderFilter>('All');
  const [modalVisible, setModalVisible] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const metrics = useMemo(() => {
    const pendingOrders = orders.filter((o) => o.status === 'Pending').length;
    const totalRevenue = orders.reduce((sum, o) => sum + o.totalAmount, 0);
    const outOfStockCount = products.filter(
      (p) => !p.inStock || p.stockCount <= 0
    ).length;
    return {
      totalProducts: products.length,
      totalOrders: orders.length,
      pendingOrders,
      totalRevenue,
      outOfStockCount,
    };
  }, [orders, products]);

  const filteredProducts = useMemo(() => {
    const q = productQuery.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }, [productQuery, products]);

  const filteredOrders = useMemo(() => {
    if (orderFilter === 'All') return orders;
    return orders.filter((o) => o.status === orderFilter);
  }, [orderFilter, orders]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await refreshData();
    setRefreshing(false);
  };

  const openAddModal = () => {
    setEditingProduct(null);
    setModalVisible(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setModalVisible(true);
  };

  const handleFormSubmit = async (
    payload: ProductInput,
    editingId?: string
  ) => {
    if (editingId) {
      return updateProduct(editingId, payload);
    }
    return addProduct(payload);
  };

  const summaryHeader = (
    <View style={styles.headerBlock}>
      <View style={styles.kpiGrid}>
        <View style={styles.kpiCard}>
          <View style={[styles.kpiIcon, { backgroundColor: colors.primaryLight }]}>
            <Ionicons name="cube-outline" size={18} color={colors.primary} />
          </View>
          <Text style={styles.kpiValue}>{metrics.totalProducts}</Text>
          <Text style={styles.kpiLabel}>Total Products</Text>
          {metrics.outOfStockCount > 0 ? (
            <Text style={styles.kpiSubWarn}>
              {metrics.outOfStockCount} out of stock
            </Text>
          ) : (
            <Text style={styles.kpiSubGood}>All in stock</Text>
          )}
        </View>

        <View style={styles.kpiCard}>
          <View style={[styles.kpiIcon, { backgroundColor: colors.infoLight }]}>
            <Ionicons name="receipt-outline" size={18} color={colors.info} />
          </View>
          <Text style={styles.kpiValue}>{metrics.totalOrders}</Text>
          <Text style={styles.kpiLabel}>Total Orders</Text>
          <Text style={styles.kpiSubMuted}>Customer & Dealer</Text>
        </View>

        <View style={styles.kpiCard}>
          <View style={[styles.kpiIcon, { backgroundColor: colors.warningLight }]}>
            <Ionicons name="time-outline" size={18} color={colors.warning} />
          </View>
          <Text style={styles.kpiValue}>{metrics.pendingOrders}</Text>
          <Text style={styles.kpiLabel}>Pending Orders</Text>
          <Text style={styles.kpiSubMuted}>Awaiting action</Text>
        </View>

        <View style={styles.kpiCard}>
          <View style={[styles.kpiIcon, { backgroundColor: colors.successLight }]}>
            <Ionicons name="wallet-outline" size={18} color={colors.success} />
          </View>
          <Text style={styles.kpiValue} numberOfLines={1} adjustsFontSizeToFit>
            {formatINR(metrics.totalRevenue)}
          </Text>
          <Text style={styles.kpiLabel}>Total Revenue</Text>
          <Text style={styles.kpiSubMuted}>Combined INR</Text>
        </View>
      </View>

      <View style={styles.segmentWrap}>
        <TouchableOpacity
          style={[
            styles.segmentBtn,
            activeTab === 'products' && styles.segmentBtnActive,
          ]}
          onPress={() => setActiveTab('products')}
          activeOpacity={0.85}
        >
          <Ionicons
            name="cube"
            size={15}
            color={
              activeTab === 'products' ? colors.surface : colors.textSecondary
            }
          />
          <Text
            style={[
              styles.segmentText,
              activeTab === 'products' && styles.segmentTextActive,
            ]}
          >
            Manage Products ({products.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.segmentBtn,
            activeTab === 'orders' && styles.segmentBtnActive,
          ]}
          onPress={() => setActiveTab('orders')}
          activeOpacity={0.85}
        >
          <Ionicons
            name="list"
            size={15}
            color={
              activeTab === 'orders' ? colors.surface : colors.textSecondary
            }
          />
          <Text
            style={[
              styles.segmentText,
              activeTab === 'orders' && styles.segmentTextActive,
            ]}
          >
            Manage Orders ({orders.length})
          </Text>
        </TouchableOpacity>
      </View>

      {activeTab === 'products' ? (
        <View style={styles.toolbarRow}>
          <View style={styles.searchWrap}>
            <Ionicons
              name="search-outline"
              size={17}
              color={colors.textMuted}
            />
            <TextInput
              style={styles.searchInput}
              placeholder="Search SKU or name..."
              placeholderTextColor={colors.textMuted}
              value={productQuery}
              onChangeText={setProductQuery}
            />
            {productQuery.length > 0 ? (
              <TouchableOpacity onPress={() => setProductQuery('')}>
                <Ionicons
                  name="close-circle"
                  size={17}
                  color={colors.textMuted}
                />
              </TouchableOpacity>
            ) : null}
          </View>
          <TouchableOpacity
            style={styles.addProductBtn}
            onPress={openAddModal}
            activeOpacity={0.85}
          >
            <Ionicons name="add" size={18} color={colors.surface} />
            <Text style={styles.addProductText}>Add</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterChipsRow}
        >
          {ORDER_FILTERS.map((filter) => {
            const active = orderFilter === filter;
            return (
              <TouchableOpacity
                key={filter}
                style={[
                  styles.filterChip,
                  active && styles.filterChipActive,
                ]}
                onPress={() => setOrderFilter(filter)}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    active && styles.filterChipTextActive,
                  ]}
                >
                  {filter}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      )}
    </View>
  );

  const renderProduct = ({ item }: { item: Product }) => {
    const marginPct = calculateSavingsPercent(
      item.retailPrice,
      item.wholesalePrice
    );
    const available = item.inStock && item.stockCount > 0;

    return (
      <View style={styles.productCard}>
        <View style={styles.productTop}>
          <ProductVisual
            placeholder={item.imagePlaceholder}
            size="sm"
            outOfStock={!available}
          />
          <View style={styles.productMeta}>
            <View style={styles.productTitleRow}>
              <Text style={styles.productName} numberOfLines={2}>
                {item.name}
              </Text>
              <TouchableOpacity
                style={styles.editBtn}
                onPress={() => openEditModal(item)}
                accessibilityLabel={`Edit ${item.name}`}
              >
                <Ionicons
                  name="create-outline"
                  size={16}
                  color={colors.primary}
                />
                <Text style={styles.editBtnText}>Edit</Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.productSku}>
              {item.sku} • {item.category} • MOQ {item.moq}
            </Text>

            <View style={styles.priceGrid}>
              <View style={styles.priceBox}>
                <Text style={styles.priceBoxLabel}>Retail</Text>
                <Text style={styles.priceBoxVal}>
                  {formatINR(item.retailPrice)}
                </Text>
              </View>
              <View style={styles.priceBox}>
                <Text style={styles.priceBoxLabel}>Wholesale</Text>
                <Text style={[styles.priceBoxVal, { color: colors.success }]}>
                  {formatINR(item.wholesalePrice)}
                </Text>
              </View>
              <View style={styles.priceBox}>
                <Text style={styles.priceBoxLabel}>Discount</Text>
                <Text style={styles.priceBoxVal}>{marginPct}%</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.productFooter}>
          <StockStatusBadge
            inStock={item.inStock}
            stockCount={item.stockCount}
          />
          <View style={styles.stockToggleWrap}>
            <Text style={styles.stockToggleLabel}>
              {item.inStock ? 'In Stock' : 'Out'}
            </Text>
            <Switch
              value={item.inStock}
              onValueChange={() => toggleProductStock(item.id)}
              trackColor={{ false: colors.borderStrong, true: '#6EE7B7' }}
              thumbColor={item.inStock ? colors.success : '#F8FAFC'}
            />
          </View>
        </View>
      </View>
    );
  };

  const renderOrder = ({ item }: { item: Order }) => {
    const rTheme = roleTheme[item.role];

    return (
      <View style={styles.orderCard}>
        <View style={styles.orderHeader}>
          <View style={styles.orderHeaderLeft}>
            <View style={styles.orderNumberRow}>
              <Text style={styles.orderNum}>{item.orderNumber}</Text>
              <View
                style={[
                  styles.roleBadge,
                  { backgroundColor: rTheme.bg, borderColor: rTheme.border },
                ]}
              >
                <Text style={[styles.roleBadgeText, { color: rTheme.color }]}>
                  {rTheme.shortLabel}
                </Text>
              </View>
            </View>
            <Text style={styles.orderCustomer}>
              {item.userName} • {item.userEmail}
            </Text>
            <Text style={styles.orderDate}>
              {formatDateTime(item.createdAt)}
            </Text>
          </View>
          <OrderStatusBadge status={item.status} />
        </View>

        <View style={styles.orderItemsBox}>
          {item.items.map((line) => (
            <View key={line.productId} style={styles.orderLine}>
              <Text style={styles.orderLineName} numberOfLines={1}>
                {line.quantity} × {line.name}
              </Text>
              <Text style={styles.orderLineVal}>
                {formatINR(line.lineTotal)}
              </Text>
            </View>
          ))}
        </View>

        {item.note ? (
          <Text style={styles.orderNote}>Note: {item.note}</Text>
        ) : null}

        <View style={styles.orderTotalRow}>
          <Text style={styles.orderTotalLabel}>Order Total</Text>
          <Text style={styles.orderTotalVal}>
            {formatINR(item.totalAmount)}
          </Text>
        </View>

        <View style={styles.statusActions}>
          <Text style={styles.statusPrompt}>Update Status:</Text>
          <View style={styles.statusBtnRow}>
            {ORDER_STATUS_STEPS.map((status) => {
              const selected = item.status === status;
              const st = statusTheme[status];
              return (
                <TouchableOpacity
                  key={status}
                  style={[
                    styles.statusBtn,
                    selected && {
                      backgroundColor: st.color,
                      borderColor: st.color,
                    },
                  ]}
                  onPress={() => {
                    if (!selected) updateOrderStatus(item.id, status);
                  }}
                  activeOpacity={0.82}
                >
                  <Text
                    style={[
                      styles.statusBtnText,
                      selected && { color: colors.surface },
                    ]}
                  >
                    {status}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <RoleHeader
        title="Admin Dashboard"
        subtitle="CalifnCo Operations Center"
      />

      {activeTab === 'products' ? (
        <FlatList
          data={filteredProducts}
          keyExtractor={(item) => item.id}
          renderItem={renderProduct}
          ListHeaderComponent={summaryHeader}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={[colors.primary]}
            />
          }
          ListEmptyComponent={
            <EmptyState
              icon="cube-outline"
              title="No products found"
              message="Try another search term or add a new SKU to the catalog."
              actionLabel="Add Product"
              onAction={openAddModal}
            />
          }
        />
      ) : (
        <FlatList
          data={filteredOrders}
          keyExtractor={(item) => item.id}
          renderItem={renderOrder}
          ListHeaderComponent={summaryHeader}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={[colors.primary]}
            />
          }
          ListEmptyComponent={
            <EmptyState
              icon="receipt-outline"
              title="No orders in this filter"
              message="Orders placed by Customers and Dealers will appear here."
              actionLabel="View All Orders"
              onAction={() => setOrderFilter('All')}
            />
          }
        />
      )}

      <ProductFormModal
        visible={modalVisible}
        editingProduct={editingProduct}
        onClose={() => setModalVisible(false)}
        onSubmit={handleFormSubmit}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxxl,
    flexGrow: 1,
  },
  headerBlock: {
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
    gap: spacing.md,
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  kpiCard: {
    width: '48.6%',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: 3,
    ...shadow.card,
  },
  kpiIcon: {
    width: 34,
    height: 34,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  kpiValue: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  kpiLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  kpiSubMuted: {
    fontSize: 10,
    color: colors.textMuted,
    fontWeight: '500',
  },
  kpiSubGood: {
    fontSize: 10,
    color: colors.success,
    fontWeight: '700',
  },
  kpiSubWarn: {
    fontSize: 10,
    color: colors.danger,
    fontWeight: '700',
  },
  segmentWrap: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 4,
    gap: 4,
  },
  segmentBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: radius.sm,
  },
  segmentBtnActive: {
    backgroundColor: '#6D28D9',
  },
  segmentText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  segmentTextActive: {
    color: colors.surface,
  },
  toolbarRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'center',
  },
  searchWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    height: 42,
    gap: spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: colors.textPrimary,
    paddingVertical: 0,
  },
  addProductBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.primary,
    height: 42,
    paddingHorizontal: 14,
    borderRadius: radius.md,
  },
  addProductText: {
    color: colors.surface,
    fontSize: 13,
    fontWeight: '700',
  },
  filterChipsRow: {
    gap: spacing.sm,
    paddingVertical: 2,
  },
  filterChip: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  filterChipActive: {
    backgroundColor: colors.textPrimary,
    borderColor: colors.textPrimary,
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  filterChipTextActive: {
    color: colors.surface,
  },
  productCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
    ...shadow.card,
  },
  productTop: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  productMeta: {
    flex: 1,
    minWidth: 0,
  },
  productTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  productName: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
    lineHeight: 19,
  },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radius.sm,
  },
  editBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primary,
  },
  productSku: {
    fontSize: 11,
    color: colors.textMuted,
    fontWeight: '600',
    marginTop: 2,
    marginBottom: 8,
  },
  priceGrid: {
    flexDirection: 'row',
    gap: 6,
  },
  priceBox: {
    flex: 1,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingVertical: 5,
    paddingHorizontal: 6,
  },
  priceBoxLabel: {
    fontSize: 9,
    fontWeight: '600',
    color: colors.textMuted,
    textTransform: 'uppercase',
  },
  priceBoxVal: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.textPrimary,
    marginTop: 1,
  },
  productFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.md,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  stockToggleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  stockToggleLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  orderCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginBottom: spacing.md,
    gap: spacing.md,
    ...shadow.card,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  orderHeaderLeft: {
    flex: 1,
  },
  orderNumberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  orderNum: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  roleBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  roleBadgeText: {
    fontSize: 9,
    fontWeight: '800',
  },
  orderCustomer: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
    marginTop: 3,
  },
  orderDate: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 1,
  },
  orderItemsBox: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: 5,
  },
  orderLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  orderLineName: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  orderLineVal: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  orderNote: {
    fontSize: 12,
    color: colors.info,
    backgroundColor: colors.infoLight,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.sm,
  },
  orderTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  orderTotalLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  orderTotalVal: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  statusActions: {
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: spacing.sm,
  },
  statusPrompt: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  statusBtnRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  statusBtn: {
    flexGrow: 1,
    alignItems: 'center',
    paddingVertical: 7,
    paddingHorizontal: 10,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surfaceAlt,
  },
  statusBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textSecondary,
  },
});
