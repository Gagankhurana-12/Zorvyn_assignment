import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StorageService } from '../services/StorageService';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { selectThemeMode, setThemeMode } from '../store/uiSlice';

type HeaderProps = {
  navigation: any;
  route: any;
  options: any;
  back?: any;
};

export function AppHeader({ navigation, route, options, back }: HeaderProps) {
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const themeMode = useAppSelector(selectThemeMode);
  const headerGradientColors: readonly [string, string] =
    themeMode === 'dark' ? ['#60A5FA', '#2563EB'] : ['#2563EB', '#1D4ED8'];

  const foreground = themeMode === 'dark' ? '#0b1220' : '#ffffff';
  const title =
    typeof options.headerTitle === 'string'
      ? options.headerTitle
      : options.title || route.name;

  const handleToggleTheme = async () => {
    const nextMode = themeMode === 'dark' ? 'light' : 'dark';
    try {
      await StorageService.saveThemeMode(nextMode);
      dispatch(setThemeMode(nextMode));
    } catch {
      Alert.alert('Error', 'Failed to update theme mode');
    }
  };

  const rightAction =
    typeof options.headerRight === 'function'
      ? options.headerRight({
          tintColor: foreground,
          canGoBack: Boolean(back),
        })
      : null;

  return (
    <LinearGradient
      colors={headerGradientColors}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[
        styles.container,
        {
          paddingTop: insets.top + 8,
          borderBottomColor: themeMode === 'dark' ? '#1e3a8a' : '#1d4ed8',
        },
      ]}
    >
      <View style={styles.row}>
        <View style={styles.leftSlot}>
          {back ? (
            <TouchableOpacity onPress={navigation.goBack} style={styles.iconButton}>
              <MaterialCommunityIcons name="chevron-left" size={26} color={foreground} />
            </TouchableOpacity>
          ) : (
            <View style={styles.placeholder} />
          )}
        </View>

        <Text numberOfLines={1} style={[styles.title, { color: foreground }]}>
          {title}
        </Text>

        <View style={styles.rightSlot}>
          <TouchableOpacity onPress={handleToggleTheme} style={styles.themeButton}>
            <MaterialCommunityIcons
              name={themeMode === 'dark' ? 'weather-sunny' : 'weather-night'}
              size={18}
              color={foreground}
            />
          </TouchableOpacity>
          {rightAction}
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    borderBottomWidth: 1,
    paddingHorizontal: 12,
    paddingBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
  row: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
  },
  leftSlot: {
    width: 44,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  rightSlot: {
    minWidth: 76,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  placeholder: {
    width: 36,
    height: 36,
  },
  iconButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  themeButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.28)',
    marginRight: 4,
  },
  title: {
    flex: 1,
    fontSize: 19,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: 0.35,
    marginHorizontal: 8,
  },
});
