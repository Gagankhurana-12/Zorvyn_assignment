import { useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { endOfMonth, isWithinInterval, parseISO, startOfMonth, subMonths } from 'date-fns';
import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
    Alert,
    Animated,
    Easing,
    FlatList,
    RefreshControl,
    SafeAreaView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { StorageService } from '../services/StorageService';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { deleteTransaction, selectAllTransactions, setTransactions } from '../store/transactionsSlice';
import { selectThemeMode } from '../store/uiSlice';
import { getThemeColors } from '../theme/colors';
import { formatCurrency, formatShortDate } from '../utils/helpers';

type Props = NativeStackScreenProps<any>;

export function TransactionsScreen({ navigation }: Props) {
  const dispatch = useAppDispatch();
  const transactions = useAppSelector(selectAllTransactions);
  const themeMode = useAppSelector(selectThemeMode);
  const colors = getThemeColors(themeMode);

  const [refreshing, setRefreshing] = React.useState(false);
  const [searchText, setSearchText] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all');
  const [periodFilter, setPeriodFilter] = useState<'all' | 'thisMonth' | 'lastMonth' | 'last3Months'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const screenAnim = useRef(new Animated.Value(0)).current;
  const fabPulse = useRef(new Animated.Value(1)).current;

  useFocusEffect(useCallback(() => {
    screenAnim.setValue(0);
    fabPulse.setValue(1);

    Animated.timing(screenAnim, {
      toValue: 1,
      duration: 360,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();

    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(fabPulse, {
          toValue: 1.05,
          duration: 950,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(fabPulse, {
          toValue: 1,
          duration: 950,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ])
    );

    pulseLoop.start();
    return () => pulseLoop.stop();
  }, [fabPulse, screenAnim]));

  const availableCategories = useMemo(() => {
    const unique = Array.from(new Set(transactions.map((t) => t.category))).sort();
    return ['All', ...unique];
  }, [transactions]);

  const filteredTransactions = useMemo(() => {
    let filtered = [...transactions].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );

    if (periodFilter !== 'all') {
      const now = new Date();
      let start: Date;
      let end: Date;

      if (periodFilter === 'thisMonth') {
        start = startOfMonth(now);
        end = endOfMonth(now);
      } else if (periodFilter === 'lastMonth') {
        const lastMonth = subMonths(now, 1);
        start = startOfMonth(lastMonth);
        end = endOfMonth(lastMonth);
      } else {
        start = startOfMonth(subMonths(now, 2));
        end = endOfMonth(now);
      }

      filtered = filtered.filter((t) =>
        isWithinInterval(parseISO(t.date), { start, end })
      );
    }

    if (filterType !== 'all') {
      filtered = filtered.filter((t) => t.type === filterType);
    }

    if (categoryFilter !== 'All') {
      filtered = filtered.filter((t) => t.category === categoryFilter);
    }

    if (searchText.trim()) {
      const search = searchText.toLowerCase();
      filtered = filtered.filter(
        (t) =>
          t.category.toLowerCase().includes(search) ||
          (t.notes && t.notes.toLowerCase().includes(search)) ||
          t.amount.toString().includes(search)
      );
    }

    return filtered;
  }, [transactions, filterType, searchText, categoryFilter, periodFilter]);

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

  const handleDeleteTransaction = (id: string) => {
    Alert.alert('Delete Transaction', 'Are you sure you want to delete this transaction?', [
      { text: 'Cancel', onPress: () => {}, style: 'cancel' },
      {
        text: 'Delete',
        onPress: async () => {
          try {
            await StorageService.deleteTransaction(id);
            dispatch(deleteTransaction(id));
          } catch {
            Alert.alert('Error', 'Failed to delete transaction');
          }
        },
        style: 'destructive',
      },
    ]);
  };

  const renderTransaction = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={[styles.transactionItem, { backgroundColor: colors.surface }]}
      onPress={() => navigation.navigate('AddTransaction', { transaction: item })}
    >
      <View style={styles.transactionLeft}>
        <View
          style={[
            styles.categoryBadge,
            { backgroundColor: item.type === 'income' ? '#16653433' : '#7f1d1d33' },
          ]}
        >
          <Text style={[styles.categoryIcon, { color: colors.text }]}>{item.category.charAt(0)}</Text>
        </View>
        <View style={styles.transactionInfo}>
          <Text style={[styles.category, { color: colors.text }]}>{item.category}</Text>
          <Text style={[styles.date, { color: colors.textMuted }]}>{formatShortDate(item.date)}</Text>
          {item.notes && <Text style={[styles.notes, { color: colors.textMuted }]}>{item.notes}</Text>}
        </View>
      </View>
      <View style={styles.transactionRight}>
        <Text style={[styles.editHint, { color: colors.textMuted }]}>Tap to edit</Text>
        <Text
          style={[
            styles.amount,
            { color: item.type === 'income' ? '#4CAF50' : '#FF6B6B' },
          ]}
        >
          {item.type === 'income' ? '+' : '-'}
          {formatCurrency(Math.abs(item.amount))}
        </Text>
        <TouchableOpacity
          onPress={() => handleDeleteTransaction(item.id)}
          style={styles.deleteButton}
        >
          <Text style={[styles.deleteText, { color: colors.textMuted }]}>✕</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  const screenAnimatedStyle = {
    flex: 1,
    opacity: screenAnim,
    transform: [
      {
        translateY: screenAnim.interpolate({
          inputRange: [0, 1],
          outputRange: [14, 0],
        }),
      },
    ],
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }] }>
      <Animated.View style={screenAnimatedStyle}>
      <View style={styles.header}>
        <TextInput
          style={[
            styles.searchInput,
            { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border },
          ]}
          placeholder="Search transactions..."
          placeholderTextColor={colors.textMuted}
          value={searchText}
          onChangeText={setSearchText}
        />
      </View>

      <View style={styles.filterRow}>
        {(['all', 'income', 'expense'] as const).map((type) => (
          <TouchableOpacity
            key={type}
            style={[
              styles.filterButton,
              { backgroundColor: colors.surface, borderColor: colors.border },
              filterType === type && styles.filterButtonActive,
            ]}
            onPress={() => setFilterType(type)}
          >
            <Text
              style={[
                styles.filterText,
                { color: colors.textMuted },
                filterType === type && styles.filterTextActive,
              ]}
            >
              {type.charAt(0).toUpperCase() + type.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.periodRow}>
        {(
          [
            { key: 'all', label: 'All Time' },
            { key: 'thisMonth', label: 'This Month' },
            { key: 'lastMonth', label: 'Last Month' },
            { key: 'last3Months', label: 'Last 3 Months' },
          ] as const
        ).map((period) => (
          <TouchableOpacity
            key={period.key}
            style={[
              styles.periodButton,
              { backgroundColor: colors.surface, borderColor: colors.border },
              periodFilter === period.key && styles.periodButtonActive,
            ]}
            onPress={() => setPeriodFilter(period.key)}
          >
            <Text
              style={[
                styles.periodText,
                { color: colors.textMuted },
                periodFilter === period.key && styles.periodTextActive,
              ]}
            >
              {period.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.categoryFilterRow}>
        <FlatList
          horizontal
          data={availableCategories}
          keyExtractor={(item) => item}
          showsHorizontalScrollIndicator={false}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.categoryFilterChip,
                { backgroundColor: colors.chip },
                categoryFilter === item && styles.categoryFilterChipActive,
              ]}
              onPress={() => setCategoryFilter(item)}
            >
              <Text
                style={[
                  styles.categoryFilterChipText,
                  { color: colors.chipText },
                  categoryFilter === item && styles.categoryFilterChipTextActive,
                ]}
              >
                {item}
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>

      {filteredTransactions.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={[styles.emptyStateText, { color: colors.textMuted }]}>
            {transactions.length === 0
              ? 'No transactions yet'
              : 'No transactions match your selected filters'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredTransactions}
          renderItem={renderTransaction}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        />
      )}

      </Animated.View>

      <Animated.View style={[styles.fabAnimWrap, { transform: [{ scale: fabPulse }] }]}>
        <TouchableOpacity
          style={[styles.fabButton, { backgroundColor: colors.primary }]}
          onPress={() => navigation.navigate('AddTransaction')}
          activeOpacity={0.85}
        >
          <Text style={styles.fabPlus}>+</Text>
        </TouchableOpacity>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    padding: 16,
    paddingBottom: 0,
  },
  searchInput: {
    backgroundColor: '#fff',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
    gap: 8,
  },
  filterButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  filterButtonActive: {
    backgroundColor: '#2196F3',
    borderColor: '#2196F3',
  },
  filterText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#666',
    textAlign: 'center',
  },
  filterTextActive: {
    color: '#fff',
  },
  periodRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  periodButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: '#fff',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  periodButtonActive: {
    backgroundColor: '#111827',
    borderColor: '#111827',
  },
  periodText: {
    fontSize: 11,
    color: '#555',
    fontWeight: '600',
  },
  periodTextActive: {
    color: '#fff',
  },
  categoryFilterRow: {
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  categoryFilterChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 16,
    backgroundColor: '#EEF2FF',
    marginRight: 8,
  },
  categoryFilterChipActive: {
    backgroundColor: '#1D4ED8',
  },
  categoryFilterChipText: {
    fontSize: 12,
    color: '#1E3A8A',
    fontWeight: '600',
  },
  categoryFilterChipTextActive: {
    color: '#fff',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    paddingBottom: 96,
  },
  transactionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
  },
  transactionLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  categoryBadge: {
    width: 44,
    height: 44,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryIcon: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  transactionInfo: {
    flex: 1,
  },
  category: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  date: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  notes: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  transactionRight: {
    alignItems: 'flex-end',
    gap: 4,
  },
  editHint: {
    fontSize: 10,
    color: '#777',
  },
  amount: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  deleteButton: {
    padding: 4,
  },
  deleteText: {
    fontSize: 12,
    color: '#999',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyStateText: {
    fontSize: 14,
    color: '#999',
  },
  fabButton: {
    width: 58,
    height: 58,
    borderRadius: 29,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
  },
  fabAnimWrap: {
    position: 'absolute',
    right: 20,
    bottom: 24,
  },
  fabPlus: {
    color: '#ffffff',
    fontSize: 34,
    lineHeight: 36,
    fontWeight: '700',
    marginTop: -1,
  },
});