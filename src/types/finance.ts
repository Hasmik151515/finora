export type TransactionType = 'income' | 'expense';

export type CurrencyCode = 'USD' | 'EUR' | 'AMD' | 'GBP' | 'RUB';

export type LanguageCode = 'en' | 'hy' | 'ru' | 'es' | 'de';

export interface Category {
  id: string;
  name: string;
  type: TransactionType;
  color: string;
  isDefault?: boolean;
}

export interface Transaction {
  id: string;
  title: string;
  amountCents: number;
  type: TransactionType;
  categoryId: string;
  date: string;
  paymentMethod: string;
  description?: string;
  createdAt: number;
}

export interface Budget {
  id: string;
  categoryId: string | 'OVERALL';
  month: string;
  limitCents: number;
}

export interface UserSettings {
  displayName: string;
  email: string;
  currency: CurrencyCode;
  language: LanguageCode;
  theme: 'light' | 'dark';
}