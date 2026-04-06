import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useRef, useState } from 'react';
import {
    Alert,
    Animated,
    Easing,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { StorageService } from '../services/StorageService';
import { setGoals } from '../store/goalsSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { setTransactions } from '../store/transactionsSlice';
import { selectThemeMode, setThemeMode } from '../store/uiSlice';
import { getThemeColors } from '../theme/colors';

export function SettingsScreen() {
  const dispatch = useAppDispatch();
  const [currency] = useState('USD');
  const themeMode = useAppSelector(selectThemeMode);
  const colors = getThemeColors(themeMode);
  const darkMode = themeMode === 'dark';
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const riseAnim = useRef(new Animated.Value(20)).current;

  useFocusEffect(useCallback(() => {
    fadeAnim.setValue(0);
    riseAnim.setValue(20);

    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(riseAnim, {
        toValue: 0,
        duration: 400,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, riseAnim]));

  const handleToggleTheme = async (enabled: boolean) => {
    const nextMode = enabled ? 'dark' : 'light';
    try {
      await StorageService.saveThemeMode(nextMode);
      dispatch(setThemeMode(nextMode));
    } catch {
      Alert.alert('Error', 'Failed to update theme mode');
    }
  };

  const handleClearAllData = () => {
    Alert.alert(
      'Clear All Data',
      'Are you sure you want to delete all transactions and goals? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          onPress: async () => {
            try {
              await StorageService.clearAllData();
              dispatch(setTransactions([]));
              dispatch(setGoals([]));
              Alert.alert('Success', 'All data has been cleared');
            } catch {
              Alert.alert('Error', 'Failed to clear data');
            }
          },
          style: 'destructive',
        },
      ]
    );
  };

  const handleLoadSampleData = async () => {
    Alert.alert('Load Sample Data', 'This will replace your current data with sample data.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Load',
        onPress: async () => {
          try {
            await StorageService.clearAllData();
            await StorageService.initialize();
            const transactions = await StorageService.getTransactions();
            const goals = await StorageService.getGoals();
            dispatch(setTransactions(transactions));
            dispatch(setGoals(goals));
            Alert.alert('Success', 'Sample data loaded');
          } catch {
            Alert.alert('Error', 'Failed to load sample data');
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: riseAnim }] }}>
          <View style={[styles.sectionCard, { backgroundColor: colors.surface, borderColor: colors.border }]}> 
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Preferences</Text>

            <View style={styles.settingRow}>
              <View style={[styles.iconBadge, { backgroundColor: colors.surfaceAlt }]}> 
                <MaterialCommunityIcons name="currency-usd" size={18} color={colors.primary} />
              </View>
              <View style={styles.settingMain}>
                <Text style={[styles.settingLabel, { color: colors.text }]}>Currency</Text>
                <Text style={[styles.settingDescription, { color: colors.textMuted }]}>Default currency format</Text>
              </View>
              <View style={[styles.valuePill, { backgroundColor: colors.chip }]}> 
                <Text style={[styles.valuePillText, { color: colors.chipText }]}>{currency}</Text>
              </View>
            </View>

            <View style={[styles.rowDivider, { backgroundColor: colors.border }]} />

            <View style={styles.settingRow}>
              <View style={[styles.iconBadge, { backgroundColor: colors.surfaceAlt }]}> 
                <MaterialCommunityIcons
                  name={darkMode ? 'weather-night' : 'weather-sunny'}
                  size={18}
                  color={colors.primary}
                />
              </View>
              <View style={styles.settingMain}>
                <Text style={[styles.settingLabel, { color: colors.text }]}>Theme</Text>
                <Text style={[styles.settingDescription, { color: colors.textMuted }]}>
                  {darkMode ? 'Dark mode is active' : 'Light mode is active'}
                </Text>
              </View>
              <Switch value={darkMode} onValueChange={handleToggleTheme} />
            </View>
          </View>

          <View style={[styles.sectionCard, { backgroundColor: colors.surface, borderColor: colors.border }]}> 
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Data Management</Text>

            <TouchableOpacity
              style={[styles.actionRow, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}
              onPress={handleLoadSampleData}
              activeOpacity={0.86}
            >
              <View style={[styles.actionIcon, { backgroundColor: '#DBEAFE' }]}> 
                <MaterialCommunityIcons name="database-import-outline" size={18} color="#1D4ED8" />
              </View>
              <View style={styles.actionBody}>
                <Text style={[styles.actionTitle, { color: colors.text }]}>Load Sample Data</Text>
                <Text style={[styles.actionHint, { color: colors.textMuted }]}>Replace current entries with demo data</Text>
              </View>
              <MaterialCommunityIcons name="chevron-right" size={20} color={colors.textMuted} />
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionRow, styles.dangerRow]}
              onPress={handleClearAllData}
              activeOpacity={0.86}
            >
              <View style={[styles.actionIcon, { backgroundColor: '#FEE2E2' }]}> 
                <MaterialCommunityIcons name="trash-can-outline" size={18} color="#B91C1C" />
              </View>
              <View style={styles.actionBody}>
                <Text style={styles.dangerTitle}>Clear All Data</Text>
                <Text style={styles.dangerHint}>Remove all transactions and goals</Text>
              </View>
              <MaterialCommunityIcons name="chevron-right" size={20} color="#B91C1C" />
            </TouchableOpacity>
          </View>

          <View style={[styles.sectionCard, { backgroundColor: colors.surface, borderColor: colors.border }]}> 
            <Text style={[styles.sectionTitle, { color: colors.text }]}>About</Text>
            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, { color: colors.textMuted }]}>App</Text>
              <Text style={[styles.infoValue, { color: colors.text }]}>Finance Companion</Text>
            </View>
            <View style={[styles.rowDivider, { backgroundColor: colors.border }]} />
            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, { color: colors.textMuted }]}>Version</Text>
              <Text style={[styles.infoValue, { color: colors.text }]}>1.0.0</Text>
            </View>
            <View style={[styles.rowDivider, { backgroundColor: colors.border }]} />
            <Text style={[styles.aboutDescription, { color: colors.textMuted }]}>A personal finance companion that helps you track spending, monitor habits, and stay focused on savings goals.</Text>
          </View>

          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Quick Tips</Text>
            <View style={[styles.tipCard, { backgroundColor: colors.surface, borderColor: colors.border }]}> 
              <MaterialCommunityIcons name="calendar-check-outline" size={18} color={colors.primary} />
              <Text style={[styles.tipText, { color: colors.textMuted }]}>Log entries daily for clearer weekly insights.</Text>
            </View>
            <View style={[styles.tipCard, { backgroundColor: colors.surface, borderColor: colors.border }]}> 
              <MaterialCommunityIcons name="chart-line" size={18} color={colors.primary} />
              <Text style={[styles.tipText, { color: colors.textMuted }]}>Review the Insights tab weekly and adjust spending categories.</Text>
            </View>
            <View style={[styles.tipCard, { backgroundColor: colors.surface, borderColor: colors.border }]}> 
              <MaterialCommunityIcons name="target" size={18} color={colors.primary} />
              <Text style={[styles.tipText, { color: colors.textMuted }]}>Set realistic monthly goals and update progress regularly.</Text>
            </View>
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
  heroCard: {
    borderRadius: 18,
    padding: 18,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.18,
    shadowRadius: 4,
    elevation: 4,
  },
  heroTitle: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: '800',
  },
  heroSubtitle: {
    color: '#dbeafe',
    fontSize: 13,
    marginTop: 4,
    lineHeight: 18,
  },
  heroBadge: {
    marginTop: 12,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.14)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  heroBadgeText: {
    color: '#dbeafe',
    fontSize: 12,
    fontWeight: '600',
  },
  section: {
    marginBottom: 24,
  },
  sectionCard: {
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
    color: '#333',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  settingMain: {
    flex: 1,
  },
  settingLabel: {
    fontSize: 15,
    fontWeight: '600',
  },
  settingDescription: {
    fontSize: 12,
    marginTop: 2,
  },
  valuePill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  valuePillText: {
    fontSize: 12,
    fontWeight: '700',
  },
  rowDivider: {
    height: 1,
    marginVertical: 12,
  },
  actionRow: {
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    marginBottom: 10,
  },
  actionIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  actionBody: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  actionHint: {
    marginTop: 2,
    fontSize: 12,
  },
  dangerRow: {
    backgroundColor: '#FFEBEE',
    borderColor: '#FECACA',
  },
  dangerTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#991B1B',
  },
  dangerHint: {
    marginTop: 2,
    fontSize: 12,
    color: '#B91C1C',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '700',
  },
  aboutDescription: {
    fontSize: 13,
    marginTop: 2,
    lineHeight: 18,
  },
  tipCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
  },
  tipText: {
    fontSize: 12.5,
    flex: 1,
    lineHeight: 18,
  },
});
