# Finance Companion - Personal Finance Mobile App

A lightweight, mobile-first personal finance companion app that helps users track transactions, understand spending patterns, set financial goals, and gain insights into their daily money habits.

## Overview

Finance Companion is a React Native + Expo mobile application designed for iOS and Android. It focuses on simplicity, clarity, and thoughtful design to make financial tracking accessible and engaging for everyday users.

**Key Features:**
- 📊 Polished dashboard with balance, savings health, and recent activity
- 💳 Full transaction management (add, edit, delete, search, type/category/period filters)
- 🎯 Monthly savings goals with progress tracking and custom contribution logging
- 🔥 No-Spend challenge card with streak and monthly completion tracking
- 📈 Detailed insights with category breakdowns and weekly comparisons
- ⚙️ Settings page for data management
- 🔄 Pull-to-refresh functionality across all screens
- 💾 Local data persistence with AsyncStorage

## Tech Stack

- **Framework:** React Native with Expo
- **Language:** TypeScript
- **State Management:** Redux Toolkit
- **Navigation:** React Navigation (bottom tabs + stack)
- **Data Storage:** @react-native-async-storage/async-storage
- **Date Handling:** date-fns
- **Charts:** react-native-chart-kit
- **Utilities:** uuid for ID generation

## Quick Start

### Prerequisites
- Node.js v20.18.0 or higher
- npm v11.3.0 or higher
- Expo CLI: `npm install -g expo-cli`

### Installation

```bash
# Install dependencies
npm install --legacy-peer-deps

# Start development server
npm start
# or: expo start

# Run on iOS simulator (Mac only)
i

# Run on Android emulator
a

# Run on web (quick testing)
w
```

### Running on Physical Device
1. Download **Expo Go** from App Store or Google Play
2. Run `npm start`
3. Scan the QR code
4. Wait for the app to load

## Project Structure

```
src/
├── screens/                      # 6 main app screens
│   ├── HomeScreen.tsx           # Dashboard
│   ├── TransactionsScreen.tsx   # Transaction list
│   ├── AddTransactionScreen.tsx # Add/edit transactions
│   ├── GoalsScreen.tsx          # Savings goals
│   ├── InsightsScreen.tsx       # Analytics
│   └── SettingsScreen.tsx       # Configuration
├── store/                        # Redux configuration
│   ├── store.ts                 # Store setup
│   ├── transactionsSlice.ts     # Transactions state
│   ├── goalsSlice.ts            # Goals state
│   └── uiSlice.ts               # UI state
├── services/
│   └── StorageService.ts        # AsyncStorage abstraction
├── types/
│   └── index.ts                 # TypeScript types
├── utils/
│   └── helpers.ts               # Utilities & calculations
└── navigation/
    └── RootNavigator.tsx        # Navigation setup
```

## Features in Detail

### 1. Home Dashboard
- **Balance hero card** with quick add transaction action
- **Income and expenses** summary cards
- **Savings health** progress indicator
- **Recent transactions** preview with quick edit entry
- **Top spending category** with amount
- **Category breakdown** showing all spending categories
- **Pull-to-refresh** to recalculate metrics

### 2. Transaction Management
**Add Transaction:**
- Tap the floating `+` button on the Transactions screen
- Select type (Income/Expense)
- Enter amount and pick category
- Choose date and add optional notes
- Tap "Add Transaction"

**Manage Transactions:**
- Sorted by date (newest first)
- Filter by type (All/Income/Expense)
- Filter by category chips
- Filter by period (All Time, This Month, Last Month, Last 3 Months)
- Search by category, notes, or amount
- Tap any transaction to edit details
- Tap `✕` to delete with confirmation
- Color-coded: green = income, red = expense

### 3. Monthly Savings Goals
- Create goals with target amount
- Auto-set deadline to end of month
- Visual progress bar
- Quick-add buttons (+$50, +$100, +$250)
- Custom contribution amount logging
- Completion message when achieved
- Delete goals as needed

### 4. No-Spend Challenge
- Monthly no-spend days count
- Current streak tracking
- Completion percentage progress bar
- Integrated into Goals screen as a daily behavior motivator

### 5. Insights & Analytics
- **Top category** your highest spending area
- **Week comparison** this week vs. last week
- **Top 5 categories** with percentage breakdown
- **Transaction stats** income/expense counts
- **Trend messages** positive feedback improvements

### 6. Settings
- **Load sample data** for demo
- **Clear all data** with confirmation
- **About** app information
- **Tips & tricks** usage guidance

## Data Models

### Transaction
```typescript
{
  id: string;           // UUID
  amount: number;       // Negative for expenses
  type: 'income' | 'expense';
  category: string;
  date: string;         // YYYY-MM-DD
  notes?: string;
  color?: string;
}
```

### Goal
```typescript
{
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string;     // YYYY-MM-DD
  type: 'savings';
  color?: string;
}
```

## Redux Store

```
{
  transactions: {
    items: Transaction[];
    loading: boolean;
    error: string | null;
  },
  goals: {
    items: Goal[];
    loading: boolean;
    error: string | null;
  },
  ui: {
    bottomTabIndex: number;
    loadingOverlay: boolean;
    themeMode: 'light' | 'dark';
  }
}
```

**Key Selectors:**
- `selectAllTransactions` - All transactions
- `selectSavingsGoals` - All savings goals
- `selectTransactionsByType` - Filter by type
- `selectTransactionsByCategory` - Filter by category

## Utility Functions

### Calculations
- `calculateBalance()` - Total balance
- `calculateTotalIncome()` - Sum income
- `calculateTotalExpenses()` - Sum expenses
- `calculateByCategory()` - Category breakdown
- `getTopCategory()` - Highest spending
- `getThisWeekVsLastWeek()` - Weekly comparison

### Formatting
- `formatCurrency()` - Format as money
- `formatDate()` - Full date format
- `formatShortDate()` - Short format (MMM DD)

## Design Principles

1. **Clarity:** Information is clear, not cluttered
2. **Color Coding:** Income (green), Expenses (red), Primary (blue)
3. **Touch-Friendly:** All elements 48dp+
4. **Empty States:** Clear messaging when no data
5. **Responsive:** Works on 5" to 7" screens
6. **Consistent:** Predictable navigation and patterns

## Key Architecture Decisions

### Storage
- **AsyncStorage (JSON):** Simple, sufficient for companion app volume
- **Device-local only:** No cloud sync
- **Sample data on first run:** Better first-time experience
- **Single currency:** USD default (extensible)

### State Management
- **Redux Toolkit:** Simplified, good TypeScript support
- **Memoized selectors:** Prevent unnecessary recalculations
- **Service layer:** StorageService abstracts persistence

### Feature Scope
- **Predefined categories:** No custom categories (future enhancement)
- **Manual entries:** No recurring transactions
- **Goals + challenge:** Monthly savings goals and no-spend challenge are included
- **No data export:** Load/clear only (future enhancement)

## Assumptions Made

1. All transactions are in USD (no multi-currency initially)
2. Users access app on single device (no cloud sync)
3. Goals are monthly cycles (auto-reset end of month)
4. Categories are predefined by app
5. First-time users want to see demo data
6. Users prefer device-local storage over cloud

## Testing Checklist

- [ ] Add 3+ transactions, verify totals update
- [ ] Edit transaction, list and total should update
- [ ] Delete transaction with confirmation
- [ ] Search and filter transactions work
- [ ] Create goal and track progress
- [ ] View insights with multiple transactions
- [ ] Pull-to-refresh updates dashboard
- [ ] Navigate between all 5 tabs
- [ ] Portrait and landscape modes work
- [ ] Data persists after app restart
- [ ] Load sample data from settings
- [ ] Clear all data works

## Performance Considerations

1. **Selector memoization** - Redux selectors cached
2. **FlatList optimization** - Proper keys and virtualization
3. **AsyncStorage caching** - Data loaded once on startup
4. **Debounced search** - (Can be added for large datasets)

## Future Enhancements

1. **Data export** - CSV or JSON backup
2. **Recurring transactions** - Auto-add monthly
3. **Budget alerts** - Exceed category warnings
4. **Receipt scanning** - OCR auto-fill
5. **Data export** - CSV/PDF reports
6. **Multi-currency** - Global support
7. **Cloud sync** - Cross-device backup
8. **Advanced charts** - Victory Native library
9. **Biometric lock** - Security feature
10. **Notifications** - Reminders and alerts

## Troubleshooting

### App won't start
```bash
expo start --clear
rm -rf node_modules && npm install
```

### AsyncStorage errors
- Clear app data from settings
- Verify AsyncStorage package installed

### Navigation issues
- Check RootNavigator imported in App.tsx
- Verify screen names in navigation options

## File Structure Summary

| File | Purpose |
|------|---------|
| `App.tsx` | Root component, Redux provider, initialization |
| `src/screens/*` | 6 main screens with UI |
| `src/store/*` | Redux slices and store  |
| `src/services/StorageService.ts` | Data persistence layer |
| `src/utils/helpers.ts` | Calculations and formatting |
| `src/navigation/RootNavigator.tsx` | Tab and stack navigation |
| `src/types/index.ts` | TypeScript interfaces |

## Version
**v1.0.0** - Released April 2, 2026

## Status
✅ Ready for evaluation
