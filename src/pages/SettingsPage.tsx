import React, { useState } from 'react';
import { Trash2, Plus } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import type { CurrencyCode, LanguageCode, TransactionType } from '../types/finance';
export const SettingsPage: React.FC = () => {
  const {
    settings,
    updateSettings,
    categories,
    transactions,
    addCategory,
    deleteCategory,
    resetPassword,
  } = useFinance();

  const [displayName, setDisplayName] = useState(settings.displayName);
  const [newCatName, setNewCatName] = useState('');
  const [newCatType, setNewCatType] = useState<TransactionType>('expense');
  const [newCatColor, setNewCatColor] = useState('#6366f1');
  const [msg, setMsg] = useState('');

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateSettings({ displayName });
    setMsg('Profile updated!');
  };

  const handleAddCat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    await addCategory({ name: newCatName.trim(), type: newCatType, color: newCatColor });
    setNewCatName('');
  };

  const handleDeleteCat = async (catId: string, catType: TransactionType) => {
    const fallback = categories.find((c) => c.type === catType && c.id !== catId);
    const inUseCount = transactions.filter((t) => t.categoryId === catId).length;
    if (inUseCount > 0 && fallback) {
      await deleteCategory(catId, fallback.id);
    } else {
      await deleteCategory(catId);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <h1 className="text-2xl font-bold">Settings & Categories</h1>
      {msg && <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-500 text-sm">{msg}</div>}

      {/* Profile & Preferences */}
      <form
        onSubmit={handleSaveProfile}
        className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4"
      >
        <h2 className="font-semibold">Account & Display Preferences</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs text-slate-500 mb-1">Display Name</label>
            <input
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-500 mb-1">Currency (Display Format)</label>
            <select
              value={settings.currency}
              onChange={(e) => updateSettings({ currency: e.target.value as CurrencyCode })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
            >
              {(['USD', 'EUR', 'AMD', 'GBP', 'RUB'] as CurrencyCode[]).map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs text-slate-500 mb-1">Language</label>
            <select
              value={settings.language}
              onChange={(e) => updateSettings({ language: e.target.value as LanguageCode })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
            >
              <option value="en">English</option>
              <option value="hy">Հայերեն</option>
              <option value="ru">Русский</option>
              <option value="es">Español</option>
              <option value="de">Deutsch</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <button className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold">
            Save Profile
          </button>
          <button
            type="button"
            onClick={async () => {
              if (settings.email) {
                await resetPassword(settings.email);
                setMsg('Password reset email sent!');
              }
            }}
            className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm"
          >
            Send Password Reset Email
          </button>
        </div>
      </form>

      {/* Custom Categories */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
        <h2 className="font-semibold">Categories Management</h2>

        <form onSubmit={handleAddCat} className="flex flex-wrap gap-3">
          <input
            value={newCatName}
            onChange={(e) => setNewCatName(e.target.value)}
            placeholder="New category name"
            className="flex-1 min-w-[180px] px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm"
          />
          <select
            value={newCatType}
            onChange={(e) => setNewCatType(e.target.value as TransactionType)}
            className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
          >
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
          <input
            type="color"
            value={newCatColor}
            onChange={(e) => setNewCatColor(e.target.value)}
            className="h-10 w-12 rounded-xl cursor-pointer"
          />
          <button className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold">
            <Plus className="w-4 h-4" /> Add
          </button>
        </form>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-slate-800"
            >
              <div className="flex items-center gap-2.5">
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: cat.color }} />
                <span className="text-sm font-medium">{cat.name}</span>
                <span className="text-xs text-slate-400">({cat.type})</span>
              </div>
              {!cat.isDefault && (
                <button
                  onClick={() => handleDeleteCat(cat.id, cat.type)}
                  className="text-rose-500 hover:opacity-75"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};