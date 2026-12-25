import React, { useMemo, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { PRODUCT_CATEGORIES } from '../data/seedData';
import { RoleHeader } from '../components/RoleHeader';
import { ProductVisual } from '../components/ProductVisual';
import { EmptyState } from '../components/StateViews';
import { StockStatusBadge } from '../components/StatusBadge';
import { CatalogStackParamList, Product, ProductCategory } from '../types';
import { calculateSavingsPercent, formatINR } from '../utils/format';
import { colors, radius, shadow, spacing } from '../theme';

type Props = NativeStackScreenProps<CatalogStackParamList, 'CatalogHome'>;

type FilterCategory = 'All' | ProductCategory;

const ALL_CATEGORIES: FilterCategory[] = ['All', ...PRODUCT_CATEGORIES];

export const CatalogScreen: React.FC<Props> = ({ navigation }) => {
  const { user, products, addToCart, refreshData } = useApp();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] =
    useState<FilterCategory>('All');
  const [refreshing, setRefreshing] = useState(false);

  const isDealer = user?.role === 'dealer';

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return products.filter((item) => {
      const matchesCategory =
        selectedCategory === 'All' || item.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!query) return true;
      return (
        item.name.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        item.sku.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query)
      );
    });
  }, [products, search, selectedCategory]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await refreshData();
    setRefreshing(false);
  };

  const handleQuickAdd = (product: Product) => {
    const minQty = isDealer ? product.moq : 1;
    addToCart(product.id, minQty);
  };

  const renderProduct = ({ item }: { item: Product }) => {
    const isAvailable = item.inStock && item.stockCount > 0;
    const savingsPct = calculateSavingsPercent(
      item.retailPrice,
      item.wholesalePrice
    );
    const dealerBelowMoq = isDealer && item.stockCount < item.moq;
    const canQuickAdd = isAvailable && !dealerBelowMoq;

    return (
      <TouchableOpacity
        style={styles.card}
        activeOpacity={0.88}
        onPress={() =>
          navigation.navigate('ProductDetails', { productId: item.id })
        }
      >
        <View style={styles.cardRow}>
          <ProductVisual
            placeholder={item.imagePlaceholder}
            size="md"
            outOfStock={!isAvailable}
            badgeText={isDealer && savingsPct > 0 ? `-${savingsPct}%` : undefined}
          />

          <View style={styles.cardBody}>
            <View style={styles.metaTop}>
              <Text style={styles.categoryTag}>{item.category}</Text>
              <Text style={styles.skuText}>{item.sku}</Text>
            </View>

            <Text style={styles.productName} numberOfLines={2}>
              {item.name}
            </Text>

            {isDealer ? (
              <View style={styles.priceBlock}>
                <View style={styles.priceLine}>
                  <Text style={styles.dealerPrice}>
                    {formatINR(item.wholesalePrice)}
                  </Text>
                  <Text style={styles.strikePrice}>
                    {formatINR(item.retailPrice)}
                  </Text>
                </View>
                <View style={styles.dealerBadgeRow}>
                  <View style={styles.savingsBadge}>
                    <Ionicons
                      name="pricetag-outline"
                      size={11}
                      color={colors.success}
                    />
                    <Text style={styles.savingsBadgeText}>
                      Wholesale Savings {savingsPct}%
                    </Text>
                  </View>
                </View>
              </View>
            ) : (
              <View style={styles.priceBlock}>
                <Text style={styles.retailPrice}>
                  {formatINR(item.retailPrice)}
                </Text>
                <Text style={styles.retailCaption}>MRP incl. taxes</Text>
              </View>
            )}
          </View>
        </View>

        <View style={styles.cardFooter}>
          <View style={styles.footerInfo}>
            <StockStatusBadge
              inStock={item.inStock}
              stockCount={item.stockCount}
            />
            {isDealer ? (
              <View style={styles.moqChip}>
                <Text style={styles.moqChipText}>MOQ: {item.moq}</Text>
              </View>
            ) : null}
          </View>

          <TouchableOpacity
            style={[styles.addBtn, !canQuickAdd && styles.addBtnDisabled]}
            disabled={!canQuickAdd}
            onPress={() => handleQuickAdd(item)}
            activeOpacity={0.85}
          >
            <Ionicons
              name={canQuickAdd ? 'cart-outline' : 'ban-outline'}
              size={14}
              color={canQuickAdd ? colors.surface : colors.textMuted}
            />
            <Text
              style={[
                styles.addBtnText,
                !canQuickAdd && styles.addBtnTextDisabled,
              ]}
            >
              {!isAvailable
                ? 'Sold Out'
                : dealerBelowMoq
                  ? 'Low for MOQ'
                  : isDealer
                    ? `Add ${item.moq}`
                    : 'Add'}
            </Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  const listHeader = (
    <View style={styles.listHeader}>
      {isDealer ? (
        <View style={styles.dealerBanner}>
          <Ionicons name="business" size={18} color={colors.success} />
          <View style={styles.dealerBannerTextWrap}>
            <Text style={styles.dealerBannerTitle}>
              Wholesale Pricing Active
            </Text>
            <Text style={styles.dealerBannerSub}>
              MOQ applies per SKU when adding products to your dealer cart.
            </Text>
          </View>
        </View>
      ) : null}

      <View style={styles.searchWrap}>
        <Ionicons name="search-outline" size={18} color={colors.textMuted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search products, categories, or SKU..."
          placeholderTextColor={colors.textMuted}
          value={search}
          onChangeText={setSearch}
          returnKeyType="search"
        />
        {search.length > 0 ? (
          <TouchableOpacity
            onPress={() => setSearch('')}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons name="close-circle" size={18} color={colors.textMuted} />
          </TouchableOpacity>
        ) : null}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsScroll}
      >
        {ALL_CATEGORIES.map((category) => {
          const active = selectedCategory === category;
          return (
            <TouchableOpacity
              key={category}
              onPress={() => setSelectedCategory(category)}
              style={[styles.filterChip, active && styles.filterChipActive]}
              activeOpacity={0.82}
            >
              <Text
                style={[
                  styles.filterChipText,
                  active && styles.filterChipTextActive,
                ]}
              >
                {category}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <View style={styles.resultRow}>
        <Text style={styles.resultCount}>
          {filteredProducts.length}{' '}
          {filteredProducts.length === 1 ? 'product' : 'products'}
          {selectedCategory !== 'All' ? ` in ${selectedCategory}` : ''}
        </Text>
        {(search.length > 0 || selectedCategory !== 'All') ? (
          <TouchableOpacity
            onPress={() => {
              setSearch('');
              setSelectedCategory('All');
            }}
          >
            <Text style={styles.clearLink}>Reset filters</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <RoleHeader
        title="CalifnCo Catalog"
        subtitle={
          isDealer
            ? `Dealer: ${user?.businessName ?? user?.email}`
            : `Welcome, ${user?.name ?? 'Customer'}`
        }
      />
      <FlatList
        data={filteredProducts}
        keyExtractor={(item) => item.id}
        renderItem={renderProduct}
        ListHeaderComponent={listHeader}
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
            icon="search-outline"
            title="No matching products"
            message="Try adjusting your search keyword or switching to another category."
            actionLabel="Show All Products"
            onAction={() => {
              setSearch('');
              setSelectedCategory('All');
            }}
          />
        }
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
    paddingBottom: spacing.xxl,
    flexGrow: 1,
  },
  listHeader: {
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  dealerBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.successLight,
    borderWidth: 1,
    borderColor: '#6EE7B7',
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  dealerBannerTextWrap: {
    flex: 1,
  },
  dealerBannerTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.success,
  },
  dealerBannerSub: {
    fontSize: 12,
    color: '#065F46',
    marginTop: 1,
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    paddingHorizontal: spacing.md,
    height: 44,
    gap: spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: colors.textPrimary,
    paddingVertical: 0,
  },
  chipsScroll: {
    gap: spacing.sm,
    paddingVertical: spacing.md,
  },
  filterChip: {
    paddingHorizontal: 14,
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
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  filterChipTextActive: {
    color: colors.surface,
  },
  resultRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  resultCount: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textMuted,
  },
  clearLink: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primary,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
    ...shadow.card,
  },
  cardRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  cardBody: {
    flex: 1,
    minWidth: 0,
    justifyContent: 'space-between',
  },
  metaTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },
  categoryTag: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  skuText: {
    fontSize: 10,
    color: colors.textMuted,
    fontWeight: '600',
  },
  productName: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
    lineHeight: 20,
    marginTop: 2,
  },
  priceBlock: {
    marginTop: 6,
  },
  priceLine: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
  },
  dealerPrice: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.success,
  },
  strikePrice: {
    fontSize: 13,
    color: colors.textMuted,
    textDecorationLine: 'line-through',
    fontWeight: '600',
  },
  dealerBadgeRow: {
    marginTop: 4,
    flexDirection: 'row',
  },
  savingsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.successLight,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
  savingsBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.success,
  },
  retailPrice: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  retailCaption: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 1,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: spacing.sm,
  },
  footerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
    flex: 1,
  },
  moqChip: {
    backgroundColor: colors.infoLight,
    borderWidth: 1,
    borderColor: '#BAE6FD',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
  moqChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.info,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.md,
  },
  addBtnDisabled: {
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
  },
  addBtnText: {
    color: colors.surface,
    fontSize: 12,
    fontWeight: '700',
  },
  addBtnTextDisabled: {
    color: colors.textMuted,
  },
});
