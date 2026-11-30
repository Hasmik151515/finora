import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { useFinance } from '../context/FinanceContext';
import { formatMoney, toMinorUnits } from '../utils/formatters';

export const BudgetsPage: React.FC = () => {
  const { budgets, categories, transactions, settings, saveBudget, deleteBudget } = useFinance();
  const [month, setMonth] = useState(format(new Date(), 'yyyy-MM'));
  const [categoryId, setCategoryId] = useState('OVERALL');
  const [limit, setLimit] = useState('');

  const expenseCategories = categories.filter((c) => c.type === 'expense');
  const monthBudgets = budgets.filter((b) => b.month === month);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseFloat(limit);
    if (!num || num <= 0) return;
    await saveBudget({ month, categoryId, limitCents: toMinorUnits(num) });
    setLimit('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Monthly Budgets</h1>
        <input
          type="month"
          value={month}
          onChange={(e) => setMonth(e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
        />
      </div>

      <form
        onSubmit={handleSave}
        className="grid grid-cols-1 md:grid-cols-3 gap-4 p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
      >
        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
        >
          <option value="OVERALL">Overall Monthly Budget</option>
          {expenseCategories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <input
          type="number"
          step="0.01"
          required
          value={limit}
          onChange={(e) => setLimit(e.target.value)}
          placeholder="Budget Limit Amount"
          className="px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm"
        />

        <button className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm">
          Set / Update Budget
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {monthBudgets.map((b) => {
          const spent = transactions
            .filter(
              (t) =>
                t.type === 'expense' &&
                t.date.startsWith(month) &&
                (b.categoryId === 'OVERALL' || t.categoryId === b.categoryId)
            )
            .reduce((s, t) => s + t.amountCents, 0);

          const pct = Math.round((spent / b.limitCents) * 100);
          const remaining = b.limitCents - spent;
          const label =
            b.categoryId === 'OVERALL'
              ? 'Overall Monthly Budget'
              : categories.find((c) => c.id === b.categoryId)?.name || 'Category';

          return (
            <div
              key={b.id}
              className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">{label}</h3>
                <button onClick={() => deleteBudget(b.id)} className="text-rose-500 hover:opacity-75">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <div className="flex justify-between text-xs text-slate-500">
                <span>Spent: {formatMoney(spent, settings.currency)}</span>
                <span>Limit: {formatMoney(b.limitCents, settings.currency)}</span>
              </div>
              <div className="h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className={`h-full ${
                    pct >= 100 ? 'bg-rose-500' : pct >= 80 ? 'bg-amber-500' : 'bg-emerald-500'
                  }`}
                  style={{ width: `${Math.min(100, pct)}%` }}
                />
              </div>
              <div className="flex justify-between text-xs font-medium">
                <span className={pct >= 100 ? 'text-rose-500' : pct >= 80 ? 'text-amber-500' : 'text-emerald-500'}>
                  {pct}% used
                </span>
                <span>
                  {remaining >= 0
                    ? `${formatMoney(remaining, settings.currency)} left`
                    : `${formatMoney(Math.abs(remaining), settings.currency)} over`}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};