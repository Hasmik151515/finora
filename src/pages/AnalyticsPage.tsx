import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
} from 'recharts';
import { format, subMonths } from 'date-fns';
import { useFinance } from '../context/FinanceContext';
import { formatMoney, fromMinorUnits } from '../utils/formatters';

export const AnalyticsPage: React.FC = () => {
  const { transactions, categories, settings } = useFinance();

  const trendData = useMemo(() => {
    const months = Array.from({ length: 12 }, (_, i) => format(subMonths(new Date(), 11 - i), 'yyyy-MM'));
    return months.map((m) => {
      const mTx = transactions.filter((t) => t.date.startsWith(m));
      const inc = mTx.filter((t) => t.type === 'income').reduce((s, t) => s + t.amountCents, 0);
      const exp = mTx.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amountCents, 0);
      return {
        month: m,
        Income: fromMinorUnits(inc),
        Expenses: fromMinorUnits(exp),
        Savings: fromMinorUnits(inc - exp),
      };
    });
  }, [transactions]);

  const topCategories = useMemo(() => {
    const map = new Map<string, number>();
    transactions
      .filter((t) => t.type === 'expense')
      .forEach((t) => map.set(t.categoryId, (map.get(t.categoryId) || 0) + t.amountCents));

    return Array.from(map.entries())
      .map(([id, cents]) => ({
        name: categories.find((c) => c.id === id)?.name || 'Other',
        cents,
        amount: fromMinorUnits(cents),
      }))
      .sort((a, b) => b.cents - a.cents);
  }, [transactions, categories]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Analytics & Financial Reports</h1>

      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        <h3 className="font-semibold mb-4">12-Month Net Savings Trend</h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trendData}>
              <XAxis dataKey="month" stroke="#64748b" fontSize={12} />
              <YAxis stroke="#64748b" fontSize={12} />
              <Tooltip />
              <Area type="monotone" dataKey="Savings" stroke="#6366f1" fill="#6366f1" fillOpacity={0.2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <h3 className="font-semibold mb-4">Highest Spending Categories</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topCategories.slice(0, 6)} layout="vertical">
                <XAxis type="number" stroke="#64748b" fontSize={12} />
                <YAxis type="category" dataKey="name" width={110} stroke="#64748b" fontSize={12} />
                <Tooltip />
                <Bar dataKey="amount" fill="#f43f5e" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <h3 className="font-semibold mb-4">Monthly Statement Summary</h3>
          <div className="space-y-2.5 max-h-72 overflow-y-auto text-sm">
            {[...trendData].reverse().map((row) => (
              <div
                key={row.month}
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60"
              >
                <span className="font-medium">{row.month}</span>
                <div className="flex gap-4 text-xs">
                  <span className="text-emerald-500">+{formatMoney(row.Income * 100, settings.currency)}</span>
                  <span className="text-rose-500">-{formatMoney(row.Expenses * 100, settings.currency)}</span>
                  <span className="font-semibold">Net: {formatMoney(row.Savings * 100, settings.currency)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};