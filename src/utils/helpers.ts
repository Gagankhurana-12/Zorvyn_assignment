import { format, parseISO, startOfWeek, endOfWeek, startOfMonth, endOfMonth } from 'date-fns';
import { Transaction } from '../types';

// Formatting utilities
export const formatCurrency = (amount: number, currency: string = 'USD'): string => {
  const symbol = currency === 'USD' ? '$' : currency === 'EUR' ? '€' : currency === 'INR' ? '₹' : currency;
  return `${symbol}${Math.abs(amount).toFixed(2)}`;
};

export const formatDate = (dateString: string, formatStr: string = 'MMM dd, yyyy'): string => {
  try {
    return format(parseISO(dateString), formatStr);
  } catch {
    return dateString;
  }
};

export const formatShortDate = (dateString: string): string => {
  return format(parseISO(dateString), 'MMM dd');
};

// Calculation utilities
export const calculateTotalIncome = (transactions: Transaction[]): number => {
  return transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
};

export const calculateTotalExpenses = (transactions: Transaction[]): number => {
  return transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);
};

export const calculateBalance = (transactions: Transaction[]): number => {
  const income = calculateTotalIncome(transactions);
  const expenses = calculateTotalExpenses(transactions);
  return income - expenses;
};

export const calculateByCategory = (
  transactions: Transaction[],
  type: 'income' | 'expense' = 'expense'
): Record<string, number> => {
  const result: Record<string, number> = {};
  transactions
    .filter((t) => t.type === type)
    .forEach((transaction) => {
      result[transaction.category] = (result[transaction.category] || 0) + 
        (type === 'expense' ? Math.abs(transaction.amount) : transaction.amount);
    });
  return result;
};

export const getTopCategory = (transactions: Transaction[]): string | null => {
  const expenses = calculateByCategory(transactions, 'expense');
  if (Object.keys(expenses).length === 0) return null;
  return Object.entries(expenses).sort(([, a], [, b]) => b - a)[0][0];
};

export const getWeeklyData = (transactions: Transaction[]): Record<string, number> => {
  const today = new Date();
  const weekStart = startOfWeek(today);
  const weekEnd = endOfWeek(today);

  const result: Record<string, number> = {};
  
  transactions.forEach((transaction) => {
    const txDate = parseISO(transaction.date);
    if (txDate >= weekStart && txDate <= weekEnd && transaction.type === 'expense') {
      const dayName = format(txDate, 'EEE');
      result[dayName] = (result[dayName] || 0) + Math.abs(transaction.amount);
    }
  });

  return result;
};

export const getThisWeekVsLastWeek = (transactions: Transaction[]): { thisWeek: number; lastWeek: number } => {
  const today = new Date();
  const thisWeekStart = startOfWeek(today);
  const thisWeekEnd = endOfWeek(today);

  const lastWeekStart = startOfWeek(new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000));
  const lastWeekEnd = endOfWeek(new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000));

  let thisWeek = 0;
  let lastWeek = 0;

  transactions.forEach((transaction) => {
    if (transaction.type !== 'expense') return;
    const txDate = parseISO(transaction.date);
    const amount = Math.abs(transaction.amount);

    if (txDate >= thisWeekStart && txDate <= thisWeekEnd) {
      thisWeek += amount;
    } else if (txDate >= lastWeekStart && txDate <= lastWeekEnd) {
      lastWeek += amount;
    }
  });

  return { thisWeek, lastWeek };
};

export const getMonthlyData = (transactions: Transaction[]): Record<string, number> => {
  const result: Record<string, number> = {};

  transactions.forEach((transaction) => {
    if (transaction.type !== 'expense') return;
    const dateKey = format(parseISO(transaction.date), 'yyyy-MM');
    result[dateKey] = (result[dateKey] || 0) + Math.abs(transaction.amount);
  });

  return result;
};

// Date utilities
export const isToday = (dateString: string): boolean => {
  const today = format(new Date(), 'yyyy-MM-dd');
  return dateString === today;
};

export const getDaysSinceDate = (dateString: string): number => {
  const date = parseISO(dateString);
  const today = new Date();
  const diffTime = today.getTime() - date.getTime();
  return Math.floor(diffTime / (1000 * 60 * 60 * 24));
};

export const getCurrentDateISO = (): string => {
  return format(new Date(), 'yyyy-MM-dd');
};

export const getMonthRange = (date: Date = new Date()): { start: string; end: string } => {
  const start = format(startOfMonth(date), 'yyyy-MM-dd');
  const end = format(endOfMonth(date), 'yyyy-MM-dd');
  return { start, end };
};
