import { useFocusEffect } from '@react-navigation/native';
import { format, parseISO, subDays } from 'date-fns';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useCallback, useMemo, useRef } from 'react';
import {
    Animated,
    Dimensions,
    Easing,
    RefreshControl,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { StorageService } from '../services/StorageService';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { selectAllTransactions, setTransactions } from '../store/transactionsSlice';
import { selectThemeMode } from '../store/uiSlice';
import { getThemeColors } from '../theme/colors';
import { calculateBalance, calculateByCategory, calculateTotalExpenses, calculateTotalIncome, formatCurrency, getTopCategory } from '../utils/helpers';

const chartWidth = Dimensions.get('window').width - 48;

export function HomeScreen({ navigation }: any) {
  const dispatch = useAppDispatch();
  const transactions = useAppSelector(selectAllTransactions);
  const themeMode = useAppSelector(selectThemeMode);
  const colors = getThemeColors(themeMode);
  const [refreshing, setRefreshing] = React.useState(false);
  const heroAnim = useRef(new Animated.Value(0)).current;
  const contentAnim = useRef(new Animated.Value(0)).current;

  useFocusEffect(useCallback(() => {
    heroAnim.setValue(0);
    contentAnim.setValue(0);

    Animated.stagger(100, [
      Animated.timing(heroAnim, {
        toValue: 1,
        duration: 420,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(contentAnim, {
        toValue: 1,
        duration: 450,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [contentAnim, heroAnim]));

  const stats = useMemo(() => {
    const balance = calculateBalance(transactions);
    const income = calculateTotalIncome(transactions);
    const expenses = calculateTotalExpenses(transactions);
    const topCategory = getTopCategory(transactions);
    const categoryBreakdown = calculateByCategory(transactions, 'expense');
    const savingsRate = income > 0 ? ((income - expenses) / income) * 100 : 0;
    const recentTransactions = [...transactions]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 4);
    const weeklyTrend = Array.from({ length: 7 }).map((_, index) => {
      const date = subDays(new Date(), 6 - index);
      const dateKey = format(date, 'yyyy-MM-dd');
      const dailyExpense = transactions
        .filter((item) => item.type === 'expense' && item.date === dateKey)
        .reduce((sum, item) => sum + Math.abs(item.amount), 0);

      return {
        label: format(date, 'EEE'),
        value: dailyExpense,
      };
    });

    return {
      balance,
      income,
      expenses,
      topCategory,
      categoryBreakdown,
      savingsRate,
      recentTransactions,
      weeklyTrend,
    };
  }, [transactions]);

  const chartConfig = {
    backgroundGradientFrom: colors.surface,
    backgroundGradientTo: colors.surface,
    decimalPlaces: 0,
    color: (opacity = 1) =>
      themeMode === 'dark' ? `rgba(96, 165, 250, ${opacity})` : `rgba(37, 99, 235, ${opacity})`,
    labelColor: (opacity = 1) =>
      themeMode === 'dark' ? `rgba(209, 213, 219, ${opacity})` : `rgba(75, 85, 99, ${opacity})`,
    propsForDots: {
      r: '3',
      strokeWidth: '2',
      stroke: themeMode === 'dark' ? '#93c5fd' : '#1d4ed8',
    },
    propsForBackgroundLines: {
      strokeDasharray: '',
      stroke: themeMode === 'dark' ? '#243244' : '#e5e7eb',
      strokeWidth: 0.6,
    },
  };

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      const updatedTransactions = await StorageService.getTransactions();
      dispatch(setTransactions(updatedTransactions));
    } catch (error) {
      console.error('Error refreshing:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const heroAnimatedStyle = {
    opacity: heroAnim,
    transform: [
      {
        translateY: heroAnim.interpolate({
          inputRange: [0, 1],
          outputRange: [18, 0],
        }),
      },
    ],
  };

  const contentAnimatedStyle = {
    opacity: contentAnim,
    transform: [
      {
        translateY: contentAnim.interpolate({
          inputRange: [0, 1],
          outputRange: [24, 0],
        }),
      },
    ],
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        style={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Balance Card */}
        <Animated.View style={heroAnimatedStyle}>
          <LinearGradient
            colors={themeMode === 'dark' ? ['#1E3A8A', '#0F172A'] : ['#1D4ED8', '#0F172A']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.balanceCard}
          >
            <Text style={styles.balanceLabel}>Current Balance</Text>
            <Text style={[styles.balanceAmount, { color: stats.balance >= 0 ? '#86EFAC' : '#FCA5A5' }]}>
              {formatCurrency(stats.balance)}
            </Text>
            <TouchableOpacity
              style={styles.quickActionButton}
              activeOpacity={0.85}
              onPress={() => navigation.navigate('TransactionsTab', { screen: 'AddTransaction' })}
            >
              <Text style={styles.quickActionButtonText}>+ Add Transaction</Text>
            </TouchableOpacity>
          </LinearGradient>
        </Animated.View>

        <Animated.View style={contentAnimatedStyle}>

        {/* Summary Cards */}
        <View style={styles.summaryRow}>
          <View style={[styles.summaryCard, styles.incomeCard]}>
            <Text style={[styles.summaryLabel, { color: colors.textMuted }]}>Income</Text>
            <Text style={styles.summaryAmount}>{formatCurrency(stats.income)}</Text>
          </View>
          <View style={[styles.summaryCard, styles.expenseCard]}>
            <Text style={[styles.summaryLabel, { color: colors.textMuted }]}>Expenses</Text>
            <Text style={styles.summaryAmount}>{formatCurrency(stats.expenses)}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Savings Health</Text>
          <View style={[styles.savingsCard, { backgroundColor: colors.surface }] }>
            <View style={styles.savingsHeader}>
              <Text style={[styles.savingsLabel, { color: colors.textMuted }]}>Savings Rate</Text>
              <Text style={styles.savingsValue}>{Math.max(0, Math.round(stats.savingsRate))}%</Text>
            </View>
            <View style={[styles.savingsTrack, { backgroundColor: colors.surfaceAlt }]}>
              <View style={[styles.savingsFill, { width: `${Math.min(Math.max(stats.savingsRate, 0), 100)}%` }]} />
            </View>
            <Text style={[styles.savingsHint, { color: colors.textMuted }]}>Based on total income vs total expenses.</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Weekly Expense Trend</Text>
          <View style={[styles.chartCard, { backgroundColor: colors.surface }]}>
            <LineChart
              data={{
                labels: stats.weeklyTrend.map((point) => point.label),
                datasets: [{ data: stats.weeklyTrend.map((point) => point.value) }],
              }}
              width={chartWidth}
              height={200}
              chartConfig={chartConfig}
              bezier
              withDots
              withShadow={false}
              withInnerLines
              withOuterLines={false}
              fromZero
              style={styles.chart}
            />
          </View>
        </View>

        {/* Top Category */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Top Spending Category</Text>
          {stats.topCategory ? (
            <View style={[styles.topCategoryCard, { backgroundColor: colors.surface }] }>
              <Text style={[styles.categoryName, { color: colors.text }]}>{stats.topCategory}</Text>
              <Text style={styles.categoryAmount}>
                {formatCurrency(stats.categoryBreakdown[stats.topCategory])}
              </Text>
            </View>
          ) : (
            <View style={[styles.emptyState, { backgroundColor: colors.surface }] }>
              <Text style={[styles.emptyStateText, { color: colors.textMuted }]}>No expenses yet. Start tracking!</Text>
            </View>
          )}
        </View>

        {/* Category Breakdown */}
        {Object.keys(stats.categoryBreakdown).length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Spending by Category</Text>
            {Object.entries(stats.categoryBreakdown).map(([category, amount], index) => (
              <View key={index} style={[styles.categoryRow, { backgroundColor: colors.surface }]}>
                <Text style={[styles.categoryLabel, { color: colors.text }]}>{category}</Text>
                <Text style={styles.categoryValue}>{formatCurrency(amount)}</Text>
              </View>
            ))}
          </View>
        )}

        <View style={styles.section}>
          <View style={styles.recentHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Recent Transactions</Text>
            <TouchableOpacity onPress={() => navigation.navigate('TransactionsTab')}>
              <Text style={styles.seeAllText}>See all</Text>
            </TouchableOpacity>
          </View>

          {stats.recentTransactions.length === 0 ? (
            <View style={[styles.emptyState, { backgroundColor: colors.surface }] }>
              <Text style={[styles.emptyStateText, { color: colors.textMuted }]}>Start by adding your first transaction.</Text>
            </View>
          ) : (
            stats.recentTransactions.map((transaction) => (
              <TouchableOpacity
                key={transaction.id}
                style={[styles.recentItem, { backgroundColor: colors.surface }]}
                onPress={() => navigation.navigate('TransactionsTab', { screen: 'AddTransaction', params: { transaction } })}
              >
                <View>
                  <Text style={[styles.recentCategory, { color: colors.text }]}>{transaction.category}</Text>
                  <Text style={[styles.recentDate, { color: colors.textMuted }]}>{format(parseISO(transaction.date), 'MMM dd')}</Text>
                </View>
                <Text
                  style={[
                    styles.recentAmount,
                    { color: transaction.type === 'income' ? '#22C55E' : '#EF4444' },
                  ]}
                >
                  {transaction.type === 'income' ? '+' : '-'}{formatCurrency(Math.abs(transaction.amount))}
                </Text>
              </TouchableOpacity>
            ))
          )}
        </View>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  balanceCard: {
    backgroundColor: '#0F172A',
    borderRadius: 16,
    padding: 24,
    marginBottom: 16,
    justifyContent: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  balanceLabel: {
    color: 'rgba(255, 255, 255, 0.75)',
    fontSize: 14,
    marginBottom: 8,
  },
  balanceAmount: {
    color: '#E2E8F0',
    fontSize: 36,
    fontWeight: 'bold',
    marginBottom: 14,
  },
  quickActionButton: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.24)',
  },
  quickActionButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
  },
  summaryRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  summaryCard: {
    flex: 1,
    borderRadius: 12,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  incomeCard: {
    backgroundColor: '#E8F5E9',
  },
  expenseCard: {
    backgroundColor: '#FFEBEE',
  },
  summaryLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  summaryAmount: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
    color: '#333',
  },
  chartCard: {
    backgroundColor: '#fff',
    borderRadius: 14,
    paddingVertical: 8,
    paddingRight: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  chart: {
    borderRadius: 12,
    marginLeft: -6,
  },
  topCategoryCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  categoryAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FF9800',
  },
  categoryRow: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryLabel: {
    fontSize: 14,
    color: '#333',
    flex: 1,
  },
  categoryValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2196F3',
  },
  savingsCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  savingsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  savingsLabel: {
    fontSize: 13,
    color: '#475569',
    fontWeight: '600',
  },
  savingsValue: {
    fontSize: 18,
    color: '#16A34A',
    fontWeight: '800',
  },
  savingsTrack: {
    height: 8,
    backgroundColor: '#E2E8F0',
    borderRadius: 99,
    overflow: 'hidden',
  },
  savingsFill: {
    height: 8,
    backgroundColor: '#16A34A',
    borderRadius: 99,
  },
  savingsHint: {
    marginTop: 8,
    fontSize: 11,
    color: '#64748B',
  },
  recentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  seeAllText: {
    fontSize: 12,
    color: '#2563EB',
    fontWeight: '700',
  },
  recentItem: {
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  recentCategory: {
    fontSize: 14,
    color: '#111827',
    fontWeight: '600',
  },
  recentDate: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  recentAmount: {
    fontSize: 14,
    fontWeight: '800',
  },
  emptyState: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyStateText: {
    fontSize: 14,
    color: '#999',
  },
});
