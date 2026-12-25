import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { DEMO_USERS } from '../data/seedData';
import { UserRole } from '../types';
import { colors, radius, roleTheme, shadow, spacing } from '../theme';

interface RoleCardConfig {
  role: UserRole;
  title: string;
  subtitle: string;
  perks: string[];
  icon: keyof typeof Ionicons.glyphMap;
}

const ROLE_CARDS: RoleCardConfig[] = [
  {
    role: 'customer',
    title: 'Customer Portal',
    subtitle: DEMO_USERS.customer.email,
    perks: ['Retail INR pricing', 'Single-unit orders', 'Order tracking'],
    icon: 'bag-handle-outline',
  },
  {
    role: 'dealer',
    title: 'Dealer Portal',
    subtitle: DEMO_USERS.dealer.email,
    perks: ['Wholesale discounts', 'MOQ enforcement', 'B2B order history'],
    icon: 'business-outline',
  },
  {
    role: 'admin',
    title: 'Admin Portal',
    subtitle: DEMO_USERS.admin.email,
    perks: ['Add & edit catalog', 'Pricing & stock toggle', 'Manage all orders'],
    icon: 'shield-checkmark-outline',
  },
];

export const LoginScreen: React.FC = () => {
  const { loginAsRole } = useApp();

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroCard}>
          <View style={styles.brandRow}>
            <View style={styles.logoMark}>
              <Ionicons name="cube" size={26} color={colors.surface} />
            </View>
            <View>
              <Text style={styles.brandName}>CalifnCo</Text>
              <Text style={styles.brandSub}>B2B + B2C Commerce Portal</Text>
            </View>
          </View>
          <Text style={styles.heroTitle}>
            One Catalog.{'\n'}Three Role Portals.
          </Text>
          <Text style={styles.heroDesc}>
            Explore retail pricing, wholesale MOQ ordering, and live inventory
            management. Select a demo role below to sign in instantly.
          </Text>
          <View style={styles.heroStats}>
            <View style={styles.heroStatItem}>
              <Text style={styles.heroStatVal}>10+</Text>
              <Text style={styles.heroStatLabel}>SKUs Ready</Text>
            </View>
            <View style={styles.heroDivider} />
            <View style={styles.heroStatItem}>
              <Text style={styles.heroStatVal}>INR ₹</Text>
              <Text style={styles.heroStatLabel}>Live Pricing</Text>
            </View>
            <View style={styles.heroDivider} />
            <View style={styles.heroStatItem}>
              <Text style={styles.heroStatVal}>Offline</Text>
              <Text style={styles.heroStatLabel}>Persisted</Text>
            </View>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Instant Demo Sign-In</Text>
          <Text style={styles.sectionHint}>No password required</Text>
        </View>

        <View style={styles.cardList}>
          {ROLE_CARDS.map((card) => {
            const theme = roleTheme[card.role];
            return (
              <TouchableOpacity
                key={card.role}
                style={[styles.roleCard, { borderColor: colors.border }]}
                onPress={() => loginAsRole(card.role)}
                activeOpacity={0.86}
                accessibilityRole="button"
                accessibilityLabel={`Login as ${card.title}`}
              >
                <View style={styles.roleCardTop}>
                  <View
                    style={[
                      styles.roleIconBox,
                      { backgroundColor: theme.bg, borderColor: theme.border },
                    ]}
                  >
                    <Ionicons name={card.icon} size={24} color={theme.color} />
                  </View>
                  <View style={styles.roleMeta}>
                    <View style={styles.roleTitleRow}>
                      <Text style={styles.roleTitle}>{card.title}</Text>
                      <View
                        style={[
                          styles.rolePill,
                          { backgroundColor: theme.bg },
                        ]}
                      >
                        <Text
                          style={[styles.rolePillText, { color: theme.color }]}
                        >
                          {theme.shortLabel}
                        </Text>
                      </View>
                    </View>
                    <Text style={styles.roleEmail}>{card.subtitle}</Text>
                  </View>
                  <View
                    style={[
                      styles.chevronWrap,
                      { backgroundColor: theme.bg },
                    ]}
                  >
                    <Ionicons
                      name="arrow-forward"
                      size={18}
                      color={theme.color}
                    />
                  </View>
                </View>

                <View style={styles.perkRow}>
                  {card.perks.map((perk) => (
                    <View key={perk} style={styles.perkChip}>
                      <Ionicons
                        name="checkmark-circle"
                        size={13}
                        color={theme.color}
                      />
                      <Text style={styles.perkText}>{perk}</Text>
                    </View>
                  ))}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.footerNote}>
          <Ionicons
            name="information-circle-outline"
            size={15}
            color={colors.textMuted}
          />
          <Text style={styles.footerText}>
            You can switch roles anytime from the header bar inside the app.
          </Text>
        </View>
      </ScrollView>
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
  },
  heroCard: {
    backgroundColor: '#0F172A',
    borderRadius: radius.xl,
    padding: spacing.xl,
    marginBottom: spacing.xl,
    ...shadow.elevated,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  logoMark: {
    width: 46,
    height: 46,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandName: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.surface,
    letterSpacing: -0.3,
  },
  brandSub: {
    fontSize: 12,
    color: '#94A3B8',
    fontWeight: '500',
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.surface,
    lineHeight: 34,
    letterSpacing: -0.5,
    marginBottom: spacing.sm,
  },
  heroDesc: {
    fontSize: 14,
    color: '#CBD5E1',
    lineHeight: 20,
    marginBottom: spacing.xl,
  },
  heroStats: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
  },
  heroStatItem: {
    flex: 1,
    alignItems: 'center',
  },
  heroStatVal: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.surface,
  },
  heroStatLabel: {
    fontSize: 11,
    color: '#94A3B8',
    marginTop: 2,
  },
  heroDivider: {
    width: 1,
    height: 28,
    backgroundColor: 'rgba(255,255,255,0.16)',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
    paddingHorizontal: 2,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  sectionHint: {
    fontSize: 12,
    color: colors.textMuted,
    fontWeight: '500',
  },
  cardList: {
    gap: spacing.md,
  },
  roleCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    ...shadow.card,
  },
  roleCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  roleIconBox: {
    width: 50,
    height: 50,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleMeta: {
    flex: 1,
    minWidth: 0,
  },
  roleTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  roleTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  rolePill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: radius.pill,
  },
  rolePillText: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  roleEmail: {
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 2,
  },
  chevronWrap: {
    width: 34,
    height: 34,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  perkRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  perkChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.surfaceAlt,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  perkText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  footerNote: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: spacing.xl,
  },
  footerText: {
    fontSize: 12,
    color: colors.textMuted,
  },
});
