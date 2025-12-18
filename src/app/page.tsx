'use client';

import { useState } from 'react';
import { Plus, ArrowUpRight, ArrowDownRight, Calendar } from 'lucide-react';
import { useFinanceStore } from '@/stores/financeStore';
import { calculateTotals, formatCurrency, formatShortDate, groupTransactionsByDate } from '@/utils/helpers';
import FinancialCarousel from '@/components/FinancialCarousel';
import TransactionModal from '@/components/TransactionModal';
import AnimatedValue from '@/components/AnimatedValue';

import ScanReceiptButton from '@/components/ScanReceiptButton';
import { parseReceiptText, ReceiptData } from '@/utils/receiptParser';
import toast from 'react-hot-toast';

export default function Dashboard() {
  const { transactions } = useFinanceStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  // State matches TransactionModal initialData shape
  const [modalInitialData, setModalInitialData] = useState<{
    amount?: number;
    date?: string;
    description?: string;
  } | null>(null);

  const summary = calculateTotals(transactions);
  const recentTransactions = transactions.slice(0, 10);
  const groupedTransactions = groupTransactionsByDate(recentTransactions);

  const handleScanComplete = (text: string) => {
    const data = parseReceiptText(text);
    console.log('Parsed Receipt:', data);

    if (data.amount || data.date) {
      setModalInitialData({
        amount: data.amount,
        date: data.date,
        description: data.merchant || 'Belanja',
      });
      setIsModalOpen(true);
      toast.success('Struk berhasil dipindai! Silakan cek detailnya.');
    } else {
      toast.error('Gagal mengenali data dari struk. Silakan input manual.');
      setIsModalOpen(true); // Still open scanning manual
    }
  };

  const handleOpenManual = () => {
    setModalInitialData(null);
    setIsModalOpen(true);
  };

  return (
    <div className="container mx-auto px-4 pt-8">
      {/* Welcome Section */}
      <div className="mb-8 flex items-center gap-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-lg border-[3px] border-black bg-[var(--neo-primary)] text-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
          <svg viewBox="0 0 24 24" fill="none" className="h-8 w-8" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </svg>
        </div>
        <div>
          <h1 className="mb-1 text-3xl font-black text-black uppercase tracking-tight md:text-4xl">
            Selamat Datang!
          </h1>
          <p className="text-sm font-black text-black uppercase tracking-wide">Kelola keuangan Anda dengan gaya</p>
        </div>
      </div>

      {/* Carousel Section */}
      <div className="mb-10">
        <FinancialCarousel
          balance={summary.balance}
          totalIncome={summary.totalIncome}
          totalExpense={summary.totalExpense}
          thisMonthIncome={summary.thisMonthIncome}
          thisMonthExpense={summary.thisMonthExpense}
          growth={summary.growth}
        />
      </div>

      {/* Quick Actions */}
      <div className="mb-10">
        <h2 className="mb-4 text-2xl font-black text-black uppercase">Quick Actions</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {/* Add Transaction Button */}
          <button
            onClick={handleOpenManual}
            className="group flex items-center justify-between rounded-xl border-[3px] border-black bg-white p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:bg-[var(--neo-success)]"
          >
            <div className="flex items-center space-x-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg border-2 border-black bg-white text-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] group-hover:bg-black group-hover:text-white transition-colors">
                <Plus size={24} strokeWidth={3} />
              </div>
              <div className="text-left">
                <p className="font-bold text-black text-lg">Tambah Transaksi</p>
                <p className="text-xs font-black text-black uppercase border-t-2 border-black pt-1 mt-1">Input Manual</p>
              </div>
            </div>
            <ArrowUpRight className="text-black transition-transform group-hover:translate-x-1" strokeWidth={3} />
          </button>

          {/* Scan Receipt Button - Replaces one of the statistic cards or added as new */}
          <div className="flex flex-col gap-2">
            <ScanReceiptButton
              onScanStart={() => toast.loading('Memproses struk...', { id: 'scan-toast' })}
              onScanComplete={(text) => {
                toast.dismiss('scan-toast');
                handleScanComplete(text);
              }}
              onScanError={(err) => {
                toast.dismiss('scan-toast');
                toast.error(err);
              }}
            />
            {/* Disclaimer */}
            <p className="text-xs font-black text-black text-center bg-[var(--neo-warning)] border-2 border-black p-1 rounded-md shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
              *Pastikan foto terang & jelas
            </p>
          </div>

          {/* This Month Income */}
          <div className="rounded-xl border-[3px] border-black bg-white p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
            <div className="mb-2">
              <span className="text-sm font-black text-black uppercase decoration-2 underline underline-offset-2">Pemasukan Bulan Ini</span>
            </div>
            <div className="text-2xl font-black text-black">
              <AnimatedValue
                value={summary.thisMonthIncome}
                formatValue={formatCurrency}
                showTrend={true}
              />
            </div>
          </div>

          {/* This Month Expense */}
          <div className="rounded-xl border-[3px] border-black bg-white p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
            <div className="mb-2">
              <span className="text-sm font-black text-black uppercase decoration-2 underline underline-offset-2">Pengeluaran Bulan Ini</span>
            </div>
            <div className="text-2xl font-black text-black">
              <AnimatedValue
                value={summary.thisMonthExpense}
                formatValue={formatCurrency}
                showTrend={true}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="mb-24 md:mb-10">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-2xl font-black text-black uppercase">Transaksi Terbaru</h2>
          <a href="/laporan" className="flex items-center gap-1 text-sm font-bold text-black hover:underline border-2 border-transparent hover:border-black px-2 py-1 rounded-lg hover:bg-[var(--neo-warning)] transition-all">
            Lihat Semua →
          </a>
        </div>

        {Object.keys(groupedTransactions).length === 0 ? (
          <div className="rounded-xl border-[3px] border-black bg-white p-12 text-center shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
            <div className="mb-4 flex justify-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full border-[3px] border-black bg-[var(--neo-warning)] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                <svg viewBox="0 0 24 24" fill="none" className="h-10 w-10 text-black" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                  <line x1="16" y1="13" x2="8" y2="13" />
                  <line x1="16" y1="17" x2="8" y2="17" />
                  <polyline points="10 9 9 9 8 9" />
                </svg>
              </div>
            </div>
            <h3 className="mb-2 text-xl font-black text-black">
              Belum ada transaksi
            </h3>
            <p className="mb-6 font-medium text-gray-600">
              Mulai catat transaksi pertama Anda
            </p>
            <button
              onClick={handleOpenManual}
              className="inline-flex items-center gap-2 rounded-lg border-2 border-black bg-[var(--neo-success)] px-6 py-3 font-bold text-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all hover:-translate-y-[2px] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:translate-y-0 active:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] uppercase"
            >
              <Plus size={20} strokeWidth={3} />
              Tambah Transaksi
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {Object.entries(groupedTransactions).map(([date, trans]) => (
              <div key={date} className="rounded-xl border-[3px] border-black bg-white p-4 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:-translate-x-[2px] hover:-translate-y-[2px] hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] transition-all">
                <div className="mb-3 flex items-center gap-2 text-sm font-black text-black uppercase tracking-wide border-b-2 border-black pb-2">
                  <Calendar size={16} strokeWidth={2.5} />
                  {date}
                </div>
                <div className="space-y-3">
                  {trans.map((transaction) => (
                    <div
                      key={transaction.id}
                      className="flex items-center justify-between rounded-lg border-2 border-gray-200 bg-gray-50 p-3 transition-colors hover:border-black hover:bg-white"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-10 w-10 items-center justify-center rounded-lg border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] ${transaction.type === 'income'
                            ? 'bg-[var(--neo-success)] text-black'
                            : 'bg-[var(--neo-error)] text-white'
                            }`}
                        >
                          {transaction.type === 'income' ? (
                            <ArrowUpRight size={20} strokeWidth={3} />
                          ) : (
                            <ArrowDownRight size={20} strokeWidth={3} />
                          )}
                        </div>
                        <div>
                          <p className="font-bold text-black">
                            {transaction.categoryName}
                          </p>
                          {transaction.description && (
                            <p className="text-xs font-bold text-black border-l-2 border-black pl-2">
                              {transaction.description}
                            </p>
                          )}
                        </div>
                      </div>
                      <p
                        className={`text-lg font-black ${transaction.type === 'income'
                          ? 'text-[var(--neo-success)]'
                          : 'text-[var(--neo-error)]'
                          }`}
                      >
                        {transaction.type === 'income' ? '+' : '-'}
                        {formatCurrency(transaction.amount)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Transaction Modal */}
      <TransactionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialData={modalInitialData}
      />
    </div>
  );
}
