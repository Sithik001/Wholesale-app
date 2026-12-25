import React, { useMemo, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { RoleHeader } from '../components/RoleHeader';
import { OrderStatusBadge } from '../components/StatusBadge';
import { EmptyState } from '../components/StateViews';
import { Order, ShopTabParamList } from '../types';
import { formatDateTime, formatINR } from '../utils/format';
import {
  ORDER_STATUS_STEPS,
  colors,
  radius,
  shadow,
  spacing,
} from '../theme';

type Props = BottomTabScreenProps<ShopTabParamList, 'OrdersTab'>;

export const OrdersScreen: React.FC<Props> = ({ navigation }) => {
  const { user, orders, refreshData } = useApp();
  const [refreshing, setRefreshing] = useState(false);

  const myOrders = useMemo(() => {
    if (!user) return [];
    return orders.filter((order) => order.role === user.role);
  }, [orders, user]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await refreshData();
    setRefreshing(false);
  };

  const renderOrder = ({ item }: { item: Order }) => {
    const activeIndex = ORDER_STATUS_STEPS.indexOf(item.status);
    const totalUnits = item.items.reduce((sum, i) => sum + i.quantity, 0);

    return (
      <View style={styles.card}>
        <View style={styles.cardTop}>
          <View style={styles.orderIdWrap}>
            <Text style={styles.orderNumber}>{item.orderNumber}</Text>
            <Text style={styles.dateText}>
              {formatDateTime(item.createdAt)}
            </Text>
          </View>
          <OrderStatusBadge status={item.status} />
        </View>

        <View style={styles.tracker}>
          {ORDER_STATUS_STEPS.map((step, idx) => {
            const reached = idx <= activeIndex;
            const isLast = idx === ORDER_STATUS_STEPS.length - 1;
            return (
              <React.Fragment key={step}>
                <View style={styles.stepNodeWrap}>
                  <View
                    style={[
                      styles.stepDot,
                      reached && styles.stepDotActive,
                    ]}
                  >
                    {reached ? (
                      <Ionicons
                        name="checkmark"
                        size={10}
                        color={colors.surface}
                      />
                    ) : null}
                  </View>
                  <Text
                    style={[
                      styles.stepLabel,
                      reached && styles.stepLabelActive,
                    ]}
                  >
                    {step}
                  </Text>
                </View>
                {!isLast ? (
                  <View
                    style={[
                      styles.stepLine,
                      idx < activeIndex && styles.stepLineActive,
                    ]}
                  />
                ) : null}
              </React.Fragment>
            );
          })}
        </View>

        <View style={styles.itemsBox}>
          {item.items.map((line) => (
            <View key={line.productId} style={styles.itemLine}>
              <Text style={styles.itemName} numberOfLines={1}>
                {line.quantity} × {line.name}
              </Text>
              <Text style={styles.itemTotal}>{formatINR(line.lineTotal)}</Text>
            </View>
          ))}
        </View>

        {item.note ? (
          <View style={styles.noteBox}>
            <Ionicons
              name="document-text-outline"
              size={14}
              color={colors.textMuted}
            />
            <Text style={styles.noteText}>{item.note}</Text>
          </View>
        ) : null}

        <View style={styles.cardFooter}>
          <View>
            <Text style={styles.unitsText}>{totalUnits} unit(s) total</Text>
            {item.savingsAmount > 0 ? (
              <Text style={styles.savingsText}>
                Saved {formatINR(item.savingsAmount)} wholesale
              </Text>
            ) : null}
          </View>
          <Text style={styles.totalAmount}>{formatINR(item.totalAmount)}</Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <RoleHeader
        title="My Orders"
        subtitle={`${myOrders.length} ${user?.role === 'dealer' ? 'wholesale' : 'retail'} order(s)`}
      />
      <FlatList
        data={myOrders}
        keyExtractor={(item) => item.id}
        renderItem={renderOrder}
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
            title="No orders yet"
            message="Once you place an order, you can track its live status here from Pending to Delivered."
            actionLabel="Start Shopping"
            onAction={() => navigation.navigate('CatalogTab')}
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
    padding: spacing.lg,
    gap: spacing.md,
    paddingBottom: spacing.xxxl,
    flexGrow: 1,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginBottom: spacing.md,
    gap: spacing.md,
    ...shadow.card,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  orderIdWrap: {
    flex: 1,
  },
  orderNumber: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  dateText: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  tracker: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: spacing.xs,
  },
  stepNodeWrap: {
    alignItems: 'center',
    width: 60,
  },
  stepDot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepDotActive: {
    backgroundColor: colors.primary,
  },
  stepLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.textMuted,
    marginTop: 4,
    textAlign: 'center',
  },
  stepLabelActive: {
    color: colors.primary,
    fontWeight: '700',
  },
  stepLine: {
    flex: 1,
    height: 2,
    backgroundColor: colors.border,
    marginTop: 8,
    marginHorizontal: -10,
  },
  stepLineActive: {
    backgroundColor: colors.primary,
  },
  itemsBox: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: 6,
  },
  itemLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.md,
  },
  itemName: {
    flex: 1,
    fontSize: 13,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  itemTotal: {
    fontSize: 13,
    color: colors.textPrimary,
    fontWeight: '700',
  },
  noteBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    backgroundColor: colors.infoLight,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.sm,
  },
  noteText: {
    flex: 1,
    fontSize: 12,
    color: colors.info,
    lineHeight: 17,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  unitsText: {
    fontSize: 12,
    color: colors.textMuted,
    fontWeight: '600',
  },
  savingsText: {
    fontSize: 11,
    color: colors.success,
    fontWeight: '700',
    marginTop: 1,
  },
  totalAmount: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.textPrimary,
  },
});
