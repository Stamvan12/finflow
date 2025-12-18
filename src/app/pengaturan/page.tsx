'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useFinanceStore } from '@/stores/financeStore';
import { useAuthStore } from '@/stores/authStore';
import { Plus, Edit2, Trash2, X, Settings, LogOut, User, AlertTriangle } from 'lucide-react';
import { Category, TransactionType } from '@/types';
import DynamicIcon from '@/components/DynamicIcon';
import toast from 'react-hot-toast';
import { supabase } from '@/lib/supabase';

interface CategoryFormData {
  name: string;
  type: TransactionType;
  icon: string;
  color: string;
}

const availableIcons = [
  'Briefcase', 'Laptop', 'TrendingUp', 'Gift', 'DollarSign', 'CreditCard', 'Wallet', 'Building2',
  'UtensilsCrossed', 'Coffee', 'Pizza', 'Wine', 'IceCream', 'Apple', 'Cookie', 'Salad',
  'Car', 'Bus', 'Bike', 'Plane', 'Train', 'Fuel', 'ParkingCircle', 'Navigation',
  'ShoppingCart', 'ShoppingBag', 'Shirt', 'Footprints', 'Package', 'Store', 'Smartphone', 'Monitor',
  'Receipt', 'Lightbulb', 'Droplet', 'Phone', 'Tv', 'Wifi', 'Home', 'Wrench',
  'Film', 'Music', 'Palette', 'Gamepad2', 'Dumbbell', 'Trophy', 'Target', 'PartyPopper',
  'Heart', 'Hospital', 'Pill', 'Stethoscope', 'Syringe', 'Activity', 'HeartPulse', 'Glasses',
  'BookOpen', 'GraduationCap', 'School', 'Pencil', 'BookMarked', 'Library', 'NotebookPen', 'Ruler',
  'Leaf', 'Trees', 'Flower', 'Sprout', 'TreePine', 'Palmtree', 'Mountain', 'CloudRain',
];

const colorPresets = [
  '#10b981', '#059669', '#34d399', '#6ee7b7', '#a7f3d0',
  '#ef4444', '#f97316', '#f59e0b', '#eab308', '#fbbf24',
  '#3b82f6', '#8b5cf6', '#ec4899', '#06b6d4', '#14b8a6',
  '#6b7280', '#9ca3af', '#d1d5db',
];

export default function PengaturanPage() {
  const router = useRouter();
  const { categories, addCategory, updateCategory, deleteCategory, fetchInitialData } = useFinanceStore();
  const { user, logout } = useAuthStore();
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [filterType, setFilterType] = useState<'all' | TransactionType>('all');
  const [formData, setFormData] = useState<CategoryFormData>({
    name: '',
    type: 'expense',
    icon: 'Wallet',
    color: '#10b981',
  });
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [resetLoading, setResetLoading] = useState(false);

  const handleLogout = async () => {
    if (confirm('Apakah Anda yakin ingin logout?')) {
      await logout();
      router.push('/login');
    }
  };

  const filteredCategories = categories.filter((c) =>
    filterType === 'all' ? true : c.type === filterType
  );

  const handleCategorySubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.icon || !user) {
      toast.error('Mohon isi semua field yang diperlukan');
      return;
    }

    if (editingCategory) {
      await updateCategory(editingCategory.id, {
        name: formData.name,
        type: formData.type,
        icon: formData.icon,
        color: formData.color,
      });
    } else {
      await addCategory({
        name: formData.name,
        type: formData.type,
        icon: formData.icon,
        color: formData.color,
      });
    }

    // Reset form
    setFormData({
      name: '',
      type: 'expense',
      icon: 'Wallet',
      color: '#10b981',
    });
    setEditingCategory(null);
    setIsCategoryModalOpen(false);
  };

  const handleEditCategory = (category: Category) => {
    setFormData({
      name: category.name,
      type: category.type,
      icon: category.icon,
      color: category.color,
    });
    setEditingCategory(category);
    setIsCategoryModalOpen(true);
  };

  const handleDeleteCategory = async (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus kategori ini? Semua transaksi dengan kategori ini juga akan terhapus.')) {
      await deleteCategory(id);
    }
  };

  const handleResetData = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.email || !password) {
      toast.error('Email atau password tidak boleh kosong.');
      return;
    }

    setResetLoading(true);
    try {
      // Re-authenticate user to confirm password
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: password,
      });

      if (authError) {
        toast.error(`Verifikasi password gagal: ${authError.message}`);
        return;
      }

      // Call Supabase RPC function to reset user data
      const { error: rpcError } = await supabase.rpc('reset_user_data');

      if (rpcError) {
        toast.error(`Gagal mereset data: ${rpcError.message}`);
        return;
      }

      toast.success('Semua data keuangan Anda telah dihapus.');
      // Re-fetch initial data to clear the store
      await fetchInitialData(user.id);
      setIsResetModalOpen(false);
      setPassword('');
    } catch (error: any) {
      toast.error(`Terjadi kesalahan: ${error.message}`);
    } finally {
      setResetLoading(false);
    }
  };

  const incomeCategories = filteredCategories.filter((c) => c.type === 'income');
  const expenseCategories = filteredCategories.filter((c) => c.type === 'expense');

  return (
    <div className="container mx-auto px-4 pt-8 pb-24">
      {/* Header */}
      <div className="mb-8 flex items-center gap-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-xl border-4 border-black bg-[var(--neo-accent)] text-white shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
          <Settings size={32} strokeWidth={2.5} />
        </div>
        <div>
          <h1 className="text-4xl font-black text-black uppercase tracking-tight">
            Pengaturan
          </h1>
          <p className="text-lg font-bold text-black opacity-80 border-l-4 border-black pl-3 mt-1">Kelola kategori pemasukan dan pengeluaran</p>
        </div>
      </div>

      {/* User Info & Logout */}
      <div className="neo-card mb-8 p-6 bg-[var(--neo-primary)]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg border-2 border-black bg-white text-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
              <User size={24} strokeWidth={2.5} />
            </div>
            <div>
              <p className="text-lg font-black text-black uppercase">{user?.user_metadata?.full_name}</p>
              <p className="text-sm font-bold text-black">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex h-10 w-10 items-center justify-center rounded-lg border-2 border-black bg-[var(--neo-error)] text-white transition-all hover:translate-y-[-2px] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-y-0 active:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
            title="Logout"
          >
            <LogOut size={20} strokeWidth={2.5} />
          </button>
        </div>
      </div>

      {/* Action Bar */}
      <div className="neo-card mb-8 p-6 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4">
          {/* Filter */}
          <div className="flex items-center gap-3">
            <span className="text-sm font-black text-black uppercase bg-[var(--neo-warning)] border-2 border-black px-2 py-1 rounded">Filter:</span>
            <div className="relative">
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value as any)}
                className="appearance-none rounded-lg border-2 border-black bg-white pl-4 pr-10 py-2 text-sm font-bold text-black focus:outline-none focus:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer"
              >
                <option value="all">Semua Kategori</option>
                <option value="income">Pemasukan</option>
                <option value="3months">Pengeluaran</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-black">
                <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" /></svg>
              </div>
            </div>
          </div>

          {/* Add Category Button */}
          <button
            onClick={() => {
              setFormData({
                name: '',
                type: 'expense',
                icon: 'Wallet',
                color: '#10b981',
              });
              setEditingCategory(null);
              setIsCategoryModalOpen(true);
            }}
            className="flex items-center gap-2 rounded-lg border-2 border-black bg-[var(--neo-success)] px-4 py-2 font-black text-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:translate-y-0 active:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] uppercase"
          >
            <Plus size={20} strokeWidth={3} />
            Tambah Kategori
          </button>
        </div>
      </div>

      {/* Income Categories */}
      {(filterType === 'all' || filterType === 'income') && (
        <div className="mb-8">
          <h2 className="mb-4 text-2xl font-black text-black uppercase border-b-4 border-black pb-2 inline-block">
            💰 Kategori Pemasukan ({incomeCategories.length})
          </h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {incomeCategories.map((category) => (
              <div
                key={category.id}
                className="group relative flex flex-col justify-between rounded-xl border-2 border-black bg-white p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all hover:-translate-y-1 hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]"
                style={{ borderLeftWidth: '6px', borderLeftColor: category.color }}
              >
                <div className="mb-3 flex items-center justify-between">
                  <div
                    className="flex h-12 w-12 items-center justify-center rounded-lg border-2 border-black bg-white"
                  >
                    <DynamicIcon name={category.icon} size={24} color={category.color} />
                  </div>
                  <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                    <button
                      onClick={() => handleEditCategory(category)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border-2 border-black bg-yellow-200 text-black transition-all hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-[2px]"
                    >
                      <Edit2 size={14} strokeWidth={2.5} />
                    </button>
                    <button
                      onClick={() => handleDeleteCategory(category.id)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border-2 border-black bg-red-200 text-white transition-all hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-[2px]"
                    >
                      <Trash2 size={14} strokeWidth={2.5} />
                    </button>
                  </div>
                </div>
                <div>
                  <p className="font-bold text-black uppercase truncate">{category.name}</p>
                  <span className="text-xs font-bold text-black border border-black px-1 rounded bg-gray-100 uppercase inline-block mt-1">Pemasukan</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Expense Categories */}
      {(filterType === 'all' || filterType === 'expense') && (
        <div className="mb-8">
          <h2 className="mb-4 text-2xl font-black text-black uppercase border-b-4 border-black pb-2 inline-block">
            💸 Kategori Pengeluaran ({expenseCategories.length})
          </h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {expenseCategories.map((category) => (
              <div
                key={category.id}
                className="group relative flex flex-col justify-between rounded-xl border-2 border-black bg-white p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all hover:-translate-y-1 hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]"
                style={{ borderLeftWidth: '6px', borderLeftColor: category.color }}
              >
                <div className="mb-3 flex items-center justify-between">
                  <div
                    className="flex h-12 w-12 items-center justify-center rounded-lg border-2 border-black bg-white"
                  >
                    <DynamicIcon name={category.icon} size={24} color={category.color} />
                  </div>
                  <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                    <button
                      onClick={() => handleEditCategory(category)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border-2 border-black bg-yellow-200 text-black transition-all hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-[2px]"
                    >
                      <Edit2 size={14} strokeWidth={2.5} />
                    </button>
                    <button
                      onClick={() => handleDeleteCategory(category.id)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border-2 border-black bg-red-200 text-white transition-all hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-[2px]"
                    >
                      <Trash2 size={14} strokeWidth={2.5} />
                    </button>
                  </div>
                </div>
                <div>
                  <p className="font-bold text-black uppercase truncate">{category.name}</p>
                  <span className="text-xs font-bold text-black border border-black px-1 rounded bg-gray-100 uppercase inline-block mt-1">Pengeluaran</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Reset Data Section */}
      <div className="neo-card mb-8 p-6 bg-[var(--neo-error)]">
        <h2 className="mb-4 text-2xl font-black text-white uppercase border-b-4 border-white pb-2 inline-block">
          Danger Zone
        </h2>
        <p className="mb-4 text-white font-bold">
          Menghapus semua data keuangan Anda secara permanen. Tindakan ini tidak dapat dibatalkan.
        </p>
        <button
          onClick={() => setIsResetModalOpen(true)}
          className="flex items-center gap-2 rounded-lg border-2 border-white bg-red-600 px-4 py-2 font-black text-white shadow-[4px_4px_0px_0px_rgba(255,255,255,0.6)] transition-all hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_0px_rgba(255,255,255,0.6)] active:translate-y-0 active:shadow-[2px_2px_0px_0px_rgba(255,255,255,0.6)] uppercase"
        >
          <AlertTriangle size={20} strokeWidth={3} />
          Reset Semua Data
        </button>
      </div>

      {/* Category Modal */}
      {isCategoryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => {
              setIsCategoryModalOpen(false);
              setEditingCategory(null);
            }}
          ></div>
          <div className="relative z-10 w-full max-w-md rounded-xl border-4 border-black bg-[var(--background)] p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] max-h-[90vh] overflow-y-auto">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-2xl font-black text-black uppercase">
                {editingCategory ? 'Edit Kategori' : 'Tambah Kategori'}
              </h2>
              <button
                onClick={() => {
                  setIsCategoryModalOpen(false);
                  setEditingCategory(null);
                }}
                className="flex h-10 w-10 items-center justify-center rounded-lg border-2 border-black bg-white text-black transition-all hover:bg-red-200 hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
              >
                <X size={20} strokeWidth={3} />
              </button>
            </div>
            <form onSubmit={handleCategorySubmit} className="space-y-4">
              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, type: 'income' })}
                  className={`flex flex-1 items-center justify-center gap-2 rounded-lg border-2 border-black py-3 font-black uppercase transition-all ${formData.type === 'income'
                    ? 'bg-[var(--neo-success)] text-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] -translate-y-[2px]'
                    : 'bg-white text-black hover:bg-gray-100'
                    }`}
                >
                  Pemasukan
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, type: 'expense' })}
                  className={`flex flex-1 items-center justify-center gap-2 rounded-lg border-2 border-black py-3 font-black uppercase transition-all ${formData.type === 'expense'
                    ? 'bg-[var(--neo-error)] text-white shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] -translate-y-[2px]'
                    : 'bg-white text-black hover:bg-gray-100'
                    }`}
                >
                  Pengeluaran
                </button>
              </div>
              <div>
                <label className="mb-2 block text-sm font-bold text-black uppercase">
                  Nama Kategori *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Contoh: Makanan"
                  className="w-full rounded-lg border-2 border-black bg-white py-3 px-4 font-bold text-black placeholder-gray-400 focus:outline-none focus:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all"
                  required
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-bold text-black uppercase">
                  Pilih Icon *
                </label>
                <div className="max-h-48 overflow-y-auto rounded-lg border-2 border-black bg-white p-3">
                  <div className="grid grid-cols-6 gap-2">
                    {availableIcons.map((icon) => (
                      <button
                        key={icon}
                        type="button"
                        onClick={() => setFormData({ ...formData, icon })}
                        className={`flex h-10 w-10 items-center justify-center rounded border-2 border-black transition-all ${formData.icon === icon
                          ? 'bg-[var(--neo-accent)] text-white shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] -translate-y-1'
                          : 'bg-white hover:bg-gray-100 text-black'
                          }`}
                      >
                        <DynamicIcon name={icon} size={20} />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <div>
                <label className="mb-2 block text-sm font-bold text-black uppercase">
                  Pilih Warna *
                </label>
                <div className="grid grid-cols-9 gap-2">
                  {colorPresets.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setFormData({ ...formData, color })}
                      className={`h-8 w-8 rounded border-2 border-black transition-all ${formData.color === color
                        ? 'scale-110 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] -translate-y-1'
                        : 'hover:scale-105'
                        }`}
                      style={{ backgroundColor: color }}
                    ></button>
                  ))}
                </div>
              </div>
              <div className="rounded-lg border-2 border-black bg-white p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                <p className="mb-2 text-xs font-bold text-black uppercase">Preview:</p>
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-12 w-12 items-center justify-center rounded-lg border-2 border-black bg-white"
                  >
                    <DynamicIcon name={formData.icon} size={24} color={formData.color} />
                  </div>
                  <div>
                    <p className="font-black text-black uppercase">{formData.name || 'Nama Kategori'}</p>
                    <span className="text-xs font-bold text-black border border-black px-1 rounded bg-gray-100 uppercase inline-block mt-1">
                      {formData.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}
                    </span>
                  </div>
                </div>
              </div>
              <button
                type="submit"
                className="w-full rounded-lg border-2 border-black bg-[var(--neo-success)] py-4 font-black text-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-transform hover:-translate-y-[2px] active:translate-y-0 active:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] uppercase tracking-wide"
              >
                {editingCategory ? 'Update Kategori' : 'Simpan Kategori'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Reset Data Confirmation Modal */}
      {isResetModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setIsResetModalOpen(false)}></div>
          <div className="relative z-10 w-full max-w-md rounded-xl border-4 border-black bg-[var(--background)] p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
            <h2 className="mb-4 text-2xl font-black text-black uppercase flex items-center gap-2">
              <AlertTriangle size={24} className="text-red-500" /> Konfirmasi Reset Data
            </h2>
            <p className="mb-4 text-black font-medium">
              Ini akan menghapus SEMUA data keuangan Anda secara permanen. Harap masukkan password Anda untuk melanjutkan.
            </p>
            <form onSubmit={handleResetData} className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-bold text-black uppercase">Password Anda</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-lg border-2 border-black bg-white py-3 px-4 text-black font-medium focus:outline-none focus:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all"
                  required
                  disabled={resetLoading}
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-lg border-2 border-black bg-red-600 py-4 font-black text-white shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-transform hover:-translate-y-[2px] active:translate-y-0 active:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] uppercase tracking-wide disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={resetLoading}
              >
                {resetLoading ? 'Meriset Data...' : 'Konfirmasi & Reset Data'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
