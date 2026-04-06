import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import React, { useEffect } from 'react';
import {
    ActivityIndicator,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Provider } from 'react-redux';
import { RootNavigator } from './src/navigation/RootNavigator';
import { StorageService } from './src/services/StorageService';
import { setGoals } from './src/store/goalsSlice';
import { useAppDispatch, useAppSelector } from './src/store/hooks';
import { store } from './src/store/store';
import { setTransactions } from './src/store/transactionsSlice';
import { selectThemeMode, setThemeMode } from './src/store/uiSlice';
import { getThemeColors } from './src/theme/colors';

function AppContent() {
  const dispatch = useAppDispatch();
  const themeMode = useAppSelector(selectThemeMode);
  const [initializing, setInitializing] = React.useState(true);
  const [initError, setInitError] = React.useState<string | null>(null);

  const colors = getThemeColors(themeMode);
  const navigationTheme = themeMode === 'dark'
    ? {
        ...DarkTheme,
        colors: {
          ...DarkTheme.colors,
          background: colors.background,
          card: colors.surface,
          text: colors.text,
          border: colors.border,
          primary: colors.primary,
        },
      }
    : {
        ...DefaultTheme,
        colors: {
          ...DefaultTheme.colors,
          background: colors.background,
          card: colors.surface,
          text: colors.text,
          border: colors.border,
          primary: colors.primary,
        },
      };

  const initializeApp = async () => {
    setInitializing(true);
    setInitError(null);

    try {
      // Initialize storage with sample data if needed
      await StorageService.initialize();

      // Load transactions and goals from storage
      const transactions = await StorageService.getTransactions();
      const goals = await StorageService.getGoals();
      const savedThemeMode = await StorageService.getThemeMode();

      // Populate Redux store
      dispatch(setTransactions(transactions));
      dispatch(setGoals(goals));
      dispatch(setThemeMode(savedThemeMode));
    } catch (error) {
      console.error('Error initializing app:', error);
      setInitError('Could not load app data. Please try again.');
    } finally {
      setInitializing(false);
    }
  };

  useEffect(() => {
    initializeApp();
  }, [dispatch]);

  if (initializing) {
    return (
      <View style={[styles.feedbackContainer, { backgroundColor: colors.background }]}> 
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.feedbackTitle, { color: colors.text }]}>Loading Finance Companion</Text>
        <Text style={[styles.feedbackText, { color: colors.textMuted }]}>Preparing your transactions and goals.</Text>
      </View>
    );
  }

  if (initError) {
    return (
      <View style={[styles.feedbackContainer, { backgroundColor: colors.background }]}> 
        <Text style={[styles.feedbackTitle, { color: colors.text }]}>Something went wrong</Text>
        <Text style={[styles.feedbackText, { color: colors.textMuted }]}>{initError}</Text>
        <TouchableOpacity
          style={[styles.retryButton, { backgroundColor: colors.primary }]}
          onPress={initializeApp}
        >
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <NavigationContainer theme={navigationTheme}>
      <RootNavigator />
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={styles.container}>
      <Provider store={store}>
        <AppContent />
      </Provider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  feedbackContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  feedbackTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginTop: 16,
    textAlign: 'center',
  },
  feedbackText: {
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 16,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
  retryButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
  },
});
