export type TransactionType = 'income' | 'expense';

export interface Category {
  id: string;
  user_id: string;
  name: string;
  type: TransactionType;
  icon: string;
  color: string;
}

export interface Transaction {
  id:string;
  user_id: string;
  type: TransactionType;
  amount: number;
  category_id: string;
  categoryName: string;
  description: string;
  date: Date;
  createdAt: Date;
}

export interface Budget {
  id: string;
  user_id: string;
  category_id: string;
  categoryName: string;
  amount: number;
  spent: number;
  period: 'daily' | 'weekly' | 'monthly' | 'yearly';
  startDate: Date;
  endDate: Date;
}

export interface FinancialSummary {
  totalIncome: number;
  totalExpense: number;
  balance: number;
  thisMonthIncome: number;
  thisMonthExpense: number;
  lastMonthIncome: number;
  lastMonthExpense: number;
  growth: number;
}
