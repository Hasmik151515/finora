import type { Category, CurrencyCode } from '../types/finance';

export const CURRENCY_CONFIG: Record<CurrencyCode, { symbol: string; locale: string; decimals: number }> = {
  USD: { symbol: '$', locale: 'en-US', decimals: 2 },
  EUR: { symbol: '€', locale: 'de-DE', decimals: 2 },
  AMD: { symbol: '֏', locale: 'hy-AM', decimals: 0 },
  GBP: { symbol: '£', locale: 'en-GB', decimals: 2 },
  RUB: { symbol: '₽', locale: 'ru-RU', decimals: 2 },
};

export const PAYMENT_METHODS = [
  'Debit Card',
  'Credit Card',
  'Bank Transfer',
  'Cash',
  'Apple Pay / Google Pay',
];

export const DEFAULT_CATEGORIES: Category[] = [
  // Income
  { id: 'inc-salary', name: 'Salary', type: 'income', color: '#10b981', isDefault: true },
  { id: 'inc-freelance', name: 'Freelance', type: 'income', color: '#06b6d4', isDefault: true },
  { id: 'inc-business', name: 'Business', type: 'income', color: '#3b82f6', isDefault: true },
  { id: 'inc-investments', name: 'Investments', type: 'income', color: '#8b5cf6', isDefault: true },
  { id: 'inc-gifts', name: 'Gifts', type: 'income', color: '#ec4899', isDefault: true },
  { id: 'inc-other', name: 'Other', type: 'income', color: '#64748b', isDefault: true },
  // Expense
  { id: 'exp-food', name: 'Food', type: 'expense', color: '#f97316', isDefault: true },
  { id: 'exp-transport', name: 'Transportation', type: 'expense', color: '#eab308', isDefault: true },
  { id: 'exp-shopping', name: 'Shopping', type: 'expense', color: '#ec4899', isDefault: true },
  { id: 'exp-housing', name: 'Housing', type: 'expense', color: '#6366f1', isDefault: true },
  { id: 'exp-entertainment', name: 'Entertainment', type: 'expense', color: '#a855f7', isDefault: true },
  { id: 'exp-health', name: 'Health', type: 'expense', color: '#ef4444', isDefault: true },
  { id: 'exp-education', name: 'Education', type: 'expense', color: '#14b8a6', isDefault: true },
  { id: 'exp-bills', name: 'Bills', type: 'expense', color: '#f43f5e', isDefault: true },
  { id: 'exp-travel', name: 'Travel', type: 'expense', color: '#0ea5e9', isDefault: true },
  { id: 'exp-other', name: 'Other', type: 'expense', color: '#64748b', isDefault: true },
];