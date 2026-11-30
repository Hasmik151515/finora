import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { X } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import type { Transaction } from '../../types/finance';
import { PAYMENT_METHODS } from '../../constants/defaults';
import { fromMinorUnits, toMinorUnits } from '../../utils/formatters';

const schema = z.object({
  title: z.string().min(2, 'Title is required'),
  amount: z.coerce.number().positive('Amount must be greater than 0'),
  type: z.enum(['income', 'expense']),
  categoryId: z.string().min(1, 'Select a category'),
  date: z.string().min(1, 'Date is required'),
  paymentMethod: z.string().min(1, 'Select payment method'),
  description: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

interface Props {
  open: boolean;
  editingTx?: Transaction | null;
  onClose: () => void;
}

export const TransactionModal: React.FC<Props> = ({ open, editingTx, onClose }) => {
  const { categories, addTransaction, updateTransaction } = useFinance();

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema) as any,
    defaultValues: {
      type: 'expense',
      date: new Date().toISOString().slice(0, 10),
      paymentMethod: PAYMENT_METHODS[0],
    },
  });

  const selectedType = watch('type');
  const filteredCategories = categories.filter((c) => c.type === selectedType);

  useEffect(() => {
    if (editingTx) {
      reset({
        title: editingTx.title,
        amount: fromMinorUnits(editingTx.amountCents),
        type: editingTx.type,
        categoryId: editingTx.categoryId,
        date: editingTx.date,
        paymentMethod: editingTx.paymentMethod,
        description: editingTx.description || '',
      });
    } else {
      reset({
        title: '',
        amount: undefined,
        type: 'expense',
        categoryId: categories.find((c) => c.type === 'expense')?.id || '',
        date: new Date().toISOString().slice(0, 10),
        paymentMethod: PAYMENT_METHODS[0],
        description: '',
      });
    }
  }, [editingTx, open, reset, categories]);

  if (!open) return null;

  const onSubmit = async (data: FormValues) => {
    const payload = {
      title: data.title.trim(),
      amountCents: toMinorUnits(data.amount),
      type: data.type,
      categoryId: data.categoryId,
      date: data.date,
      paymentMethod: data.paymentMethod,
      description: data.description?.trim() || '',
    };

    if (editingTx) {
      await updateTransaction(editingTx.id, payload);
    } else {
      await addTransaction(payload);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            {editingTx ? 'Edit Transaction' : 'New Transaction'}
          </h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
            {(['expense', 'income'] as const).map((t) => (
              <label
                key={t}
                className={`text-center py-2 rounded-lg text-sm font-semibold cursor-pointer capitalize transition ${
                  selectedType === t
                    ? t === 'income'
                      ? 'bg-emerald-600 text-white shadow'
                      : 'bg-rose-600 text-white shadow'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <input type="radio" value={t} {...register('type')} className="hidden" />
                {t}
              </label>
            ))}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Title</label>
            <input
              {...register('title')}
              placeholder="e.g., Monthly Salary, Grocery Store"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-slate-900 dark:text-white text-sm"
            />
            {errors.title && <p className="text-xs text-rose-500 mt-1">{errors.title.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Amount</label>
              <input
                type="number"
                step="0.01"
                {...register('amount')}
                placeholder="0.00"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-slate-900 dark:text-white text-sm"
              />
              {errors.amount && <p className="text-xs text-rose-500 mt-1">{errors.amount.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Date</label>
              <input
                type="date"
                {...register('date')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-slate-900 dark:text-white text-sm"
              />
              {errors.date && <p className="text-xs text-rose-500 mt-1">{errors.date.message}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Category</label>
              <select
                {...register('categoryId')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-sm"
              >
                {filteredCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Payment Method</label>
              <select
                {...register('paymentMethod')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-sm"
              >
                {PAYMENT_METHODS.map((pm) => (
                  <option key={pm} value={pm}>
                    {pm}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Description (Optional)</label>
            <textarea
              rows={2}
              {...register('description')}
              placeholder="Notes..."
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-slate-900 dark:text-white text-sm"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-50"
            >
              {isSubmitting ? 'Saving...' : editingTx ? 'Update' : 'Add Transaction'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};