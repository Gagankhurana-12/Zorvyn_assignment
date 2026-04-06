import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { AppUIState } from '../types';

const initialState: AppUIState = {
  bottomTabIndex: 0,
  loadingOverlay: false,
  themeMode: 'light',
};

export const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setBottomTabIndex: (state, action: PayloadAction<number>) => {
      state.bottomTabIndex = action.payload;
    },
    setLoadingOverlay: (state, action: PayloadAction<boolean>) => {
      state.loadingOverlay = action.payload;
    },
    setThemeMode: (state, action: PayloadAction<'light' | 'dark'>) => {
      state.themeMode = action.payload;
    },
  },
});

export const { setBottomTabIndex, setLoadingOverlay, setThemeMode } = uiSlice.actions;

// Selectors
export const selectBottomTabIndex = (state: { ui: AppUIState }) => state.ui.bottomTabIndex;
export const selectLoadingOverlay = (state: { ui: AppUIState }) => state.ui.loadingOverlay;
export const selectThemeMode = (state: { ui: AppUIState }) => state.ui.themeMode;

export default uiSlice.reducer;
