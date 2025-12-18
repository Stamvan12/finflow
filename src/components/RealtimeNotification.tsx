'use client';

import { useEffect, useState } from 'react';
import { useFinanceStore } from '@/stores/financeStore';
import { TrendingUp, TrendingDown, X, Bell } from 'lucide-react';
import { formatCurrency } from '@/utils/helpers';

interface Notification {
  id: string;
  type: 'income' | 'expense';
  amount: number;
  message: string;
}

export default function RealtimeNotification() {
  const { transactions } = useFinanceStore();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [previousTransactionCount, setPreviousTransactionCount] = useState(0);

  useEffect(() => {
    // Detect new transaction
    if (transactions.length > previousTransactionCount && previousTransactionCount > 0) {
      const latestTransaction = transactions[0];

      const notification: Notification = {
        id: Date.now().toString(),
        type: latestTransaction.type,
        amount: latestTransaction.amount,
        message: latestTransaction.type === 'income'
          ? `Pemasukan ${formatCurrency(latestTransaction.amount)} ditambahkan!`
          : `Pengeluaran ${formatCurrency(latestTransaction.amount)} dicatat!`,
      };

      setNotifications((prev) => [...prev, notification]);

      // Auto remove notification after 5 seconds
      setTimeout(() => {
        setNotifications((prev) => prev.filter((n) => n.id !== notification.id));
      }, 5000);
    }

    setPreviousTransactionCount(transactions.length);
  }, [transactions, previousTransactionCount]);

  const removeNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  if (notifications.length === 0) return null;

  return (
    <div className="fixed right-4 top-24 z-50 space-y-2 md:top-28">
      {notifications.map((notification) => (
        <div
          key={notification.id}
          className="flex w-80 items-start justify-between rounded-xl border-3 border-black bg-white p-4 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] animate-neo-shake"
        >
          <div className="flex gap-3">
            <div
              className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] ${notification.type === 'income'
                  ? 'bg-[var(--neo-success)] text-black'
                  : 'bg-[var(--neo-error)] text-white'
                }`}
            >
              {notification.type === 'income' ? (
                <TrendingUp size={20} strokeWidth={3} />
              ) : (
                <TrendingDown size={20} strokeWidth={3} />
              )}
            </div>
            <div>
              <p className="text-sm font-black text-black">
                {notification.type === 'income' ? 'Pemasukan!' : 'Pengeluaran!'}
              </p>
              <p className="text-xs font-bold text-black opacity-80 border-l-2 border-black pl-2 mt-1">
                {notification.message}
              </p>
            </div>
          </div>
          <button
            onClick={() => removeNotification(notification.id)}
            className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg border-2 border-black hover:bg-red-200 transition-colors"
          >
            <X size={16} strokeWidth={3} />
          </button>
        </div>
      ))}
    </div>
  );
}
