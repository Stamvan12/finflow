import { create } from 'zustand';
import { supabase } from '@/lib/supabase';
import { Transaction, Category, Budget } from '@/types';
import toast from 'react-hot-toast';
import { startOfMonth, endOfMonth, startOfWeek, endOfWeek, startOfDay, endOfDay, addWeeks, addMonths, addYears } from 'date-fns';

interface FinanceState {
  transactions: Transaction[];
  categories: Category[];
  budgets: Budget[];
  isLoading: boolean;
  fetchInitialData: (userId: string) => Promise<void>;
  addTransaction: (transaction: Omit<Transaction, 'id' | 'createdAt' | 'user_id' | 'categoryName'>) => Promise<void>;
  updateTransaction: (id: string, transaction: Partial<Omit<Transaction, 'id' | 'createdAt' | 'user_id'>>) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  addCategory: (category: Omit<Category, 'id' | 'user_id'>) => Promise<void>;
  updateCategory: (id: string, category: Partial<Omit<Category, 'id' | 'user_id'>>) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  addBudget: (budget: Omit<Budget, 'id' | 'user_id' | 'categoryName' | 'spent' | 'startDate' | 'endDate'>) => Promise<void>;
  updateBudget: (id: string, budget: Partial<Omit<Budget, 'id' | 'user_id'>>) => Promise<void>;
  deleteBudget: (id: string) => Promise<void>;
}

export const useFinanceStore = create<FinanceState>((set, get) => ({
  transactions: [],
  categories: [],
  budgets: [],
  isLoading: true,

  fetchInitialData: async (userId: string) => {
    set({ isLoading: true });
    try {
      const [
        { data: transactions, error: tError },
        { data: categories, error: cError },
        { data: budgets, error: bError },
      ] = await Promise.all([
        supabase.from('transactions').select('*').eq('user_id', userId).order('date', { ascending: false }),
        supabase.from('categories').select('*').eq('user_id', userId),
        supabase.from('budgets').select('*').eq('user_id', userId),
      ]);

      if (tError) throw new Error(`Failed to fetch transactions: ${tError.message}`);
      if (cError) throw new Error(`Failed to fetch categories: ${cError.message}`);
      if (bError) throw new Error(`Failed to fetch budgets: ${bError.message}`);
      
      set({
        transactions: transactions || [],
        categories: categories || [],
        budgets: budgets || [],
      });
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      set({ isLoading: false });
    }
  },

  addTransaction: async (transaction) => {
    const { categories } = get();
    const category = categories.find((c) => c.id === transaction.category_id);

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      toast.error('User not authenticated.');
      return;
    }
    
    const newTransaction = {
      ...transaction,
      user_id: user.id,
      categoryName: category?.name || 'Uncategorized',
      createdAt: new Date().toISOString(), // Ensure createdAt is set
    };

    const { data, error } = await supabase.from('transactions').insert(newTransaction).select().single();

    if (error) {
      toast.error(`Error adding transaction: ${error.message}`);
      return;
    }

    if (data) {
      set((state) => ({
        transactions: [data, ...state.transactions],
      }));
      toast.success('Transaction added successfully!');
    }
  },

  updateTransaction: async (id, transactionUpdate) => {
    const { categories } = get();
    let updatedTransactionData = { ...transactionUpdate };

    // If category_id is changed, update categoryName as well
    if (transactionUpdate.category_id) {
      const category = categories.find((c) => c.id === transactionUpdate.category_id);
      updatedTransactionData.categoryName = category?.name || 'Uncategorized';
    }

    const { data, error } = await supabase.from('transactions').update(updatedTransactionData).eq('id', id).select().single();

    if (error) {
      toast.error(`Error updating transaction: ${error.message}`);
      return;
    }

    if (data) {
      set((state) => ({
        transactions: state.transactions.map((t) => (t.id === id ? data : t)),
      }));
      toast.success('Transaction updated successfully!');
    }
  },

  deleteTransaction: async (id) => {
    const { error } = await supabase.from('transactions').delete().eq('id', id);

    if (error) {
      toast.error(`Error deleting transaction: ${error.message}`);
      return;
    }

    set((state) => ({
      transactions: state.transactions.filter((t) => t.id !== id),
    }));
    toast.success('Transaction deleted successfully!');
  },
  
  // Similar async operations for categories and budgets
  addCategory: async (category) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      toast.error('User not authenticated.');
      return;
    }
    const newCategory = {
      ...category,
      user_id: user.id,
    };
    const { data, error } = await supabase.from('categories').insert(newCategory).select().single();
    if (error) { toast.error(error.message); return; }
    if (data) {
      set(state => ({ categories: [...state.categories, data] }));
      toast.success('Category added!');
    }
  },

  updateCategory: async (id, category) => {
    const { data, error } = await supabase.from('categories').update(category).eq('id', id).select().single();
    if (error) { toast.error(error.message); return; }
    if (data) {
      set(state => ({ categories: state.categories.map(c => c.id === id ? data : c) }));
      toast.success('Category updated!');
    }
  },

  deleteCategory: async (id) => {
    const { error } = await supabase.from('categories').delete().eq('id', id);
    if (error) { toast.error(error.message); return; }
    set(state => ({ categories: state.categories.filter(c => c.id !== id) }));
    toast.success('Category deleted!');
  },

  addBudget: async (budget) => {
    const { categories } = get();
    const category = categories.find(c => c.id === budget.category_id);

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      toast.error('User not authenticated.');
      return;
    }

    const now = new Date();
    let startDate = now;
    let endDate = now;

    // Calculate period dates
    if (budget.period === 'daily') {
      startDate = startOfDay(now);
      endDate = endOfDay(now);
    } else if (budget.period === 'weekly') {
      startDate = startOfWeek(now);
      endDate = addWeeks(startDate, 1);
    } else if (budget.period === 'monthly') {
      startDate = startOfMonth(now);
      endDate = addMonths(startDate, 1);
    } else if (budget.period === 'yearly') {
      startDate = new Date(now.getFullYear(), 0, 1);
      endDate = addYears(startDate, 1);
    }

    const newBudget = {
      ...budget,
      user_id: user.id,
      categoryName: category?.name || 'Uncategorized',
      startDate,
      endDate,
    }
    const { data, error } = await supabase.from('budgets').insert(newBudget).select().single();
    if (error) { toast.error(error.message); return; }
    if (data) {
      set(state => ({ budgets: [...state.budgets, data] }));
      toast.success('Budget added!');
    }
  },

  updateBudget: async (id, budget) => {
    const { data, error } = await supabase.from('budgets').update(budget).eq('id', id).select().single();
    if (error) { toast.error(error.message); return; }
    if (data) {
      set(state => ({ budgets: state.budgets.map(b => b.id === id ? data : b) }));
      toast.success('Budget updated!');
    }
  },
  
  deleteBudget: async (id) => {
    const { error } = await supabase.from('budgets').delete().eq('id', id);
    if (error) { toast.error(error.message); return; }
    set(state => ({ budgets: state.budgets.filter(b => b.id !== id) }));
    toast.success('Budget deleted!');
  }
}));
