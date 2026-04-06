import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useCallback, useMemo, useRef } from 'react';
import {
    Animated,
    Easing,
    RefreshControl,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { PieChart } from 'react-native-chart-kit';
import { StorageService } from '../services/StorageService';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { selectAllTransactions, setTransactions } from '../store/transactionsSlice';
import { selectThemeMode } from '../store/uiSlice';
import { getThemeColors } from '../theme/colors';
import {
    calculateByCategory,
    formatCurrency,
    getThisWeekVsLastWeek,
} from '../utils/helpers';

const pieColors = ['#2563EB', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#14B8A6'];

export function InsightsScreen() {
  const dispatch = useAppDispatch();
  const transactions = useAppSelector(selectAllTransactions);
  const themeMode = useAppSelector(selectThemeMode);
  const colors = getThemeColors(themeMode);
  const [refreshing, setRefreshing] = React.useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(18)).current;

  useFocusEffect(useCallback(() => {
    fadeAnim.setValue(0);
    slideAnim.setValue(18);

    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, slideAnim]));

  const insights = useMemo(() => {
    const categoryBreakdown = calculateByCategory(transactions, 'expense');
    const weekComparison = getThisWeekVsLastWeek(transactions);

    const topCategories = Object.entries(categoryBreakdown)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5);

    const avgAmount = transactions.length > 0
      ? transactions.reduce((sum, item) => sum + Math.abs(item.amount), 0) / transactions.length
      : 0;

    const incomeCount = transactions.filter((item) => item.type === 'income').length;
    const expenseCount = transactions.filter((item) => item.type === 'expense').length;

    return {
      topCategories,
      weekComparison,
      avgAmount,
      incomeCount,
      expenseCount,
      categoryBreakdown,
    };
  }, [transactions]);

  const weekDelta = insights.weekComparison.lastWeek > 0
    ? ((insights.weekComparison.thisWeek - insights.weekComparison.lastWeek) / insights.weekComparison.lastWeek) * 100
    : 0;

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

  const pieData = insights.topCategories.map(([category, amount], index) => ({
    name: category.length > 12 ? `${category.slice(0, 12)}…` : category,
    amount,
    color: pieColors[index % pieColors.length],
    legendFontColor: themeMode === 'dark' ? '#D1D5DB' : '#4B5563',
    legendFontSize: 12,
  }));

  const totalCategoryValue = insights.topCategories.reduce((sum, [, amount]) => sum + amount, 0);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        style={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
          <LinearGradient
            colors={themeMode === 'dark' ? ['#1E3A8A', '#0F172A'] : ['#2563EB', '#0F172A']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.heroCard}
          >
            <Text style={styles.heroTitle}>Insights Snapshot</Text>
            <Text style={styles.heroSub}>Category split and quick performance at a glance.</Text>
            <View style={styles.heroStats}>
              <View style={styles.heroStatItem}>
                <Text style={styles.heroStatValue}>{insights.expenseCount}</Text>
                <Text style={styles.heroStatLabel}>Expenses</Text>
              </View>
              <View style={styles.heroStatItem}>
                <Text style={styles.heroStatValue}>{insights.incomeCount}</Text>
                <Text style={styles.heroStatLabel}>Income</Text>
              </View>
              <View style={styles.heroStatItem}>
                <Text style={styles.heroStatValue}>{formatCurrency(insights.avgAmount)}</Text>
                <Text style={styles.heroStatLabel}>Avg</Text>
              </View>
            </View>
          </LinearGradient>

          <View style={styles.insightSection}>
            <Text style={[styles.insightTitle, { color: colors.text }]}>Week Over Week</Text>
            <View style={[styles.comparisonCardWide, { backgroundColor: colors.surface }]}>
              <View style={styles.comparisonTop}>
                <Text style={[styles.comparisonCaption, { color: colors.textMuted }]}>This week</Text>
                <Text style={styles.comparisonMain}>{formatCurrency(insights.weekComparison.thisWeek)}</Text>
              </View>
              <View style={styles.comparisonBottom}>
                <Text style={[styles.comparisonLabel, { color: colors.textMuted }]}>Last week {formatCurrency(insights.weekComparison.lastWeek)}</Text>
                <Text style={[styles.deltaText, { color: weekDelta <= 0 ? '#22C55E' : '#EF4444' }]}>
                  {weekDelta <= 0 ? '↓' : '↑'} {Math.abs(weekDelta).toFixed(1)}%
                </Text>
              </View>
            </View>
          </View>

          {pieData.length > 0 && (
            <View style={styles.insightSection}>
              <Text style={[styles.insightTitle, { color: colors.text }]}>Spending by Category</Text>
              <View style={[styles.chartCard, { backgroundColor: colors.surface }]}>
                <PieChart
                  data={pieData}
                  width={320}
                  height={220}
                  accessor="amount"
                  backgroundColor="transparent"
                  paddingLeft="12"
                  absolute
                  hasLegend
                  chartConfig={{
                    backgroundGradientFrom: colors.surface,
                    backgroundGradientTo: colors.surface,
                    color: () => (themeMode === 'dark' ? '#60A5FA' : '#2563EB'),
                    labelColor: () => (themeMode === 'dark' ? '#D1D5DB' : '#4B5563'),
                  }}
                  style={styles.chart}
                />
              </View>
            </View>
          )}

          {insights.topCategories.length > 0 && (
            <View style={styles.insightSection}>
              <Text style={[styles.insightTitle, { color: colors.text }]}>Top Categories</Text>
              <View style={[styles.listCard, { backgroundColor: colors.surface }]}>
                {insights.topCategories.map(([category, amount]) => {
                  const ratio = totalCategoryValue > 0 ? Math.min(100, (amount / totalCategoryValue) * 100) : 0;

                  return (
                    <View key={category} style={styles.rowItem}>
                      <View style={styles.rowTop}>
                        <Text style={[styles.rowLabel, { color: colors.text }]}>{category}</Text>
                        <Text style={[styles.rowValue, { color: colors.text }]}>{formatCurrency(amount)}</Text>
                      </View>
                      <View style={[styles.rowTrack, { backgroundColor: colors.surfaceAlt }]}>
                        <View style={[styles.rowFill, { width: `${ratio}%`, backgroundColor: colors.text }]} />
                      </View>
                    </View>
                  );
                })}
              </View>
            </View>
          )}

          {transactions.length === 0 && (
            <View style={styles.emptyState}>
              <Text style={[styles.emptyStateText, { color: colors.textMuted }]}>No transactions yet. Start tracking to see insights!</Text>
            </View>
          )}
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
  heroCard: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.14,
    shadowRadius: 4,
  },
  heroTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#ffffff',
  },
  heroSub: {
    fontSize: 12,
    marginTop: 4,
    marginBottom: 12,
    color: '#dbeafe',
  },
  heroStats: {
    flexDirection: 'row',
    gap: 10,
  },
  heroStatItem: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 10,
    paddingVertical: 10,
  },
  heroStatValue: {
    fontSize: 15,
    fontWeight: '800',
    color: '#ffffff',
  },
  heroStatLabel: {
    fontSize: 11,
    marginTop: 3,
    color: '#bfdbfe',
  },
  insightSection: {
    marginBottom: 20,
  },
  insightTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
  },
  comparisonCardWide: {
    borderRadius: 14,
    padding: 14,
  },
  comparisonTop: {
    marginBottom: 8,
  },
  comparisonCaption: {
    fontSize: 12,
    marginBottom: 2,
  },
  comparisonMain: {
    fontSize: 24,
    fontWeight: '800',
    color: '#2563EB',
  },
  comparisonBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  comparisonLabel: {
    fontSize: 12,
  },
  deltaText: {
    fontSize: 14,
    fontWeight: '700',
  },
  chartCard: {
    borderRadius: 14,
    paddingVertical: 8,
    paddingRight: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  chart: {
    borderRadius: 12,
    marginLeft: -6,
  },
  listCard: {
    borderRadius: 14,
    padding: 14,
    gap: 12,
  },
  rowItem: {
    gap: 6,
  },
  rowTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rowLabel: {
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
    marginRight: 12,
  },
  rowValue: {
    fontSize: 13,
    fontWeight: '700',
  },
  rowTrack: {
    height: 8,
    borderRadius: 999,
    overflow: 'hidden',
  },
  rowFill: {
    height: 8,
    borderRadius: 999,
  },
  emptyState: {
    paddingVertical: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyStateText: {
    fontSize: 14,
  },
});
