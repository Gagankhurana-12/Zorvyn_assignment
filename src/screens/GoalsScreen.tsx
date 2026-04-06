import { useFocusEffect } from '@react-navigation/native';
import { endOfMonth, getDate, parseISO, startOfMonth, subDays } from 'date-fns';
import { LinearGradient } from 'expo-linear-gradient';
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
import { addGoal, deleteGoal, selectSavingsGoals, updateGoal } from '../store/goalsSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { selectAllTransactions } from '../store/transactionsSlice';
import { selectThemeMode } from '../store/uiSlice';
import { getThemeColors } from '../theme/colors';
import { formatCurrency, getMonthRange } from '../utils/helpers';

export function GoalsScreen() {
  const dispatch = useAppDispatch();
  const goals = useAppSelector(selectSavingsGoals);
  const transactions = useAppSelector(selectAllTransactions);
  const themeMode = useAppSelector(selectThemeMode);
  const colors = getThemeColors(themeMode);
  const [showAddGoal, setShowAddGoal] = useState(false);
  const [newGoalName, setNewGoalName] = useState('');
  const [newGoalAmount, setNewGoalAmount] = useState('');
  const [customContribution, setCustomContribution] = useState<Record<string, string>>({});
  const heroAnim = useRef(new Animated.Value(0)).current;
  const contentAnim = useRef(new Animated.Value(0)).current;

  useFocusEffect(useCallback(() => {
    heroAnim.setValue(0);
    contentAnim.setValue(0);

    Animated.stagger(110, [
      Animated.timing(heroAnim, {
        toValue: 1,
        duration: 420,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(contentAnim, {
        toValue: 1,
        duration: 440,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [contentAnim, heroAnim]));

  const noSpendStats = React.useMemo(() => {
    const today = new Date();
    const start = startOfMonth(today);
    const end = endOfMonth(today);
    const elapsedDays = getDate(today);

    const expenseDateSet = new Set(
      transactions
        .filter((t) => t.type === 'expense')
        .filter((t) => {
          const d = parseISO(t.date);
          return d >= start && d <= end;
        })
        .map((t) => t.date)
    );

    let streak = 0;
    for (let i = 0; i < elapsedDays; i += 1) {
      const day = subDays(today, i).toISOString().split('T')[0];
      if (expenseDateSet.has(day)) {
        break;
      }
      streak += 1;
    }

    const noSpendDays = elapsedDays - expenseDateSet.size;
    const completion = elapsedDays > 0 ? (noSpendDays / elapsedDays) * 100 : 0;

    return { noSpendDays, elapsedDays, streak, completion };
  }, [transactions]);

  const handleAddGoal = async () => {
    if (!newGoalName.trim() || !newGoalAmount || isNaN(parseFloat(newGoalAmount))) {
      Alert.alert('Invalid Input', 'Please enter a valid goal name and amount');
      return;
    }

    try {
      const { end } = getMonthRange();
      const newGoal = await StorageService.addGoal({
        name: newGoalName,
        targetAmount: parseFloat(newGoalAmount),
        currentAmount: 0,
        deadline: end,
        type: 'savings',
        color: '#2196F3',
      });

      dispatch(addGoal(newGoal));
      setNewGoalName('');
      setNewGoalAmount('');
      setShowAddGoal(false);
      Alert.alert('Success', 'Goal added!');
    } catch {
      Alert.alert('Error', 'Failed to add goal');
    }
  };

  const handleDeleteGoal = (goalId: string) => {
    Alert.alert('Delete Goal', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        onPress: async () => {
          try {
            await StorageService.deleteGoal(goalId);
            dispatch(deleteGoal(goalId));
          } catch {
            Alert.alert('Error', 'Failed to delete goal');
          }
        },
        style: 'destructive',
      },
    ]);
  };

  const handleUpdateProgress = async (goalId: string, currentAmount: number) => {
    try {
      const updatedGoal = await StorageService.updateGoal(goalId, {
        currentAmount,
      });
      dispatch(updateGoal(updatedGoal));
    } catch {
      Alert.alert('Error', 'Failed to update goal');
    }
  };

  const handleCustomContribution = async (goalId: string, currentAmount: number) => {
    const raw = customContribution[goalId];
    if (!raw || isNaN(parseFloat(raw)) || parseFloat(raw) <= 0) {
      Alert.alert('Invalid Amount', 'Enter a valid contribution amount');
      return;
    }

    const contribution = parseFloat(raw);
    await handleUpdateProgress(goalId, currentAmount + contribution);
    setCustomContribution((prev) => ({ ...prev, [goalId]: '' }));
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
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }] }>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <Animated.View style={heroAnimatedStyle}>
          <LinearGradient
            colors={themeMode === 'dark' ? ['#1E3A8A', '#0B132B'] : ['#2563EB', '#0B132B']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.challengeCard}
          >
            <Text style={styles.challengeTitle}>No-Spend Challenge</Text>
            <Text style={styles.challengeSubtitle}>Keep your streak alive this month.</Text>

            <View style={styles.challengeStatsRow}>
              <View style={styles.challengeStatItem}>
                <Text style={styles.challengeStatValue}>{noSpendStats.noSpendDays}</Text>
                <Text style={styles.challengeStatLabel}>No-Spend Days</Text>
              </View>
              <View style={styles.challengeStatItem}>
                <Text style={styles.challengeStatValue}>{noSpendStats.streak}</Text>
                <Text style={styles.challengeStatLabel}>Current Streak</Text>
              </View>
              <View style={styles.challengeStatItem}>
                <Text style={styles.challengeStatValue}>{Math.round(noSpendStats.completion)}%</Text>
                <Text style={styles.challengeStatLabel}>Completion</Text>
              </View>
            </View>

            <View style={styles.challengeProgressTrack}>
              <View
                style={[
                  styles.challengeProgressFill,
                  { width: `${Math.min(noSpendStats.completion, 100)}%` },
                ]}
              />
            </View>
          </LinearGradient>
          </Animated.View>

          <Animated.View style={contentAnimatedStyle}>

          {/* Add Goal Section */}
          {!showAddGoal && (
            <TouchableOpacity
              style={[styles.addButton, { backgroundColor: colors.primary }]}
              onPress={() => setShowAddGoal(true)}
              activeOpacity={0.85}
            >
              <Text style={styles.addButtonText}>+ Add New Goal</Text>
            </TouchableOpacity>
          )}

          {/* Add Goal Form */}
          {showAddGoal && (
            <View style={[styles.addGoalForm, { backgroundColor: colors.surface }] }>
              <Text style={[styles.formTitle, { color: colors.text }]}>Create New Goal</Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.surfaceAlt, borderColor: colors.border, color: colors.text }]}
                placeholder="Goal name"
                placeholderTextColor={colors.textMuted}
                value={newGoalName}
                onChangeText={setNewGoalName}
              />
              <TextInput
                style={[styles.input, { backgroundColor: colors.surfaceAlt, borderColor: colors.border, color: colors.text }]}
                placeholder="Target amount"
                placeholderTextColor={colors.textMuted}
                keyboardType="decimal-pad"
                value={newGoalAmount}
                onChangeText={setNewGoalAmount}
              />
              <View style={styles.formButtonRow}>
                <TouchableOpacity
                  style={[styles.formButton, styles.cancelButton]}
                  onPress={() => {
                    setShowAddGoal(false);
                    setNewGoalName('');
                    setNewGoalAmount('');
                  }}
                  activeOpacity={0.85}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.formButton, styles.submitButton]}
                  onPress={handleAddGoal}
                  activeOpacity={0.85}
                >
                  <Text style={styles.submitButtonText}>Create Goal</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* Goals List */}
          {goals.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateIcon}>🎯</Text>
              <Text style={[styles.emptyStateTitle, { color: colors.text }]}>No Goals Yet</Text>
              <Text style={[styles.emptyStateText, { color: colors.textMuted }] }>
                Set a savings goal to stay motivated and track your progress
              </Text>
            </View>
          ) : (
            goals.map((goal) => {
              const progressPercentage = Math.min(
                (goal.currentAmount / goal.targetAmount) * 100,
                100
              );
              const isCompleted = goal.currentAmount >= goal.targetAmount;

              return (
                <View key={goal.id} style={[styles.goalCard, { backgroundColor: colors.surface, borderLeftColor: colors.primary }]}>
                  <View style={styles.goalHeader}>
                    <Text style={[styles.goalName, { color: colors.text }]}>{goal.name}</Text>
                    <TouchableOpacity onPress={() => handleDeleteGoal(goal.id)} activeOpacity={0.8}>
                      <Text style={[styles.deleteIcon, { color: colors.textMuted }]}>✕</Text>
                    </TouchableOpacity>
                  </View>

                  <View style={styles.goalAmount}>
                    <Text style={styles.currentAmount}>{formatCurrency(goal.currentAmount)}</Text>
                    <Text style={[styles.targetAmount, { color: colors.textMuted }]}>of {formatCurrency(goal.targetAmount)}</Text>
                  </View>

                  {/* Progress Bar */}
                  <View style={styles.progressBarContainer}>
                    <View
                      style={[
                        styles.progressBar,
                        {
                          width: `${progressPercentage}%`,
                          backgroundColor: isCompleted ? '#4CAF50' : '#2196F3',
                        },
                      ]}
                    />
                  </View>

                  <Text style={styles.progressText}>
                    {Math.round(progressPercentage)}% of goal
                    {isCompleted && <Text style={styles.completedText}> ✓ Completed!</Text>}
                  </Text>

                  {/* Progress Buttons */}
                  <View style={styles.progressButtonRow}>
                    <TouchableOpacity
                      style={styles.incrementButton}
                      onPress={() =>
                        handleUpdateProgress(goal.id, goal.currentAmount + 50)
                      }
                      activeOpacity={0.82}
                    >
                      <Text style={styles.incrementButtonText}>+$50</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.incrementButton}
                      onPress={() =>
                        handleUpdateProgress(goal.id, goal.currentAmount + 100)
                      }
                      activeOpacity={0.82}
                    >
                      <Text style={styles.incrementButtonText}>+$100</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.incrementButton}
                      onPress={() =>
                        handleUpdateProgress(goal.id, goal.currentAmount + 250)
                      }
                      activeOpacity={0.82}
                    >
                      <Text style={styles.incrementButtonText}>+$250</Text>
                    </TouchableOpacity>
                  </View>

                  <View style={styles.customContributionRow}>
                    <TextInput
                      style={styles.customContributionInput}
                      placeholder="Custom amount"
                      placeholderTextColor={colors.textMuted}
                      keyboardType="decimal-pad"
                      value={customContribution[goal.id] || ''}
                      onChangeText={(value) =>
                        setCustomContribution((prev) => ({ ...prev, [goal.id]: value }))
                      }
                    />
                    <TouchableOpacity
                      style={styles.customContributionButton}
                      onPress={() => handleCustomContribution(goal.id, goal.currentAmount)}
                      activeOpacity={0.85}
                    >
                      <Text style={styles.customContributionButtonText}>Log</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })
          )}
          </Animated.View>
        </ScrollView>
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
  challengeCard: {
    backgroundColor: '#0B132B',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  challengeTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  challengeSubtitle: {
    color: '#CBD5E1',
    fontSize: 12,
    marginTop: 4,
    marginBottom: 14,
  },
  challengeStatsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  challengeStatItem: {
    alignItems: 'center',
    flex: 1,
  },
  challengeStatValue: {
    color: '#38BDF8',
    fontSize: 22,
    fontWeight: '800',
  },
  challengeStatLabel: {
    color: '#94A3B8',
    fontSize: 11,
    marginTop: 2,
    textAlign: 'center',
  },
  challengeProgressTrack: {
    height: 8,
    backgroundColor: '#1E293B',
    borderRadius: 999,
    overflow: 'hidden',
  },
  challengeProgressFill: {
    height: 8,
    backgroundColor: '#38BDF8',
    borderRadius: 999,
  },
  addButton: {
    backgroundColor: '#2196F3',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginBottom: 20,
    alignItems: 'center',
    elevation: 2,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  addGoalForm: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    elevation: 2,
  },
  formTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
    color: '#333',
  },
  input: {
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
    fontSize: 14,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  formButtonRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  formButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#f0f0f0',
  },
  submitButton: {
    backgroundColor: '#4CAF50',
  },
  cancelButtonText: {
    color: '#666',
    fontWeight: '600',
  },
  submitButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  goalCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
  },
  goalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  goalName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  deleteIcon: {
    fontSize: 18,
    color: '#999',
  },
  goalAmount: {
    marginBottom: 12,
  },
  currentAmount: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2196F3',
    marginBottom: 2,
  },
  targetAmount: {
    fontSize: 12,
    color: '#999',
  },
  progressBarContainer: {
    height: 8,
    backgroundColor: '#f0f0f0',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
  },
  progressText: {
    fontSize: 12,
    color: '#666',
    marginBottom: 12,
  },
  completedText: {
    color: '#4CAF50',
    fontWeight: 'bold',
  },
  progressButtonRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  incrementButton: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    paddingVertical: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#2196F3',
  },
  incrementButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#2196F3',
  },
  customContributionRow: {
    flexDirection: 'row',
    gap: 8,
  },
  customContributionInput: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderWidth: 1,
    borderColor: '#ddd',
    fontSize: 13,
  },
  customContributionButton: {
    backgroundColor: '#0EA5E9',
    borderRadius: 8,
    paddingHorizontal: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  customContributionButtonText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '700',
  },
  emptyState: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyStateIcon: {
    fontSize: 64,
    marginBottom: 12,
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    paddingHorizontal: 20,
  },
});
