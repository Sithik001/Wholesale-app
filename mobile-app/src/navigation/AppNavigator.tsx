import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { LoadingState } from '../components/StateViews';
import { LoginScreen } from '../screens/LoginScreen';
import { CatalogScreen } from '../screens/CatalogScreen';
import { ProductDetailsScreen } from '../screens/ProductDetailsScreen';
import { CartScreen } from '../screens/CartScreen';
import { OrdersScreen } from '../screens/OrdersScreen';
import { AdminDashboardScreen } from '../screens/AdminDashboardScreen';
import {
  CatalogStackParamList,
  RootStackParamList,
  ShopTabParamList,
} from '../types';
import { colors } from '../theme';

const RootStack = createNativeStackNavigator<RootStackParamList>();
const CatalogStack = createNativeStackNavigator<CatalogStackParamList>();
const ShopTab = createBottomTabNavigator<ShopTabParamList>();

const CatalogStackNavigator: React.FC = () => (
  <CatalogStack.Navigator screenOptions={{ headerShown: false }}>
    <CatalogStack.Screen name="CatalogHome" component={CatalogScreen} />
    <CatalogStack.Screen
      name="ProductDetails"
      component={ProductDetailsScreen}
    />
  </CatalogStack.Navigator>
);

const ShopTabsNavigator: React.FC = () => {
  const { cartTotals, user } = useApp();
  const activeColor = user?.role === 'dealer' ? colors.success : colors.primary;

  return (
    <ShopTab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: activeColor,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          height: 62,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '700',
        },
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'grid-outline';
          if (route.name === 'CatalogTab') {
            iconName = focused ? 'grid' : 'grid-outline';
          } else if (route.name === 'CartTab') {
            iconName = focused ? 'cart' : 'cart-outline';
          } else if (route.name === 'OrdersTab') {
            iconName = focused ? 'receipt' : 'receipt-outline';
          }
          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <ShopTab.Screen
        name="CatalogTab"
        component={CatalogStackNavigator}
        options={{ title: 'Catalog' }}
      />
      <ShopTab.Screen
        name="CartTab"
        component={CartScreen}
        options={{
          title: 'Cart',
          tabBarBadge:
            cartTotals.lineCount > 0 ? cartTotals.lineCount : undefined,
          tabBarBadgeStyle: {
            backgroundColor: activeColor,
            color: colors.surface,
            fontSize: 10,
            fontWeight: '700',
          },
        }}
      />
      <ShopTab.Screen
        name="OrdersTab"
        component={OrdersScreen}
        options={{ title: 'Orders' }}
      />
    </ShopTab.Navigator>
  );
};

export const AppNavigator: React.FC = () => {
  const { user, isHydrating } = useApp();

  if (isHydrating) {
    return <LoadingState label="Restoring CalifnCo workspace..." />;
  }

  return (
    <NavigationContainer>
      <RootStack.Navigator screenOptions={{ headerShown: false }}>
        {!user ? (
          <RootStack.Screen name="Login" component={LoginScreen} />
        ) : user.role === 'admin' ? (
          <RootStack.Screen
            name="AdminDashboard"
            component={AdminDashboardScreen}
          />
        ) : (
          <RootStack.Screen name="ShopTabs" component={ShopTabsNavigator} />
        )}
      </RootStack.Navigator>
    </NavigationContainer>
  );
};
