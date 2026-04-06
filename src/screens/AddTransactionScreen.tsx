import DateTimePicker from '@react-native-community/datetimepicker';
import { useFocusEffect } from '@react-navigation/native';
import { format, parseISO } from 'date-fns';
import React, { useCallback, useRef, useState } from 'react';
import {
    Alert,
    Animated,
    Easing,
    KeyboardAvoidingView,
    Platform,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { StorageService } from '../services/StorageService';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { addTransaction, updateTransaction as updateTransactionInStore } from '../store/transactionsSlice';
import { selectThemeMode } from '../store/uiSlice';
import { getThemeColors } from '../theme/colors';

const EXPENSE_CATEGORIES = [
  'Groceries',
  'Entertainment',
  'Utilities',
  'Transport',
  'Healthcare',
  'Shopping',
  'Food & Dining',
  'Other',
];

const INCOME_CATEGORIES = ['Salary', 'Freelance', 'Investment', 'Bonus', 'Other'];

export function AddTransactionScreen({ navigation, route }: any) {
  const dispatch = useAppDispatch();
  const themeMode = useAppSelector(selectThemeMode);
  const colors = getThemeColors(themeMode);
  const editingTransaction = route?.params?.transaction;
  const isEditMode = Boolean(editingTransaction);

  const [type, setType] = useState<'income' | 'expense'>(editingTransaction?.type ?? 'expense');
  const [amount, setAmount] = useState(
    editingTransaction ? Math.abs(editingTransaction.amount).toString() : ''
  );
  const [category, setCategory] = useState(
    editingTransaction?.category ??
      (editingTransaction?.type === 'income' ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0])
  );
  const [date, setDate] = useState(
    editingTransaction?.date ? parseISO(editingTransaction.date) : new Date()
  );
  const [notes, setNotes] = useState(editingTransaction?.notes ?? '');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [loading, setLoading] = useState(false);
  const screenAnim = useRef(new Animated.Value(0)).current;

  useFocusEffect(useCallback(() => {
    screenAnim.setValue(0);

    Animated.timing(screenAnim, {
      toValue: 1,
      duration: 380,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [screenAnim]));

  const categories = type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;
  const accentColor = type === 'expense' ? '#EF4444' : '#16A34A';

  const handleDateChange = (event: any, selectedDate?: Date) => {
    Platform.OS === 'android' && setShowDatePicker(false);
    if (selectedDate) {
      setDate(selectedDate);
    }
  };

  const handleSaveTransaction = async () => {
    if (!amount || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid amount');
      return;
    }

    setLoading(true);
    try {
      const numAmount = parseFloat(amount);
      const finalAmount = type === 'income' ? numAmount : -numAmount;

      const payload = {
        amount: finalAmount,
        type,
        category,
        date: format(date, 'yyyy-MM-dd'),
        notes: notes.trim() || undefined,
        color: type === 'income' ? '#4CAF50' : '#FF9800',
      };

      if (isEditMode && editingTransaction?.id) {
        const updatedTransaction = await StorageService.updateTransaction(
          editingTransaction.id,
          payload
        );
        dispatch(updateTransactionInStore(updatedTransaction));
        Alert.alert('Success', 'Transaction updated successfully!', [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]);
      } else {
        const newTransaction = await StorageService.addTransaction(payload);
        dispatch(addTransaction(newTransaction));
        Alert.alert('Success', 'Transaction added successfully!', [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to add transaction');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const screenAnimatedStyle = {
    opacity: screenAnim,
    transform: [
      {
        translateY: screenAnim.interpolate({
          inputRange: [0, 1],
          outputRange: [18, 0],
        }),
      },
    ],
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <Animated.View style={[styles.contentWrap, screenAnimatedStyle]}>
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Type Selection */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Transaction Type</Text>
            <View style={styles.typeRow}>
              {(['expense', 'income'] as const).map((t) => (
                <TouchableOpacity
                  key={t}
                  style={[
                    styles.typeButton,
                    type === t && { backgroundColor: colors.primary, borderColor: colors.primary },
                  ]}
                  onPress={() => {
                    setType(t);
                    setCategory(t === 'expense' ? EXPENSE_CATEGORIES[0] : INCOME_CATEGORIES[0]);
                  }}
                  activeOpacity={0.85}
                >
                  <Text
                    style={[
                      styles.typeButtonText,
                      { color: colors.textMuted },
                      type === t && styles.typeButtonTextActive,
                    ]}
                  >
                    {t === 'expense' ? '💸 Expense' : '💰 Income'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Amount */}
          <View style={styles.section}>
            <Text style={[styles.label, { color: colors.text }]}>Amount</Text>
            <View style={[styles.amountInputWrapper, { backgroundColor: colors.surface, borderColor: colors.border }] }>
              <Text style={[styles.amountCurrency, { color: accentColor }]}>$</Text>
              <TextInput
                style={[styles.amountInput, { color: colors.text }]}
                placeholder="0.00"
                placeholderTextColor={colors.textMuted}
                keyboardType="decimal-pad"
                value={amount}
                onChangeText={setAmount}
              />
            </View>
          </View>

          {/* Category */}
          <View style={styles.section}>
            <Text style={[styles.label, { color: colors.text }]}>Category</Text>
            <View style={styles.categoryPicker}>
              {categories.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.categoryOption,
                    category === cat && { backgroundColor: colors.primary, borderColor: colors.primary },
                  ]}
                  onPress={() => setCategory(cat)}
                  activeOpacity={0.85}
                >
                  <Text
                    style={[
                      styles.categoryOptionText,
                      { color: colors.textMuted },
                      category === cat && styles.categoryOptionTextActive,
                    ]}
                  >
                    {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Date */}
          <View style={styles.section}>
            <Text style={[styles.label, { color: colors.text }]}>Date</Text>
            <TouchableOpacity
              style={[styles.dateButton, { backgroundColor: colors.surface, borderColor: colors.border }]}
              onPress={() => setShowDatePicker(true)}
            >
              <Text style={[styles.dateButtonText, { color: colors.text }]}>{format(date, 'MMM dd, yyyy')}</Text>
            </TouchableOpacity>
            {showDatePicker && (
              <DateTimePicker
                value={date}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={handleDateChange}
              />
            )}
          </View>

          {/* Notes */}
          <View style={styles.section}>
            <Text style={[styles.label, { color: colors.text }]}>Notes (Optional)</Text>
            <TextInput
              style={[styles.notesInput, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border }]}
              placeholder="Add a note..."
              placeholderTextColor={colors.textMuted}
              multiline
              numberOfLines={4}
              value={notes}
              onChangeText={setNotes}
            />
          </View>

          {/* Save Button */}
          <TouchableOpacity
            style={[
              styles.saveButton,
              { backgroundColor: colors.primary },
              loading && styles.saveButtonDisabled,
            ]}
            onPress={handleSaveTransaction}
            disabled={loading}
            activeOpacity={0.85}
          >
            <Text style={styles.saveButtonText}>
              {loading ? 'Saving...' : isEditMode ? 'Update Transaction' : 'Add Transaction'}
            </Text>
          </TouchableOpacity>
        </ScrollView>
        </Animated.View>
      </KeyboardAvoidingView>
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
  contentWrap: {
    flex: 1,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
    color: '#333',
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
    color: '#333',
  },
  typeRow: {
    flexDirection: 'row',
    gap: 12,
  },
  typeButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#e0e0e0',
    alignItems: 'center',
  },
  typeButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  typeButtonTextActive: {
    color: '#fff',
  },
  amountInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    paddingHorizontal: 12,
  },
  amountCurrency: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2196F3',
    marginRight: 4,
  },
  amountInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  categoryPicker: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryOption: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    marginBottom: 8,
  },
  categoryOptionText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#666',
  },
  categoryOptionTextActive: {
    color: '#fff',
  },
  dateButton: {
    paddingVertical: 12,
    paddingHorizontal: 12,
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  dateButtonText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  notesInput: {
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 14,
    color: '#333',
    textAlignVertical: 'top',
  },
  saveButton: {
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 32,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.16,
    shadowRadius: 4,
  },
  saveButtonDisabled: {
    backgroundColor: '#ccc',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
});
