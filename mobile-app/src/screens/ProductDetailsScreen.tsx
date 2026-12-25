import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { RoleHeader } from '../components/RoleHeader';
import { ProductVisual } from '../components/ProductVisual';
import { StockStatusBadge } from '../components/StatusBadge';
import { QuantityStepper } from '../components/QuantityStepper';
import { EmptyState } from '../components/StateViews';
import { CatalogStackParamList } from '../types';
import { calculateSavingsPercent, formatINR } from '../utils/format';
import { colors, radius, shadow, spacing } from '../theme';

type Props = NativeStackScreenProps<CatalogStackParamList, 'ProductDetails'>;

export const ProductDetailsScreen: React.FC<Props> = ({
  route,
  navigation,
}) => {
  const { productId } = route.params;
  const { user, products, cart, addToCart, getMinOrderQty, getUnitPrice } =
    useApp();

  const product = products.find((p) => p.id === productId);
  const isDealer = user?.role === 'dealer';
  const minQty = product ? getMinOrderQty(product) : 1;

  const [quantity, setQuantity] = useState(minQty);

  useEffect(() => {
    setQuantity(minQty);
  }, [minQty, productId]);

  if (!product) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <RoleHeader
          title="Product Details"
          showBack
          onBack={() => navigation.goBack()}
        />
        <EmptyState
          icon="cube-outline"
          title="Product unavailable"
          message="This item may have been removed from the catalog."
          actionLabel="Back to Catalog"
          onAction={() => navigation.goBack()}
        />
      </SafeAreaView>
    );
  }

  const unitPrice = getUnitPrice(product);
  const savingsPct = calculateSavingsPercent(
    product.retailPrice,
    product.wholesalePrice
  );
  const unitSavings = Math.max(0, product.retailPrice - product.wholesalePrice);
  const isAvailable = product.inStock && product.stockCount > 0;
  const insufficientForMoq = isDealer && product.stockCount < product.moq;
  const inCartQty =
    cart.find((item) => item.productId === product.id)?.quantity ?? 0;
  const maxAddable = Math.max(minQty, product.stockCount);
  const canAdd = isAvailable && !insufficientForMoq;
  const lineTotal = unitPrice * quantity;
  const lineSavings = isDealer ? unitSavings * quantity : 0;

  const handleAddToCart = () => {
    const result = addToCart(product.id, quantity);
    if (result.ok) {
      setQuantity(minQty);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <RoleHeader
        title="Product Details"
        subtitle={product.sku}
        showBack
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <ProductVisual
          placeholder={product.imagePlaceholder}
          size="lg"
          outOfStock={!isAvailable}
          badgeText={
            isDealer && savingsPct > 0
              ? `WHOLESALE -${savingsPct}%`
              : undefined
          }
        />

        <View style={styles.titleSection}>
          <View style={styles.badgeLine}>
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryBadgeText}>{product.category}</Text>
            </View>
            <StockStatusBadge
              inStock={product.inStock}
              stockCount={product.stockCount}
            />
          </View>
          <Text style={styles.productTitle}>{product.name}</Text>
          <Text style={styles.skuLine}>SKU: {product.sku}</Text>
        </View>

        <View style={styles.pricingCard}>
          <View style={styles.pricingRow}>
            <View>
              <Text style={styles.priceLabel}>
                {isDealer ? 'Dealer Wholesale Price' : 'Retail Price'}
              </Text>
              <View style={styles.priceValueRow}>
                <Text
                  style={[
                    styles.priceMain,
                    isDealer && { color: colors.success },
                  ]}
                >
                  {formatINR(unitPrice)}
                </Text>
                <Text style={styles.perUnit}>/ unit</Text>
                {isDealer ? (
                  <Text style={styles.strikePrice}>
                    {formatINR(product.retailPrice)}
                  </Text>
                ) : null}
              </View>
            </View>

            {isDealer && savingsPct > 0 ? (
              <View style={styles.savingsPill}>
                <Text style={styles.savingsPillTop}>SAVE {savingsPct}%</Text>
                <Text style={styles.savingsPillSub}>
                  {formatINR(unitSavings)} / unit
                </Text>
              </View>
            ) : null}
          </View>

          {isDealer ? (
            <View style={styles.moqNotice}>
              <Ionicons
                name="layers-outline"
                size={16}
                color={colors.info}
              />
              <Text style={styles.moqNoticeText}>
                Minimum Order Quantity (MOQ):{' '}
                <Text style={styles.bold}>{product.moq} units</Text>
                {insufficientForMoq
                  ? ` — currently only ${product.stockCount} left in stock.`
                  : ''}
              </Text>
            </View>
          ) : null}
        </View>

        <View style={styles.infoGrid}>
          <View style={styles.infoTile}>
            <Ionicons
              name="shield-checkmark-outline"
              size={20}
              color={colors.primary}
            />
            <Text style={styles.infoLabel}>Warranty</Text>
            <Text style={styles.infoValue}>{product.warranty}</Text>
          </View>
          <View style={styles.infoTile}>
            <Ionicons name="cube-outline" size={20} color={colors.primary} />
            <Text style={styles.infoLabel}>Stock</Text>
            <Text style={styles.infoValue}>{product.stockCount} units</Text>
          </View>
          <View style={styles.infoTile}>
            <Ionicons
              name="receipt-outline"
              size={20}
              color={colors.primary}
            />
            <Text style={styles.infoLabel}>Min Order</Text>
            <Text style={styles.infoValue}>
              {isDealer ? `${product.moq} units` : '1 unit'}
            </Text>
          </View>
        </View>

        <View style={styles.descCard}>
          <Text style={styles.sectionTitle}>Product Overview</Text>
          <Text style={styles.descText}>{product.description}</Text>
        </View>

        <View style={styles.qtyCard}>
          <View style={styles.qtyHeader}>
            <View>
              <Text style={styles.sectionTitle}>Select Quantity</Text>
              <Text style={styles.qtyHint}>
                {isDealer
                  ? `Dealer MOQ: ${product.moq} • Max stock: ${product.stockCount}`
                  : `Available: ${product.stockCount} unit(s)`}
              </Text>
            </View>
            <QuantityStepper
              value={quantity}
              min={minQty}
              max={maxAddable}
              onChange={setQuantity}
              disabled={!canAdd}
            />
          </View>

          {inCartQty > 0 ? (
            <View style={styles.inCartBanner}>
              <Ionicons
                name="checkmark-circle"
                size={15}
                color={colors.primary}
              />
              <Text style={styles.inCartText}>
                You already have {inCartQty} unit(s) of this product in your
                cart.
              </Text>
            </View>
          ) : null}

          <View style={styles.totalPreview}>
            <View>
              <Text style={styles.totalPreviewLabel}>
                Line Total ({quantity} {quantity === 1 ? 'unit' : 'units'})
              </Text>
              {isDealer && lineSavings > 0 ? (
                <Text style={styles.totalSavingsText}>
                  Wholesale savings: {formatINR(lineSavings)}
                </Text>
              ) : null}
            </View>
            <Text style={styles.totalPreviewVal}>{formatINR(lineTotal)}</Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.stickyFooter}>
        <TouchableOpacity
          style={[styles.ctaBtn, !canAdd && styles.ctaBtnDisabled]}
          disabled={!canAdd}
          onPress={handleAddToCart}
          activeOpacity={0.86}
        >
          <Ionicons
            name={canAdd ? 'cart' : 'ban-outline'}
            size={19}
            color={canAdd ? colors.surface : colors.textMuted}
          />
          <Text style={[styles.ctaText, !canAdd && styles.ctaTextDisabled]}>
            {!isAvailable
              ? 'Currently Out of Stock'
              : insufficientForMoq
                ? `Insufficient Stock for MOQ (${product.moq})`
                : `Add ${quantity} to Cart • ${formatINR(lineTotal)}`}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxxl,
    gap: spacing.lg,
  },
  titleSection: {
    gap: 6,
  },
  badgeLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  categoryBadge: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  categoryBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  productTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.textPrimary,
    lineHeight: 28,
    letterSpacing: -0.3,
  },
  skuLine: {
    fontSize: 12,
    color: colors.textMuted,
    fontWeight: '600',
  },
  pricingCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
    ...shadow.card,
  },
  pricingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.md,
  },
  priceLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textMuted,
    marginBottom: 4,
  },
  priceValueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
    flexWrap: 'wrap',
  },
  priceMain: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  perUnit: {
    fontSize: 13,
    color: colors.textMuted,
    fontWeight: '500',
  },
  strikePrice: {
    fontSize: 15,
    color: colors.textMuted,
    textDecorationLine: 'line-through',
    fontWeight: '600',
    marginLeft: 4,
  },
  savingsPill: {
    backgroundColor: colors.successLight,
    borderWidth: 1,
    borderColor: '#6EE7B7',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.md,
    alignItems: 'center',
  },
  savingsPillTop: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.success,
  },
  savingsPillSub: {
    fontSize: 10,
    fontWeight: '600',
    color: '#065F46',
    marginTop: 1,
  },
  moqNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.infoLight,
    padding: spacing.md,
    borderRadius: radius.md,
  },
  moqNoticeText: {
    flex: 1,
    fontSize: 12,
    color: colors.info,
    lineHeight: 17,
  },
  bold: {
    fontWeight: '800',
  },
  infoGrid: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  infoTile: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    alignItems: 'center',
    gap: 4,
  },
  infoLabel: {
    fontSize: 11,
    color: colors.textMuted,
    fontWeight: '600',
  },
  infoValue: {
    fontSize: 13,
    color: colors.textPrimary,
    fontWeight: '700',
  },
  descCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  descText: {
    fontSize: 14,
    lineHeight: 21,
    color: colors.textSecondary,
  },
  qtyCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
  },
  qtyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  qtyHint: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  inCartBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.primaryLight,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.sm,
  },
  inCartText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primary,
    flex: 1,
  },
  totalPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  totalPreviewLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  totalSavingsText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.success,
    marginTop: 2,
  },
  totalPreviewVal: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  stickyFooter: {
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  ctaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primary,
    paddingVertical: 15,
    borderRadius: radius.md,
    ...shadow.card,
  },
  ctaBtnDisabled: {
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  ctaText: {
    color: colors.surface,
    fontSize: 15,
    fontWeight: '700',
  },
  ctaTextDisabled: {
    color: colors.textMuted,
  },
});
