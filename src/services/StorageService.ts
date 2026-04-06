import AsyncStorage from '@react-native-async-storage/async-storage';
import { v4 as uuidv4 } from 'uuid';
import { Goal, Transaction } from '../types';

const TRANSACTIONS_KEY = 'finance_transactions';
const GOALS_KEY = 'finance_goals';
const THEME_KEY = 'finance_theme_mode';

// Sample data for initialization
const SAMPLE_TRANSACTIONS: Transaction[] = [
  {
    id: uuidv4(),
    amount: 5000,
    type: 'income',
    category: 'Salary',
    date: new Date(new Date().setDate(new Date().getDate() - 5)).toISOString().split('T')[0],
    notes: 'Monthly salary',
    color: '#4CAF50',
  },
  {
    id: uuidv4(),
    amount: -150,
    type: 'expense',
    category: 'Groceries',
    date: new Date(new Date().setDate(new Date().getDate() - 3)).toISOString().split('T')[0],
    notes: 'Weekly groceries',
    color: '#FF9800',
  },
  {
    id: uuidv4(),
    amount: -50,
    type: 'expense',
    category: 'Entertainment',
    date: new Date(new Date().setDate(new Date().getDate() - 2)).toISOString().split('T')[0],
    notes: 'Movie tickets',
    color: '#E91E63',
  },
];

const SAMPLE_GOALS: Goal[] = [
  {
    id: uuidv4(),
    name: 'Monthly Savings Goal',
    targetAmount: 1000,
    currentAmount: 350,
    deadline: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0)
      .toISOString()
      .split('T')[0],
    color: '#2196F3',
    type: 'savings',
  },
];

export class StorageService {
  /**
   * Initialize storage with sample data if empty
   */
  static async initialize(): Promise<void> {
    try {
      const existingTransactions = await AsyncStorage.getItem(TRANSACTIONS_KEY);
      if (!existingTransactions) {
        await this.saveTransactions(SAMPLE_TRANSACTIONS);
      }

      const existingGoals = await AsyncStorage.getItem(GOALS_KEY);
      if (!existingGoals) {
        await this.saveGoals(SAMPLE_GOALS);
      }
    } catch (error) {
      console.warn('Error initializing storage:', error);
    }
  }

  // ===== TRANSACTION OPERATIONS =====

  /**
   * Get all transactions
   */
  static async getTransactions(): Promise<Transaction[]> {
    try {
      const data = await AsyncStorage.getItem(TRANSACTIONS_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error fetching transactions:', error);
      return [];
    }
  }

  /**
   * Save all transactions
   */
  static async saveTransactions(transactions: Transaction[]): Promise<void> {
    try {
      await AsyncStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(transactions));
    } catch (error) {
      console.error('Error saving transactions:', error);
      throw error;
    }
  }

  /**
   * Add a new transaction
   */
  static async addTransaction(transaction: Omit<Transaction, 'id'>): Promise<Transaction> {
    try {
      const transactions = await this.getTransactions();
      const newTransaction: Transaction = {
        ...transaction,
        id: uuidv4(),
      };
      transactions.push(newTransaction);
      await this.saveTransactions(transactions);
      return newTransaction;
    } catch (error) {
      console.error('Error adding transaction:', error);
      throw error;
    }
  }

  /**
   * Update an existing transaction
   */
  static async updateTransaction(id: string, updates: Partial<Transaction>): Promise<Transaction> {
    try {
      const transactions = await this.getTransactions();
      const index = transactions.findIndex((t) => t.id === id);
      if (index === -1) throw new Error('Transaction not found');

      transactions[index] = { ...transactions[index], ...updates, id };
      await this.saveTransactions(transactions);
      return transactions[index];
    } catch (error) {
      console.error('Error updating transaction:', error);
      throw error;
    }
  }

  /**
   * Delete a transaction
   */
  static async deleteTransaction(id: string): Promise<void> {
    try {
      const transactions = await this.getTransactions();
      const filtered = transactions.filter((t) => t.id !== id);
      await this.saveTransactions(filtered);
    } catch (error) {
      console.error('Error deleting transaction:', error);
      throw error;
    }
  }

  // ===== GOAL OPERATIONS =====

  /**
   * Get all goals
   */
  static async getGoals(): Promise<Goal[]> {
    try {
      const data = await AsyncStorage.getItem(GOALS_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error fetching goals:', error);
      return [];
    }
  }

  /**
   * Save all goals
   */
  static async saveGoals(goals: Goal[]): Promise<void> {
    try {
      await AsyncStorage.setItem(GOALS_KEY, JSON.stringify(goals));
    } catch (error) {
      console.error('Error saving goals:', error);
      throw error;
    }
  }

  /**
   * Add a new goal
   */
  static async addGoal(goal: Omit<Goal, 'id'>): Promise<Goal> {
    try {
      const goals = await this.getGoals();
      const newGoal: Goal = {
        ...goal,
        id: uuidv4(),
      };
      goals.push(newGoal);
      await this.saveGoals(goals);
      return newGoal;
    } catch (error) {
      console.error('Error adding goal:', error);
      throw error;
    }
  }

  /**
   * Update an existing goal
   */
  static async updateGoal(id: string, updates: Partial<Goal>): Promise<Goal> {
    try {
      const goals = await this.getGoals();
      const index = goals.findIndex((g) => g.id === id);
      if (index === -1) throw new Error('Goal not found');

      goals[index] = { ...goals[index], ...updates, id };
      await this.saveGoals(goals);
      return goals[index];
    } catch (error) {
      console.error('Error updating goal:', error);
      throw error;
    }
  }

  /**
   * Delete a goal
   */
  static async deleteGoal(id: string): Promise<void> {
    try {
      const goals = await this.getGoals();
      const filtered = goals.filter((g) => g.id !== id);
      await this.saveGoals(filtered);
    } catch (error) {
      console.error('Error deleting goal:', error);
      throw error;
    }
  }

  /**
   * Clear all data (for testing)
   */
  static async clearAllData(): Promise<void> {
    try {
      await AsyncStorage.removeItem(TRANSACTIONS_KEY);
      await AsyncStorage.removeItem(GOALS_KEY);
    } catch (error) {
      console.error('Error clearing data:', error);
      throw error;
    }
  }

  static async getThemeMode(): Promise<'light' | 'dark'> {
    try {
      const data = await AsyncStorage.getItem(THEME_KEY);
      if (data === 'dark') {
        return 'dark';
      }
      return 'light';
    } catch (error) {
      console.error('Error getting theme mode:', error);
      return 'light';
    }
  }

  static async saveThemeMode(mode: 'light' | 'dark'): Promise<void> {
    try {
      await AsyncStorage.setItem(THEME_KEY, mode);
    } catch (error) {
      console.error('Error saving theme mode:', error);
      throw error;
    }
  }
}
