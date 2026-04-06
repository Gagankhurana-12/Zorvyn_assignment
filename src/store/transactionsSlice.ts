import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Transaction, TransactionsState } from '../types';

const initialState: TransactionsState = {
  items: [],
  loading: false,
  error: null,
};

export const transactionsSlice = createSlice({
  name: 'transactions',
  initialState,
  reducers: {
    setTransactions: (state, action: PayloadAction<Transaction[]>) => {
      state.items = action.payload;
      state.error = null;
    },
    addTransaction: (state, action: PayloadAction<Transaction>) => {
      state.items.push(action.payload);
      state.error = null;
    },
    updateTransaction: (state, action: PayloadAction<Transaction>) => {
      const index = state.items.findIndex((t) => t.id === action.payload.id);
      if (index !== -1) {
        state.items[index] = action.payload;
      }
      state.error = null;
    },
    deleteTransaction: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((t) => t.id !== action.payload);
      state.error = null;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
  },
});

export const {
  setTransactions,
  addTransaction,
  updateTransaction,
  deleteTransaction,
  setLoading,
  setError,
} = transactionsSlice.actions;

// Selectors
export const selectAllTransactions = (state: { transactions: TransactionsState }) => state.transactions.items;
export const selectTransactionsLoading = (state: { transactions: TransactionsState }) => state.transactions.loading;
export const selectTransactionsError = (state: { transactions: TransactionsState }) => state.transactions.error;

export const selectTransactionById = (state: { transactions: TransactionsState }, id: string) =>
  state.transactions.items.find((t) => t.id === id);

export const selectTransactionsByDateRange = (
  state: { transactions: TransactionsState },
  startDate: string,
  endDate: string
) => state.transactions.items.filter((t) => t.date >= startDate && t.date <= endDate);

export const selectTransactionsByCategory = (state: { transactions: TransactionsState }, category: string) =>
  state.transactions.items.filter((t) => t.category === category);

export const selectTransactionsByType = (state: { transactions: TransactionsState }, type: 'income' | 'expense') =>
  state.transactions.items.filter((t) => t.type === type);

export default transactionsSlice.reducer;
