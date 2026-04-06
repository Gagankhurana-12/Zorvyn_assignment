// Transaction Types
export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  amount: number;
  type: TransactionType;
  category: string;
  date: string; // ISO date string
  notes?: string;
  color?: string;
}

// Category Types
export interface Category {
  name: string;
  icon?: string;
  color?: string;
}

// Goal Types
export interface Goal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string; // ISO date string
  color?: string;
  type: 'savings' | 'budget_limit' | 'spending_challenge';
}

// Filter Types
export interface TransactionFilters {
  startDate?: string;
  endDate?: string;
  category?: string;
  type?: TransactionType;
  searchText?: string;
}

// App State Types
export interface AppState {
  theme: 'light' | 'dark';
  currency: string;
  defaultCategories: Category[];
}

// Redux State Slices
export interface TransactionsState {
  items: Transaction[];
  loading: boolean;
  error: string | null;
}

export interface GoalsState {
  items: Goal[];
  loading: boolean;
  error: string | null;
}

export interface AppUIState {
  bottomTabIndex: number;
  loadingOverlay: boolean;
  themeMode: 'light' | 'dark';
}
