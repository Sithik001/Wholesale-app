import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { RoleHeader } from '../components/RoleHeader';
import { ProductVisual } from '../components/ProductVisual';
import { QuantityStepper } from '../components/QuantityStepper';
import { EmptyState } from '../components/StateViews';
import { OrderStatusBadge } from '../components/StatusBadge';
import { Order, ShopTabParamList } from '../types';
import { formatDateTime, formatINR } from '../utils/format';
import { colors, radius, roleTheme, shadow, spacing } from '../theme';

type Props = BottomTabScreenProps<ShopTabParamList, 'CartTab'>;

export const CartScreen: React.FC<Props> = ({ navigation }) => {
  const {
    user,
    resolvedCart,
    cartTotals,
    updateCartQuantity,
    removeFromCart,
    placeOrder,
  } = useApp();

  const [orderNote, setOrderNote] = useState('');
  const [placing, setPlacing] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const isDealer = user?.role === 'dealer';

  const handleCheckout = async () => {
    setPlacing(true);
    try {
      const order = await placeOrder(orderNote);
      if (order) {
        setOrderNote('');
        setConfirmedOrder(order);
      }
    } finally {
      setPlacing(false);
    }
  };

  const confirmRemove = (productId: string, name: string) => {
    Alert.alert('Remove item', `Remove "${name}" from your cart?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => removeFromCart(productId),
      },
    ]);
  };

  if (confirmedOrder) {
    const rTheme = roleTheme[confirmedOrder.role];
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <RoleHeader title="Order Confirmed" subtitle={confirmedOrder.orderNumber} />
        <ScrollView contentContainerStyle={styles.confirmScroll}>
          <View style={styles.confirmCard}>
            <View style={styles.successCircle}>
              <Ionicons name="checkmark" size={40} color={colors.surface} />
            </View>
            <Text style={styles.confirmTitle}>Order Placed Successfully!</Text>
            <Text style={styles.confirmSubtitle}>
              Your order has been saved and queued for admin review.
            </Text>

            <View style={styles.confirmMetaBox}>
              <View style={styles.confirmMetaRow}>
                <Text style={styles.metaLabel}>Order ID</Text>
                <Text style={styles.metaVal}>{confirmedOrder.orderNumber}</Text>
              </View>
              <View style={styles.confirmMetaRow}>
                <Text style={styles.metaLabel}>Placed On</Text>
                <Text style={styles.metaVal}>
                  {formatDateTime(confirmedOrder.createdAt)}
                </Text>
              </View>
              <View style={styles.confirmMetaRow}>
                <Text style={styles.metaLabel}>Role</Text>
                <View style={[styles.roleTag, { backgroundColor: rTheme.bg }]}>
                  <Text style={[styles.roleTagText, { color: rTheme.color }]}>
                    {rTheme.shortLabel}
                  </Text>
                </View>
              </View>
              <View style={styles.confirmMetaRow}>
                <Text style={styles.metaLabel}>Status</Text>
                <OrderStatusBadge status={confirmedOrder.status} />
              </View>
              <View style={styles.confirmMetaRow}>
                <Text style={styles.metaLabel}>Items</Text>
                <Text style={styles.metaVal}>
                  {confirmedOrder.items.reduce(
                    (sum, i) => sum + i.quantity,
                    0
                  )}{' '}
                  unit(s)
                </Text>
              </View>
              {confirmedOrder.savingsAmount > 0 ? (
                <View style={styles.confirmMetaRow}>
                  <Text style={styles.metaLabel}>Wholesale Savings</Text>
                  <Text style={[styles.metaVal, { color: colors.success }]}>
                    -{formatINR(confirmedOrder.savingsAmount)}
                  </Text>
                </View>
              ) : null}
              <View style={[styles.confirmMetaRow, styles.confirmTotalRow]}>
                <Text style={styles.confirmTotalLabel}>Order Total</Text>
                <Text style={styles.confirmTotalVal}>
                  {formatINR(confirmedOrder.totalAmount)}
                </Text>
              </View>
            </View>

            <View style={styles.confirmActions}>
              <TouchableOpacity
                style={styles.primaryBtn}
                onPress={() => {
                  setConfirmedOrder(null);
                  navigation.navigate('OrdersTab');
                }}
              >
                <Ionicons
                  name="receipt-outline"
                  size={18}
                  color={colors.surface}
                />
                <Text style={styles.primaryBtnText}>View My Orders</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.secondaryBtn}
                onPress={() => {
                  setConfirmedOrder(null);
                  navigation.navigate('CatalogTab');
                }}
              >
                <Text style={styles.secondaryBtnText}>Continue Shopping</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <RoleHeader
        title="Cart & Checkout"
        subtitle={
          resolvedCart.length > 0
            ? `${cartTotals.totalUnits} unit(s) • ${cartTotals.lineCount} item(s)`
            : 'Ready to order'
        }
      />

      {resolvedCart.length === 0 ? (
        <EmptyState
          icon="cart-outline"
          title="Your cart is empty"
          message={
            isDealer
              ? 'Browse the catalog to add wholesale products meeting MOQ requirements.'
              : 'Explore CalifnCo products and add items to begin checkout.'
          }
          actionLabel="Browse Catalog"
          onAction={() => navigation.navigate('CatalogTab')}
        />
      ) : (
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {resolvedCart.map((row) => (
              <View key={row.product.id} style={styles.itemCard}>
                <View style={styles.itemTop}>
                  <ProductVisual
                    placeholder={row.product.imagePlaceholder}
                    size="sm"
                    outOfStock={!row.product.inStock || row.product.stockCount <= 0}
                  />
                  <View style={styles.itemInfo}>
                    <View style={styles.itemHeaderRow}>
                      <Text style={styles.itemName} numberOfLines={2}>
                        {row.product.name}
                      </Text>
                      <TouchableOpacity
                        onPress={() =>
                          confirmRemove(row.product.id, row.product.name)
                        }
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                        accessibilityLabel={`Remove ${row.product.name}`}
                      >
                        <Ionicons
                          name="trash-outline"
                          size={18}
                          color={colors.danger}
                        />
                      </TouchableOpacity>
                    </View>
                    <Text style={styles.itemSku}>
                      {row.product.sku}
                      {isDealer ? ` • MOQ: ${row.minQty}` : ''}
                    </Text>

                    <View style={styles.unitPriceRow}>
                      <Text
                        style={[
                          styles.unitPrice,
                          isDealer && { color: colors.success },
                        ]}
                      >
                        {formatINR(row.unitPrice)}
                      </Text>
                      <Text style={styles.eachLabel}>/ unit</Text>
                      {isDealer ? (
                        <Text style={styles.unitStrike}>
                          {formatINR(row.retailUnitPrice)}
                        </Text>
                      ) : null}
                    </View>
                  </View>
                </View>

                <View style={styles.itemBottom}>
                  <QuantityStepper
                    size="sm"
                    value={row.quantity}
                    min={row.minQty}
                    max={Math.max(row.minQty, row.product.stockCount)}
                    onChange={(next) =>
                      updateCartQuantity(row.product.id, next)
                    }
                  />
                  <View style={styles.lineTotalWrap}>
                    <Text style={styles.lineTotalLabel}>Subtotal</Text>
                    <Text style={styles.lineTotalVal}>
                      {formatINR(row.lineTotal)}
                    </Text>
                  </View>
                </View>
              </View>
            ))}

            <View style={styles.noteCard}>
              <Text style={styles.noteLabel}>
                {isDealer
                  ? 'PO Reference / Delivery Note (Optional)'
                  : 'Delivery Note (Optional)'}
              </Text>
              <TextInput
                style={styles.noteInput}
                placeholder={
                  isDealer
                    ? 'e.g. PO #PT-2026-99, GST billing required'
                    : 'e.g. Call before delivery'
                }
                placeholderTextColor={colors.textMuted}
                value={orderNote}
                onChangeText={setOrderNote}
                multiline
                maxLength={180}
              />
            </View>

            <View style={styles.summaryCard}>
              <Text style={styles.summaryTitle}>Price Summary</Text>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>
                  Total Units ({cartTotals.lineCount} SKU
                  {cartTotals.lineCount === 1 ? '' : 's'})
                </Text>
                <Text style={styles.summaryValue}>{cartTotals.totalUnits}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>
                  {isDealer ? 'Retail Value' : 'Subtotal'}
                </Text>
                <Text style={styles.summaryValue}>
                  {formatINR(cartTotals.retailTotal)}
                </Text>
              </View>
              {isDealer && cartTotals.savingsTotal > 0 ? (
                <View style={styles.summaryRow}>
                  <Text style={[styles.summaryLabel, { color: colors.success }]}>
                    Wholesale Savings
                  </Text>
                  <Text style={[styles.summaryValue, { color: colors.success }]}>
                    -{formatINR(cartTotals.savingsTotal)}
                  </Text>
                </View>
              ) : null}
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Shipping</Text>
                <Text style={[styles.summaryValue, { color: colors.success }]}>
                  FREE
                </Text>
              </View>
              <View style={[styles.summaryRow, styles.grandTotalRow]}>
                <Text style={styles.grandTotalLabel}>Total Payable</Text>
                <Text style={styles.grandTotalVal}>
                  {formatINR(cartTotals.subtotal)}
                </Text>
              </View>
            </View>
          </ScrollView>

          <View style={styles.stickyFooter}>
            <View style={styles.footerPrice}>
              <Text style={styles.footerLabel}>Total (INR)</Text>
              <Text style={styles.footerAmount}>
                {formatINR(cartTotals.subtotal)}
              </Text>
            </View>
            <TouchableOpacity
              style={[styles.placeBtn, placing && styles.placeBtnDisabled]}
              onPress={handleCheckout}
              disabled={placing}
              activeOpacity={0.86}
            >
              <Text style={styles.placeBtnText}>
                {placing ? 'Placing...' : 'Place Order'}
              </Text>
              <Ionicons name="arrow-forward" size={17} color={colors.surface} />
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
    gap: spacing.md,
    paddingBottom: spacing.xxl,
  },
  itemCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    ...shadow.card,
  },
  itemTop: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  itemInfo: {
    flex: 1,
    minWidth: 0,
  },
  itemHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  itemName: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
    lineHeight: 19,
  },
  itemSku: {
    fontSize: 11,
    color: colors.textMuted,
    fontWeight: '600',
    marginTop: 2,
  },
  unitPriceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
    marginTop: 6,
  },
  unitPrice: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  eachLabel: {
    fontSize: 11,
    color: colors.textMuted,
  },
  unitStrike: {
    fontSize: 12,
    color: colors.textMuted,
    textDecorationLine: 'line-through',
    marginLeft: 4,
  },
  itemBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  lineTotalWrap: {
    alignItems: 'flex-end',
  },
  lineTotalLabel: {
    fontSize: 11,
    color: colors.textMuted,
    fontWeight: '600',
  },
  lineTotalVal: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  noteCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
  },
  noteLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  noteInput: {
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    padding: spacing.md,
    fontSize: 13,
    color: colors.textPrimary,
    minHeight: 64,
    textAlignVertical: 'top',
  },
  summaryCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  summaryTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 13,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  summaryValue: {
    fontSize: 13,
    color: colors.textPrimary,
    fontWeight: '700',
  },
  grandTotalRow: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    marginTop: 6,
    paddingTop: spacing.md,
  },
  grandTotalLabel: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  grandTotalVal: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.primary,
  },
  stickyFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  footerPrice: {
    minWidth: 100,
  },
  footerLabel: {
    fontSize: 11,
    color: colors.textMuted,
    fontWeight: '600',
  },
  footerAmount: {
    fontSize: 19,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  placeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primary,
    paddingVertical: 14,
    borderRadius: radius.md,
  },
  placeBtnDisabled: {
    opacity: 0.65,
  },
  placeBtnText: {
    color: colors.surface,
    fontSize: 15,
    fontWeight: '700',
  },
  confirmScroll: {
    padding: spacing.lg,
    flexGrow: 1,
    justifyContent: 'center',
  },
  confirmCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
    alignItems: 'center',
    ...shadow.elevated,
  },
  successCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.success,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  confirmTitle: {
    fontSize: 21,
    fontWeight: '800',
    color: colors.textPrimary,
    textAlign: 'center',
  },
  confirmSubtitle: {
    fontSize: 13,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: spacing.xl,
  },
  confirmMetaBox: {
    width: '100%',
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  confirmMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metaLabel: {
    fontSize: 13,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  metaVal: {
    fontSize: 13,
    color: colors.textPrimary,
    fontWeight: '700',
  },
  roleTag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
  roleTagText: {
    fontSize: 10,
    fontWeight: '800',
  },
  confirmTotalRow: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.md,
  },
  confirmTotalLabel: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  confirmTotalVal: {
    fontSize: 19,
    fontWeight: '800',
    color: colors.primary,
  },
  confirmActions: {
    width: '100%',
    gap: spacing.sm,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primary,
    paddingVertical: 14,
    borderRadius: radius.md,
  },
  primaryBtnText: {
    color: colors.surface,
    fontSize: 14,
    fontWeight: '700',
  },
  secondaryBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    paddingVertical: 13,
    borderRadius: radius.md,
  },
  secondaryBtnText: {
    color: colors.textPrimary,
    fontSize: 14,
    fontWeight: '700',
  },
});
