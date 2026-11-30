import React, { useMemo, useState } from 'react';
import { Plus, TrendingUp, TrendingDown, Wallet, PiggyBank } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { format, subMonths, startOfMonth, startOfYear } from 'date-fns';
import { useFinance } from '../context/FinanceContext';
import { formatMoney, fromMinorUnits } from '../utils/formatters';
import { TransactionModal } from '../components/transactions/TransactionModal';

export const DashboardPage: React.FC = () => {
  const { transactions, categories, budgets, settings } = useFinance();
  const [range, setRange] = useState<'month' | '3m' | 'ytd' | 'all'>('month');
  const [modalOpen, setModalOpen] = useState(false);

  const filteredTx = useMemo(() => {
    const now = new Date();
    const cutoff =
      range === 'month'
        ? format(startOfMonth(now), 'yyyy-MM-dd')
        : range === '3m'
        ? format(subMonths(now, 3), 'yyyy-MM-dd')
        : range === 'ytd'
        ? format(startOfYear(now), 'yyyy-MM-dd')
        : '0000-00-00';
    return transactions.filter((t) => t.date >= cutoff);
  }, [transactions, range]);

  const stats = useMemo(() => {
    const income = filteredTx.filter((t) => t.type === 'income').reduce((s, t) => s + t.amountCents, 0);
    const expense = filteredTx.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amountCents, 0);
    return {
      income,
      expense,
      balance: income - expense,
      savingsRate: income > 0 ? Math.round(((income - expense) / income) * 100) : 0,
    };
  }, [filteredTx]);

  const monthlyChart = useMemo(() => {
    const months = Array.from({ length: 6 }, (_, i) => format(subMonths(new Date(), 5 - i), 'yyyy-MM'));
    return months.map((m) => {
      const mTx = transactions.filter((t) => t.date.startsWith(m));
      return {
        month: m,
        Income: fromMinorUnits(mTx.filter((t) => t.type === 'income').reduce((s, t) => s + t.amountCents, 0)),
        Expense: fromMinorUnits(mTx.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amountCents, 0)),
      };
    });
  }, [transactions]);

  const categoryPie = useMemo(() => {
    const map = new Map<string, number>();
    filteredTx
      .filter((t) => t.type === 'expense')
      .forEach((t) => map.set(t.categoryId, (map.get(t.categoryId) || 0) + t.amountCents));

    return Array.from(map.entries()).map(([catId, cents]) => {
      const cat = categories.find((c) => c.id === catId);
      return {
        name: cat?.name || 'Other',
        value: fromMinorUnits(cents),
        color: cat?.color || '#64748b',
      };
    });
  }, [filteredTx, categories]);

  const currentMonth = format(new Date(), 'yyyy-MM');
  const activeBudgets = budgets.filter((b) => b.month === currentMonth);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Financial Overview</h1>
          <p className="text-sm text-slate-500">Track your cash flow and budgets in real time</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-1">
            {(['month', '3m', 'ytd', 'all'] as const).map((r) => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase ${
                  range === r ? 'bg-indigo-600 text-white' : 'text-slate-500'
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          <button
            onClick={() => setModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold"
          >
            <Plus className="w-4 h-4" /> Add Transaction
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-2">
            <span>NET BALANCE</span>
            <Wallet className="w-4 h-4 text-indigo-500" />
          </div>
          <p className="text-2xl font-bold">{formatMoney(stats.balance, settings.currency)}</p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-2">
            <span>TOTAL INCOME</span>
            <TrendingUp className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="text-2xl font-bold text-emerald-500">{formatMoney(stats.income, settings.currency)}</p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-2">
            <span>TOTAL EXPENSES</span>
            <TrendingDown className="w-4 h-4 text-rose-500" />
          </div>
          <p className="text-2xl font-bold text-rose-500">{formatMoney(stats.expense, settings.currency)}</p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-2">
            <span>SAVINGS RATE</span>
            <PiggyBank className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-2xl font-bold">{stats.savingsRate}%</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <h3 className="font-semibold mb-4">6-Month Income vs Expenses</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyChart}>
                <XAxis dataKey="month" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} />
                <Tooltip />
                <Bar dataKey="Income" fill="#10b981" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Expense" fill="#f43f5e" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <h3 className="font-semibold mb-4">Spending by Category</h3>
          {categoryPie.length === 0 ? (
            <p className="text-sm text-slate-500 py-20 text-center">No expenses in this period</p>
          ) : (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={categoryPie} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85}>
                    {categoryPie.map((entry, idx) => (
                      <Cell key={idx} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Budgets & Recent Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <h3 className="font-semibold mb-4">Current Month Budgets ({currentMonth})</h3>
          {activeBudgets.length === 0 ? (
            <p className="text-sm text-slate-500">No budgets set for this month yet.</p>
          ) : (
            <div className="space-y-4">
              {activeBudgets.map((b) => {
                const spent = transactions
                  .filter(
                    (t) =>
                      t.type === 'expense' &&
                      t.date.startsWith(currentMonth) &&
                      (b.categoryId === 'OVERALL' || t.categoryId === b.categoryId)
                  )
                  .reduce((s, t) => s + t.amountCents, 0);
                const pct = Math.min(100, Math.round((spent / b.limitCents) * 100));
                const label =
                  b.categoryId === 'OVERALL'
                    ? 'Overall Monthly Budget'
                    : categories.find((c) => c.id === b.categoryId)?.name || 'Category';

                return (
                  <div key={b.id}>
                    <div className="flex justify-between text-xs font-medium mb-1">
                      <span>{label}</span>
                      <span>
                        {formatMoney(spent, settings.currency)} / {formatMoney(b.limitCents, settings.currency)} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full ${
                          pct >= 100 ? 'bg-rose-500' : pct >= 80 ? 'bg-amber-500' : 'bg-emerald-500'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <h3 className="font-semibold mb-4">Recent Transactions</h3>
          <div className="space-y-3">
            {filteredTx.slice(0, 5).map((tx) => {
              const cat = categories.find((c) => c.id === tx.categoryId);
              return (
                <div key={tx.id} className="flex items-center justify-between text-sm">
                  <div>
                    <p className="font-medium">{tx.title}</p>
                    <p className="text-xs text-slate-500">
                      {cat?.name} • {tx.date}
                    </p>
                  </div>
                  <span className={`font-semibold ${tx.type === 'income' ? 'text-emerald-500' : 'text-rose-500'}`}>
                    {tx.type === 'income' ? '+' : '-'}
                    {formatMoney(tx.amountCents, settings.currency)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <TransactionModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  );
};