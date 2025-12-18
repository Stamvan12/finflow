import { Transaction } from '@/types';
import { startOfMonth, endOfMonth, startOfYear, endOfYear, subMonths } from 'date-fns';

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

export const formatDate = (date: Date): string => {
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
};

export const formatShortDate = (date: Date): string => {
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
  }).format(date);
};

export const calculateTotals = (transactions: Transaction[]) => {
  const now = new Date();
  const currentMonthStart = startOfMonth(now);
  const currentMonthEnd = endOfMonth(now);
  const lastMonthStart = startOfMonth(subMonths(now, 1));
  const lastMonthEnd = endOfMonth(subMonths(now, 1));

  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const thisMonthIncome = transactions
    .filter(
      (t) =>
        t.type === 'income' &&
        new Date(t.date) >= currentMonthStart &&
        new Date(t.date) <= currentMonthEnd
    )
    .reduce((sum, t) => sum + t.amount, 0);

  const thisMonthExpense = transactions
    .filter(
      (t) =>
        t.type === 'expense' &&
        new Date(t.date) >= currentMonthStart &&
        new Date(t.date) <= currentMonthEnd
    )
    .reduce((sum, t) => sum + t.amount, 0);

  const lastMonthIncome = transactions
    .filter(
      (t) =>
        t.type === 'income' &&
        new Date(t.date) >= lastMonthStart &&
        new Date(t.date) <= lastMonthEnd
    )
    .reduce((sum, t) => sum + t.amount, 0);

  const lastMonthExpense = transactions
    .filter(
      (t) =>
        t.type === 'expense' &&
        new Date(t.date) >= lastMonthStart &&
        new Date(t.date) <= lastMonthEnd
    )
    .reduce((sum, t) => sum + t.amount, 0);

  const balance = totalIncome - totalExpense;
  const lastMonthBalance = lastMonthIncome - lastMonthExpense;
  const growth = lastMonthBalance === 0 
    ? 0 
    : ((balance - lastMonthBalance) / Math.abs(lastMonthBalance)) * 100;

  return {
    totalIncome,
    totalExpense,
    balance,
    thisMonthIncome,
    thisMonthExpense,
    lastMonthIncome,
    lastMonthExpense,
    growth,
  };
};

export const groupTransactionsByDate = (transactions: Transaction[]) => {
  const grouped: Record<string, Transaction[]> = {};
  
  transactions.forEach((transaction) => {
    const dateKey = formatDate(new Date(transaction.date));
    if (!grouped[dateKey]) {
      grouped[dateKey] = [];
    }
    grouped[dateKey].push(transaction);
  });

  return grouped;
};
