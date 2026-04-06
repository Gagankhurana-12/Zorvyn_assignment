import { configureStore } from '@reduxjs/toolkit';
import transactionsReducer from './transactionsSlice';
import goalsReducer from './goalsSlice';
import uiReducer from './uiSlice';

export const store = configureStore({
  reducer: {
    transactions: transactionsReducer,
    goals: goalsReducer,
    ui: uiReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
