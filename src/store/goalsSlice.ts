import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Goal, GoalsState } from '../types';

const initialState: GoalsState = {
  items: [],
  loading: false,
  error: null,
};

export const goalsSlice = createSlice({
  name: 'goals',
  initialState,
  reducers: {
    setGoals: (state, action: PayloadAction<Goal[]>) => {
      state.items = action.payload;
      state.error = null;
    },
    addGoal: (state, action: PayloadAction<Goal>) => {
      state.items.push(action.payload);
      state.error = null;
    },
    updateGoal: (state, action: PayloadAction<Goal>) => {
      const index = state.items.findIndex((g) => g.id === action.payload.id);
      if (index !== -1) {
        state.items[index] = action.payload;
      }
      state.error = null;
    },
    deleteGoal: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((g) => g.id !== action.payload);
      state.error = null;
    },
    updateGoalProgress: (
      state,
      action: PayloadAction<{ goalId: string; newAmount: number }>
    ) => {
      const goal = state.items.find((g) => g.id === action.payload.goalId);
      if (goal) {
        goal.currentAmount = action.payload.newAmount;
      }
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
  setGoals,
  addGoal,
  updateGoal,
  deleteGoal,
  updateGoalProgress,
  setLoading,
  setError,
} = goalsSlice.actions;

// Selectors
export const selectAllGoals = (state: { goals: GoalsState }) => state.goals.items;
export const selectGoalsLoading = (state: { goals: GoalsState }) => state.goals.loading;
export const selectGoalsError = (state: { goals: GoalsState }) => state.goals.error;

export const selectGoalById = (state: { goals: GoalsState }, id: string) =>
  state.goals.items.find((g) => g.id === id);

export const selectSavingsGoals = (state: { goals: GoalsState }) =>
  state.goals.items.filter((g) => g.type === 'savings');

export default goalsSlice.reducer;
