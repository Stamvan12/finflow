'use client';

import { useState, useMemo } from 'react';
import { useFinanceStore } from '@/stores/financeStore';
import { useAuthStore } from '@/stores/authStore';
import { formatCurrency } from '@/utils/helpers';
import { Plus, Target, TrendingUp, AlertCircle, Edit2, Trash2, X } from 'lucide-react';
import { startOfMonth, endOfMonth, startOfWeek, endOfWeek, startOfDay, endOfDay, addDays, addWeeks, addMonths, addYears } from 'date-fns';
import AnimatedValue from '@/components/AnimatedValue';
import DynamicIcon from '@/components/DynamicIcon';

interface BudgetFormData {
  category_id: string;
  amount: string;
  period: 'daily' | 'weekly' | 'monthly' | 'yearly';
}

export default function BudgetingPage() {
  const { budgets, categories, transactions, addBudget, updateBudget, deleteBudget } = useFinanceStore();
  const { user } = useAuthStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<string | null>(null);
  const [formData, setFormData] = useState<BudgetFormData>({
    category_id: '',
    amount: '',
    period: 'monthly',
  });

  const expenseCategories = categories.filter((c) => c.type === 'expense');

  // Calculate spent amount for each budget
  const budgetsWithSpent = useMemo(() => {
    return budgets.map((budget) => {
      const now = new Date();
      let startDate = budget.startDate;
      let endDate = budget.endDate;

      // Calculate current period dates
      if (budget.period === 'daily') {
        startDate = startOfDay(now);
        endDate = endOfDay(now);
      } else if (budget.period === 'weekly') {
        startDate = startOfWeek(now);
        endDate = endOfWeek(now);
      } else if (budget.period === 'monthly') {
        startDate = startOfMonth(now);
        endDate = endOfMonth(now);
      }

      // Calculate spent in this period
      const spent = transactions
        .filter(
          (t) =>
            t.type === 'expense' &&
            t.category_id === budget.category_id &&
            new Date(t.date) >= startDate &&
            new Date(t.date) <= endDate
        )
        .reduce((sum, t) => sum + t.amount, 0);

      const percentage = (spent / budget.amount) * 100;
      const remaining = budget.amount - spent;

      // Look up dynamic category data
      const categoryData = categories.find(c => c.id === budget.category_id);

      return {
        ...budget,
        spent,
        percentage,
        remaining,
        startDate,
        endDate,
        // Use dynamic data or fallback
        displayCategory: categoryData?.name || budget.categoryName || 'Unknown Category',
        displayIcon: categoryData?.icon || 'Target',
        displayColor: categoryData?.color || '#000000',
      };
    });
  }, [budgets, transactions, categories]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.category_id || !formData.amount) {
      alert('Mohon isi semua field yang diperlukan');
      return;
    }

    const now = new Date();
    let startDate = now;
    let endDate = now;

    // Calculate period dates
    if (formData.period === 'daily') {
      startDate = startOfDay(now);
      endDate = endOfDay(now);
    } else if (formData.period === 'weekly') {
      startDate = startOfWeek(now);
      endDate = addWeeks(startDate, 1);
    } else if (formData.period === 'monthly') {
      startDate = startOfMonth(now);
      endDate = addMonths(startDate, 1);
    } else if (formData.period === 'yearly') {
      startDate = new Date(now.getFullYear(), 0, 1);
      endDate = addYears(startDate, 1);
    }

    const selectedCategory = categories.find((c) => c.id === formData.category_id);

    if (editingBudget) {
      updateBudget(editingBudget, {
        category_id: formData.category_id,
        categoryName: selectedCategory?.name || 'Unknown',
        amount: parseFloat(formData.amount),
        period: formData.period,
        startDate,
        endDate,
      });
    } else {
      addBudget({
        category_id: formData.category_id,
        amount: parseFloat(formData.amount),
        period: formData.period,
      });
    }

    setFormData({ category_id: '', amount: '', period: 'monthly' });
    setEditingBudget(null);
    setIsModalOpen(false);
  };

  const handleEdit = (budget: any) => {
    setFormData({
      category_id: budget.category_id,
      amount: budget.amount.toString(),
      period: budget.period,
    });
    setEditingBudget(budget.id);
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus budget ini?')) {
      deleteBudget(id);
    }
  };

  const totalBudget = budgetsWithSpent.reduce((sum, b) => sum + b.amount, 0);
  const totalSpent = budgetsWithSpent.reduce((sum, b) => sum + b.spent, 0);
  const overallPercentage = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;

  return (
    <div className="container mx-auto px-4 pt-8 pb-24">
      {/* Header */}
      <div className="mb-8 flex items-center gap-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-xl border-4 border-black bg-[var(--neo-accent)] text-white shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
          <Target size={32} strokeWidth={2.5} />
        </div>
        <div>
          <h1 className="text-4xl font-black text-black uppercase tracking-tight">
            Budgeting
          </h1>
          <p className="text-lg font-bold text-black opacity-80 border-l-4 border-black pl-3 mt-1">Kelola anggaran pengeluaran Anda</p>
        </div>
      </div>

      {/* Overall Summary */}
      <div className="neo-card mb-8 p-6 bg-[var(--neo-primary)]">
        <div className="mb-6 flex items-center justify-between border-b-4 border-black pb-4">
          <h2 className="text-2xl font-black text-black uppercase">Ringkasan Budget</h2>
          <button
            onClick={() => {
              setFormData({ category_id: '', amount: '', period: 'monthly' });
              setEditingBudget(null);
              setIsModalOpen(true);
            }}
            className="flex items-center gap-2 rounded-lg border-2 border-black bg-white px-4 py-2 font-black text-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:translate-y-0 active:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] uppercase"
          >
            <Plus size={20} strokeWidth={3} />
            Tambah Budget
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="p-4 bg-white border-2 border-black rounded-xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <p className="mb-1 text-sm font-black text-black uppercase">Total Budget</p>
            <div className="text-2xl font-black text-black">
              <AnimatedValue
                value={totalBudget}
                formatValue={formatCurrency}
                showTrend={true}
                className="text-black"
              />
            </div>
          </div>
          <div className="p-4 bg-white border-2 border-black rounded-xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <p className="mb-1 text-sm font-black text-black uppercase">Total Terpakai</p>
            <div className="text-2xl font-black text-[var(--neo-error)]">
              <AnimatedValue
                value={totalSpent}
                formatValue={formatCurrency}
                showTrend={true}
                className="text-[var(--neo-error)] drop-shadow-[1px_1px_0px_rgba(0,0,0,1)]"
              />
            </div>
          </div>
          <div className="p-4 bg-white border-2 border-black rounded-xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <p className="mb-1 text-sm font-black text-black uppercase">Sisa Budget</p>
            <div className="text-2xl font-black text-[var(--neo-success)]">
              <AnimatedValue
                value={totalBudget - totalSpent}
                formatValue={formatCurrency}
                showTrend={true}
                className="text-[var(--neo-success)] drop-shadow-[1px_1px_0px_rgba(0,0,0,1)]"
              />
            </div>
          </div>
        </div>

        {/* Overall Progress Bar */}
        <div className="mt-6">
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="font-black text-black uppercase">Progress Keseluruhan</span>
            <span className="font-black text-black bg-white px-2 py-0.5 border-2 border-black rounded">{overallPercentage.toFixed(1)}%</span>
          </div>
          <div className="h-4 overflow-hidden rounded-full border-2 border-black bg-white">
            <div
              className={`h-full border-r-2 border-black transition-all duration-500 ${overallPercentage >= 100
                ? 'bg-[var(--neo-error)]'
                : overallPercentage >= 80
                  ? 'bg-[var(--neo-warning)]'
                  : 'bg-[var(--neo-success)]'
                }`}
              style={{ width: `${Math.min(overallPercentage, 100)}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Budget List */}
      {budgetsWithSpent.length === 0 ? (
        <div className="neo-card p-12 text-center">
          <div className="mb-6 flex justify-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-black bg-[var(--neo-success)]">
              <Target size={40} className="text-black" strokeWidth={2.5} />
            </div>
          </div>
          <h3 className="mb-2 text-xl font-black text-black uppercase">Belum ada budget</h3>
          <p className="mb-6 text-black font-bold">Mulai atur anggaran pengeluaran Anda</p>
          <button
            onClick={() => {
              setFormData({ category_id: '', amount: '', period: 'monthly' });
              setEditingBudget(null);
              setIsModalOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-lg border-2 border-black bg-[var(--neo-success)] px-6 py-3 font-black text-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-transform hover:scale-105 active:shadow-none uppercase"
          >
            <Plus size={20} strokeWidth={3} />
            Tambah Budget
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {budgetsWithSpent.map((budget) => {
            const isOverBudget = budget.percentage >= 100;
            const isWarning = budget.percentage >= 80 && budget.percentage < 100;

            return (
              <div key={budget.id} className="neo-card p-6">
                {/* Header */}
                <div className="mb-6 flex items-start justify-between border-b-2 border-black pb-4">
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-lg border-2 border-black bg-white text-black`}
                    >
                      <DynamicIcon
                        name={budget.displayIcon}
                        size={24}
                        color={budget.displayColor}
                      />
                    </div>
                    <div>
                      <h3 className="font-black text-black text-lg uppercase">{budget.displayCategory}</h3>
                      <p className="text-xs font-bold text-black border-2 border-black px-2 rounded-full inline-block bg-white uppercase mt-1">{budget.period}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(budget)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border-2 border-black bg-yellow-200 text-black transition-all hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-[2px]"
                    >
                      <Edit2 size={16} strokeWidth={3} />
                    </button>
                    <button
                      onClick={() => handleDelete(budget.id)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border-2 border-black bg-red-200 text-black transition-all hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-[2px]"
                    >
                      <Trash2 size={16} strokeWidth={3} />
                    </button>
                  </div>
                </div>

                {/* Budget Info */}
                <div className="mb-4 grid grid-cols-2 gap-4">
                  <div className="p-3 bg-gray-50 border-2 border-black rounded-lg">
                    <p className="text-xs font-bold text-black uppercase mb-1">Budget</p>
                    <div className="text-lg font-black text-black">
                      <AnimatedValue
                        value={budget.amount}
                        formatValue={formatCurrency}
                        showTrend={false}
                        className="text-black"
                      />
                    </div>
                  </div>
                  <div className="p-3 bg-gray-50 border-2 border-black rounded-lg">
                    <p className="text-xs font-bold text-black uppercase mb-1">Terpakai</p>
                    <div
                      className={`text-lg font-black ${isOverBudget ? 'text-[var(--neo-error)]' : 'text-[var(--neo-warning)]'
                        }`}
                    >
                      <AnimatedValue
                        value={budget.spent}
                        formatValue={formatCurrency}
                        showTrend={true}
                        className={isOverBudget ? 'text-[var(--neo-error)]' : 'text-[var(--neo-warning)]'}
                      />
                    </div>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mb-4">
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <span className="font-bold text-black uppercase">Progress</span>
                    <span className="font-black text-black">
                      {budget.percentage.toFixed(1)}%
                    </span>
                  </div>
                  <div className="h-3 overflow-hidden rounded-full border-2 border-black bg-white">
                    <div
                      className={`h-full border-r-2 border-black transition-all duration-500 ${isOverBudget
                        ? 'bg-[var(--neo-error)]'
                        : isWarning
                          ? 'bg-[var(--neo-warning)]'
                          : 'bg-[var(--neo-success)]'
                        }`}
                      style={{ width: `${Math.min(budget.percentage, 100)}%` }}
                    ></div>
                  </div>
                </div>

                {/* Remaining */}
                <div
                  className={`rounded-lg p-3 border-2 border-black ${isOverBudget
                    ? 'bg-red-50'
                    : isWarning
                      ? 'bg-orange-50'
                      : 'bg-green-50'
                    }`}
                >
                  <p className="text-xs font-bold text-black uppercase mb-1">Sisa Budget</p>
                  <div
                    className={`text-xl font-black ${isOverBudget
                      ? 'text-[var(--neo-error)]'
                      : isWarning
                        ? 'text-[var(--neo-warning)]'
                        : 'text-[var(--neo-success)]'
                      }`}
                  >
                    {budget.remaining < 0 && <span>-</span>}
                    <AnimatedValue
                      value={Math.abs(budget.remaining)}
                      formatValue={formatCurrency}
                      showTrend={true}
                      className={isOverBudget ? 'text-[var(--neo-error)]' : isWarning ? 'text-[var(--neo-warning)]' : 'text-[var(--neo-success)]'}
                    />
                  </div>
                  {isOverBudget && (
                    <p className="mt-2 text-xs font-bold text-[var(--neo-error)] bg-white border border-black p-1 rounded inline-block uppercase">⚠️ Budget telah terlampaui!</p>
                  )}
                  {isWarning && (
                    <p className="mt-2 text-xs font-bold text-[var(--neo-warning)] bg-white border border-black p-1 rounded inline-block uppercase">
                      ⚠️ Mendekati batas budget
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Budget Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => {
              setIsModalOpen(false);
              setEditingBudget(null);
            }}
          ></div>

          {/* Modal */}
          <div className="relative z-10 w-full max-w-md rounded-xl border-4 border-black bg-[var(--background)] p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-2xl font-black text-black uppercase">
                {editingBudget ? 'Edit Budget' : 'Tambah Budget'}
              </h2>
              <button
                onClick={() => {
                  setIsModalOpen(false);
                  setEditingBudget(null);
                }}
                className="flex h-10 w-10 items-center justify-center rounded-lg border-2 border-black bg-white text-black transition-all hover:bg-red-200 hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
              >
                <X size={20} strokeWidth={3} />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Category */}
              <div>
                <label className="mb-2 block text-sm font-bold text-black uppercase">
                  Kategori *
                </label>
                <div className="relative">
                  <select
                    value={formData.category_id}
                    onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                    className="w-full appearance-none rounded-lg border-2 border-black bg-white py-3 px-4 font-bold text-black focus:outline-none focus:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all"
                    required
                  >
                    <option value="">Pilih Kategori</option>
                    {expenseCategories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-black">
                    <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" /></svg>
                  </div>
                </div>
              </div>

              {/* Amount */}
              <div>
                <label className="mb-2 block text-sm font-bold text-black uppercase">
                  Jumlah Budget *
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-black font-bold">
                    Rp
                  </span>
                  <input
                    type="number"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    placeholder="0"
                    className="w-full rounded-lg border-2 border-black bg-white py-3 pl-12 pr-4 text-lg font-bold text-black placeholder-gray-400 focus:outline-none focus:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all"
                    required
                  />
                </div>
              </div>

              {/* Period */}
              <div>
                <label className="mb-2 block text-sm font-bold text-black uppercase">
                  Periode *
                </label>
                <div className="relative">
                  <select
                    value={formData.period}
                    onChange={(e) =>
                      setFormData({ ...formData, period: e.target.value as any })
                    }
                    className="w-full appearance-none rounded-lg border-2 border-black bg-white py-3 px-4 font-bold text-black focus:outline-none focus:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all"
                    required
                  >
                    <option value="daily">Harian</option>
                    <option value="weekly">Mingguan</option>
                    <option value="monthly">Bulanan</option>
                    <option value="yearly">Tahunan</option>
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-black">
                    <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" /></svg>
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="w-full rounded-lg border-2 border-black bg-[var(--neo-success)] py-4 font-black text-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-transform hover:-translate-y-[2px] active:translate-y-0 active:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] uppercase tracking-wide"
              >
                {editingBudget ? 'Update Budget' : 'Simpan Budget'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
