import { CURRENCY_CONFIG } from '../constants/defaults';
import type { CurrencyCode, Transaction, Category } from '../types/finance';

export function toMinorUnits(amount: number): number {
  return Math.round(amount * 100);
}

export function fromMinorUnits(cents: number): number {
  return cents / 100;
}

export function formatMoney(cents: number, currency: CurrencyCode = 'USD'): string {
  const cfg = CURRENCY_CONFIG[currency];
  const value = fromMinorUnits(cents);
  return new Intl.NumberFormat(cfg.locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: cfg.decimals,
    maximumFractionDigits: cfg.decimals,
  }).format(value);
}

export function exportTransactionsToCSV(
  transactions: Transaction[],
  categories: Category[],
  currency: CurrencyCode
) {
  const catMap = new Map(categories.map((c) => [c.id, c.name]));
  const headers = ['Date', 'Title', 'Type', 'Category', 'Amount', 'Currency', 'Payment Method', 'Description'];

  const rows = transactions.map((tx) => [
    tx.date,
    `"${tx.title.replace(/"/g, '""')}"`,
    tx.type.toUpperCase(),
    `"${(catMap.get(tx.categoryId) || 'Other').replace(/"/g, '""')}"`,
    fromMinorUnits(tx.amountCents).toFixed(2),
    currency,
    `"${tx.paymentMethod}"`,
    `"${(tx.description || '').replace(/"/g, '""')}"`,
  ]);

  const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `finora-transactions-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}