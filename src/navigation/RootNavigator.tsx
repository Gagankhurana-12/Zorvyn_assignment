import { MaterialCommunityIcons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { AppHeader } from '../components/AppHeader';
import { useAppSelector } from '../store/hooks';
import { selectThemeMode } from '../store/uiSlice';
import { getThemeColors } from '../theme/colors';

// Import screens
import { AddTransactionScreen } from '../screens/AddTransactionScreen';
import { GoalsScreen } from '../screens/GoalsScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { InsightsScreen } from '../screens/InsightsScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { TransactionsScreen } from '../screens/TransactionsScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

type AnimatedTabIconProps = {
  focused: boolean;
  iconName: string;
  activeColor: string;
  inactiveColor: string;
};

function AnimatedTabIcon({
  focused,
  iconName,
  activeColor,
  inactiveColor,
}: AnimatedTabIconProps) {
  const scaleAnim = React.useRef(new Animated.Value(focused ? 1 : 0)).current;
  const riseAnim = React.useRef(new Animated.Value(focused ? 1 : 0)).current;
  const chipAnim = React.useRef(new Animated.Value(focused ? 1 : 0)).current;

  React.useEffect(() => {
    Animated.parallel([
      Animated.timing(scaleAnim, {
        toValue: focused ? 1 : 0,
        duration: 190,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }),
      Animated.timing(riseAnim, {
        toValue: focused ? 1 : 0,
        duration: 210,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }),
      Animated.timing(chipAnim, {
        toValue: focused ? 1 : 0,
        duration: 180,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }),
    ]).start();
  }, [focused, chipAnim, riseAnim, scaleAnim]);

  const chipBackgroundColor = chipAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['rgba(0,0,0,0)', 'rgba(37,99,235,0.16)'],
  });

  const chipBorderColor = chipAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['rgba(0,0,0,0)', 'rgba(37,99,235,0.32)'],
  });

  const iconScale = scaleAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.08],
  });

  const iconTranslateY = riseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -1.5],
  });

  return (
    <View style={styles.tabIconWrap}>
      <Animated.View
        style={[
          styles.iconChip,
          {
            transform: [{ scale: iconScale }, { translateY: iconTranslateY }],
            backgroundColor: chipBackgroundColor,
            borderColor: chipBorderColor,
          },
        ]}
      >
        <MaterialCommunityIcons
          name={iconName as any}
          color={focused ? activeColor : inactiveColor}
          size={22}
        />
      </Animated.View>
    </View>
  );
}

function TransactionsStackNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        header: (props) => <AppHeader {...props} />,
      }}
    >
      <Stack.Screen
        name="TransactionsList"
        component={TransactionsScreen}
        options={{ title: 'Transactions' }}
      />
      <Stack.Screen
        name="AddTransaction"
        component={AddTransactionScreen}
        options={({ route }: any) => ({
          title: route?.params?.transaction ? 'Edit Transaction' : 'Add Transaction',
        })}
      />
    </Stack.Navigator>
  );
}

export function RootNavigator() {
  const themeMode = useAppSelector(selectThemeMode);
  const colors = getThemeColors(themeMode);

  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          height: 70,
          paddingTop: 6,
          paddingBottom: 8,
        },
        tabBarShowLabel: true,
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
          marginBottom: 2,
        },
        tabBarItemStyle: {
          paddingTop: 2,
        },
        headerShown: true,
        header: (props) => <AppHeader {...props} />,
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          title: 'Dashboard',
          tabBarLabel: 'Home',
          tabBarIcon: ({ focused }) => (
            <AnimatedTabIcon
              focused={focused}
              iconName="view-dashboard-outline"
              activeColor={colors.primary}
              inactiveColor={colors.textMuted}
            />
          ),
        }}
      />
      <Tab.Screen
        name="TransactionsTab"
        component={TransactionsStackNavigator}
        options={{
          title: 'Transactions',
          tabBarLabel: 'Transactions',
          headerShown: false,
          tabBarIcon: ({ focused }) => (
            <AnimatedTabIcon
              focused={focused}
              iconName="receipt-text-outline"
              activeColor={colors.primary}
              inactiveColor={colors.textMuted}
            />
          ),
        }}
      />
      <Tab.Screen
        name="Goals"
        component={GoalsScreen}
        options={{
          title: 'Goals',
          tabBarLabel: 'Goals',
          tabBarIcon: ({ focused }) => (
            <AnimatedTabIcon
              focused={focused}
              iconName="target"
              activeColor={colors.primary}
              inactiveColor={colors.textMuted}
            />
          ),
        }}
      />
      <Tab.Screen
        name="Insights"
        component={InsightsScreen}
        options={{
          title: 'Insights',
          tabBarLabel: 'Insights',
          tabBarIcon: ({ focused }) => (
            <AnimatedTabIcon
              focused={focused}
              iconName="chart-areaspline"
              activeColor={colors.primary}
              inactiveColor={colors.textMuted}
            />
          ),
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          title: 'Settings',
          tabBarLabel: 'Settings',
          tabBarIcon: ({ focused }) => (
            <AnimatedTabIcon
              focused={focused}
              iconName="cog-outline"
              activeColor={colors.primary}
              inactiveColor={colors.textMuted}
            />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabIconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconChip: {
    width: 38,
    height: 30,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
});

