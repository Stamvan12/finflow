'use client';

import { useState, useMemo } from 'react';
import { useFinanceStore } from '@/stores/financeStore';
import { formatCurrency, formatDate } from '@/utils/helpers';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { Calendar, Filter, Download, TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight, Trash2, Edit2 } from 'lucide-react';
import { startOfMonth, endOfMonth, subMonths, format } from 'date-fns';
import { id } from 'date-fns/locale';
import AnimatedValue from '@/components/AnimatedValue';
import TransactionModal from '@/components/TransactionModal';
import { Transaction } from '@/types';

export default function LaporanPage() {
  const { transactions, deleteTransaction } = useFinanceStore();
  const [filterPeriod, setFilterPeriod] = useState<'all' | 'month' | '3months' | '6months'>('month');
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  // Filter transactions
  const filteredTransactions = useMemo(() => {
    let filtered = transactions;

    // Filter by period
    const now = new Date();
    if (filterPeriod === 'month') {
      const start = startOfMonth(now);
      const end = endOfMonth(now);
      filtered = filtered.filter(
        (t) => new Date(t.date) >= start && new Date(t.date) <= end
      );
    } else if (filterPeriod === '3months') {
      const start = subMonths(now, 3);
      filtered = filtered.filter((t) => new Date(t.date) >= start);
    } else if (filterPeriod === '6months') {
      const start = subMonths(now, 6);
      filtered = filtered.filter((t) => new Date(t.date) >= start);
    }

    // Filter by type
    if (filterType !== 'all') {
      filtered = filtered.filter((t) => t.type === filterType);
    }

    return filtered;
  }, [transactions, filterPeriod, filterType]);

  // Calculate statistics
  const stats = useMemo(() => {
    const income = filteredTransactions
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    const expense = filteredTransactions
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    return {
      totalIncome: income,
      totalExpense: expense,
      balance: income - expense,
      transactionCount: filteredTransactions.length,
    };
  }, [filteredTransactions]);

  // Prepare chart data - Monthly trend
  const monthlyData = useMemo(() => {
    const dataMap: Record<string, { month: string; income: number; expense: number }> = {};

    filteredTransactions.forEach((t) => {
      const monthKey = format(new Date(t.date), 'MMM yyyy', { locale: id });
      if (!dataMap[monthKey]) {
        dataMap[monthKey] = { month: monthKey, income: 0, expense: 0 };
      }
      if (t.type === 'income') {
        dataMap[monthKey].income += t.amount;
      } else {
        dataMap[monthKey].expense += t.amount;
      }
    });

    return Object.values(dataMap).sort((a, b) =>
      new Date(a.month).getTime() - new Date(b.month).getTime()
    );
  }, [filteredTransactions]);

  // Prepare pie chart data - Category breakdown
  const categoryData = useMemo(() => {
    const dataMap: Record<string, { name: string; value: number; color: string }> = {};

    filteredTransactions
      .filter((t) => filterType === 'all' || t.type === filterType)
      .forEach((t) => {
        if (!dataMap[t.categoryName]) {
          dataMap[t.categoryName] = {
            name: t.categoryName,
            value: 0,
            color: `#${Math.floor(Math.random() * 16777215).toString(16)}`,
          };
        }
        dataMap[t.categoryName].value += t.amount;
      });

    return Object.values(dataMap).sort((a, b) => b.value - a.value);
  }, [filteredTransactions, filterType]);

  const handleDelete = (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus transaksi ini?')) {
      deleteTransaction(id);
    }
  };

  const handleEdit = (transaction: Transaction) => {
    setEditingTransaction(transaction);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingTransaction(null);
  };

  return (
    <div className="container mx-auto px-4 pt-8 pb-24">
      {/* Header */}
      <div className="mb-8 flex items-center gap-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-xl border-4 border-black bg-[var(--neo-primary)] text-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
          <Filter size={32} strokeWidth={2.5} />
        </div>
        <div>
          <h1 className="text-4xl font-black text-black uppercase tracking-tight">
            Laporan Keuangan
          </h1>
          <p className="text-lg font-bold text-black opacity-80 border-l-4 border-black pl-3 mt-1">Analisis detil transaksi Anda</p>
        </div>
      </div>

      {/* Filters */}
      <div className="neo-card mb-8 p-6 bg-[var(--neo-accent)]">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            <Filter size={20} className="text-black" strokeWidth={2.5} />
            <span className="text-sm font-black text-black uppercase">Filter:</span>
          </div>

          {/* Period filter */}
          <div className="relative">
            <select
              value={filterPeriod}
              onChange={(e) => setFilterPeriod(e.target.value as any)}
              className="appearance-none rounded-lg border-2 border-black bg-white pl-4 pr-10 py-2 text-sm font-bold text-black focus:outline-none focus:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer"
            >
              <option value="all">Semua Waktu</option>
              <option value="month">Bulan Ini</option>
              <option value="3months">3 Bulan Terakhir</option>
              <option value="6months">6 Bulan Terakhir</option>
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-black">
              <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" /></svg>
            </div>
          </div>

          {/* Type filter */}
          <div className="relative">
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as any)}
              className="appearance-none rounded-lg border-2 border-black bg-white pl-4 pr-10 py-2 text-sm font-bold text-black focus:outline-none focus:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer"
            >
              <option value="all">Semua Jenis</option>
              <option value="income">Pemasukan</option>
              <option value="expense">Pengeluaran</option>
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-black">
              <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" /></svg>
            </div>
          </div>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="mb-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {/* Income */}
        <div className="neo-card p-6 border-b-8 border-b-[var(--neo-success)] hover:translate-y-[-4px] hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] transition-all">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-sm font-black text-black uppercase">Pemasukan</span>
            <div className="p-1 bg-[var(--neo-success)] rounded border-2 border-black">
              <TrendingUp size={16} className="text-black" />
            </div>
          </div>
          <div className="text-2xl font-black text-black">
            <AnimatedValue
              value={stats.totalIncome}
              formatValue={formatCurrency}
              showTrend={true}
              className="text-black"
            />
          </div>
        </div>

        {/* Expense */}
        <div className="neo-card p-6 border-b-8 border-b-[var(--neo-error)] hover:translate-y-[-4px] hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] transition-all">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-sm font-black text-black uppercase">Pengeluaran</span>
            <div className="p-1 bg-[var(--neo-error)] rounded border-2 border-black text-white">
              <TrendingDown size={16} className="text-white" />
            </div>
          </div>
          <div className="text-2xl font-black text-black">
            <AnimatedValue
              value={stats.totalExpense}
              formatValue={formatCurrency}
              showTrend={true}
              className="text-black"
            />
          </div>
        </div>

        {/* Balance */}
        <div className="neo-card p-6 border-b-8 border-b-[var(--neo-warning)] hover:translate-y-[-4px] hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] transition-all">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-sm font-black text-black uppercase">Saldo</span>
            <div className="p-1 bg-[var(--neo-warning)] rounded border-2 border-black">
              <TrendingUp size={16} className="text-black" />
            </div>
          </div>
          <div className={`text-2xl font-black ${stats.balance >= 0 ? 'text-black' : 'text-red-600'}`}>
            <AnimatedValue
              value={stats.balance}
              formatValue={formatCurrency}
              showTrend={true}
              className="text-black"
            />
          </div>
        </div>

        {/* Transaction Count */}
        <div className="neo-card p-6 border-b-8 border-b-[var(--neo-secondary)] hover:translate-y-[-4px] hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] transition-all">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-sm font-black text-black uppercase">Total Transaksi</span>
            <div className="p-1 bg-[var(--neo-secondary)] rounded border-2 border-black text-white">
              <Filter size={16} className="text-white" />
            </div>
          </div>
          <p className="text-2xl font-black text-black">
            {stats.transactionCount}
          </p>
          <p className="text-xs font-bold text-black opacity-70 mt-1 uppercase decoration-2 underline">Transaksi tercatat</p>
        </div>
      </div>

      {/* Charts */}
      <div className="mb-8 grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* Monthly Trend Chart */}
        <div className="neo-card p-6">
          <h3 className="mb-6 text-xl font-black text-black uppercase border-b-4 border-black pb-2 inline-block">Tren Bulanan</h3>
          {monthlyData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart
                data={monthlyData}
                margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#000000" strokeOpacity={0.1} vertical={false} />
                <XAxis
                  dataKey="month"
                  stroke="#000000"
                  style={{ fontSize: '12px', fontWeight: '700' }}
                  tickLine={false}
                  axisLine={{ stroke: '#000000', strokeWidth: 2 }}
                />
                <YAxis
                  stroke="#000000"
                  style={{ fontSize: '12px', fontWeight: '700' }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => {
                    if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
                    if (value >= 1000) return `${(value / 1000).toFixed(0)}K`;
                    return value;
                  }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    border: '3px solid #000000',
                    borderRadius: '8px',
                    boxShadow: '4px 4px 0px 0px #000000',
                    padding: '12px 16px'
                  }}
                  labelStyle={{ fontWeight: '900', marginBottom: '8px', color: '#000000', textTransform: 'uppercase' }}
                  itemStyle={{ padding: '4px 0', fontWeight: '700', color: '#000000' }}
                  formatter={(value: number) => formatCurrency(value)}
                  cursor={{ stroke: '#000000', strokeWidth: 2, strokeDasharray: '5 5' }}
                />
                <Legend
                  wrapperStyle={{ paddingTop: '20px', fontWeight: '700', color: '#000000' }}
                  iconType="square"
                />
                <Line
                  type="linear"
                  dataKey="income"
                  stroke="#000000"
                  strokeWidth={3}
                  name="Pemasukan"
                  dot={{ fill: 'var(--neo-success)', strokeWidth: 2, r: 6, stroke: '#000000' }}
                  activeDot={{ r: 8, strokeWidth: 3, stroke: '#000000', fill: 'var(--neo-success)' }}
                />
                <Line
                  type="linear"
                  dataKey="expense"
                  stroke="#000000"
                  strokeWidth={3}
                  name="Pengeluaran"
                  dot={{ fill: 'var(--neo-error)', strokeWidth: 2, r: 6, stroke: '#000000' }}
                  activeDot={{ r: 8, strokeWidth: 3, stroke: '#000000', fill: 'var(--neo-error)' }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-[300px] items-center justify-center font-bold text-black opacity-50 border-2 border-dashed border-black rounded-xl">
              TIDAK ADA DATA
            </div>
          )}
        </div>

        {/* Category Breakdown */}
        <div className="neo-card p-6">
          <h3 className="mb-6 text-xl font-black text-black uppercase border-b-4 border-black pb-2 inline-block">Kategori</h3>
          {categoryData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  labelLine={{
                    stroke: '#000000',
                    strokeWidth: 2
                  }}
                  label={({ name, percent }) => `${name} ${((percent || 0) * 100).toFixed(0)}%`}
                  outerRadius={90}
                  innerRadius={0}
                  fill="#8884d8"
                  dataKey="value"
                  paddingAngle={0}
                >
                  {categoryData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={index % 2 === 0 ? 'var(--neo-primary)' : 'var(--neo-accent)'}
                      stroke="#000000"
                      strokeWidth={3}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    border: '3px solid #000000',
                    borderRadius: '8px',
                    boxShadow: '4px 4px 0px 0px #000000',
                    padding: '12px 16px'
                  }}
                  itemStyle={{ padding: '4px 0', fontWeight: '700', color: '#000000' }}
                  formatter={(value: number) => formatCurrency(value)}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-[300px] items-center justify-center font-bold text-black opacity-50 border-2 border-dashed border-black rounded-xl">
              TIDAK ADA DATA
            </div>
          )}
        </div>
      </div>

      {/* Transaction List */}
      <div className="neo-card p-6">
        <div className="mb-6 flex items-center justify-between border-b-4 border-black pb-4">
          <h3 className="text-xl font-black text-black uppercase">Daftar Transaksi</h3>
          <span className="bg-black text-white px-3 py-1 rounded-lg font-bold text-sm">
            {filteredTransactions.length} items
          </span>
        </div>

        {filteredTransactions.length === 0 ? (
          <div className="py-12 text-center font-bold text-black opacity-50 uppercase">
            Belum ada transaksi
          </div>
        ) : (
          <div className="space-y-3">
            {filteredTransactions.map((transaction) => (
              <div
                key={transaction.id}
                className="flex items-center justify-between rounded-xl border-2 border-black bg-white p-4 transition-all hover:translate-x-1 hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-lg border-2 border-black ${transaction.type === 'income'
                      ? 'bg-[var(--neo-success)]'
                      : 'bg-[var(--neo-error)]'
                      }`}
                  >
                    {transaction.type === 'income' ? (
                      <ArrowUpRight size={24} className="text-black" strokeWidth={3} />
                    ) : (
                      <ArrowDownRight size={24} className="text-white" strokeWidth={3} />
                    )}
                  </div>
                  <div>
                    <p className="font-black text-black text-lg">{transaction.categoryName}</p>
                    {transaction.description && (
                      <p className="text-sm font-bold text-black opacity-70 border-l-2 border-black pl-2">{transaction.description}</p>
                    )}
                    <p className="text-xs font-bold text-black mt-1 bg-gray-200 px-2 py-0.5 rounded border border-black inline-block">
                      {format(new Date(transaction.date), 'dd MMM yyyy', { locale: id })}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <p
                    className={`text-xl font-black ${transaction.type === 'income' ? 'text-[var(--neo-success)]' : 'text-[var(--neo-error)]'
                      } drop-shadow-[1px_1px_0px_rgba(0,0,0,1)]`}
                  >
                    {transaction.type === 'income' ? '+' : '-'}
                    {formatCurrency(transaction.amount)}
                  </p>
                  <button
                    onClick={() => handleEdit(transaction)}
                    className="flex h-10 w-10 items-center justify-center rounded-lg border-2 border-black bg-yellow-400 text-black transition-all hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-[2px]"
                    title="Edit Transaksi"
                  >
                    <Edit2 size={18} strokeWidth={3} />
                  </button>
                  <button
                    onClick={() => handleDelete(transaction.id)}
                    className="flex h-10 w-10 items-center justify-center rounded-lg border-2 border-black bg-[var(--neo-error)] text-white transition-all hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-[2px]"
                    title="Hapus Transaksi"
                  >
                    <Trash2 size={18} strokeWidth={3} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <TransactionModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        transactionToEdit={editingTransaction}
      />
    </div>
  );
}
