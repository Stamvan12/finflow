'use client';

import { useState, useEffect } from 'react';
import { X, Plus, Minus } from 'lucide-react';
import { useFinanceStore } from '@/stores/financeStore';
import { useAuthStore } from '@/stores/authStore';
import { Transaction, TransactionType } from '@/types';
import DynamicIcon from './DynamicIcon';
import toast from 'react-hot-toast';

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  transactionToEdit?: Transaction | null;
  initialData?: {
    amount?: number;
    date?: string;
    description?: string;
  } | null;
}

export default function TransactionModal({ isOpen, onClose, transactionToEdit, initialData }: TransactionModalProps) {
  const { categories, addTransaction, updateTransaction } = useFinanceStore();
  const { user } = useAuthStore();

  const [type, setType] = useState<TransactionType>('expense');
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  const isEditMode = !!transactionToEdit;

  useEffect(() => {
    if (isOpen) {
      if (isEditMode && transactionToEdit) {
        setType(transactionToEdit.type);
        setAmount(transactionToEdit.amount.toString());
        setCategoryId(transactionToEdit.category_id);
        setDescription(transactionToEdit.description || '');
        setDate(new Date(transactionToEdit.date).toISOString().split('T')[0]);
      } else if (initialData) {
        // Pre-fill from initialData (e.g. receipt scan)
        setType('expense'); // Default to expense for receipts
        setAmount(initialData.amount ? initialData.amount.toString() : '');
        setCategoryId(''); // User still needs to pick category
        setDescription(initialData.description || '');
        setDate(initialData.date || new Date().toISOString().split('T')[0]);
      } else {
        // Reset for new transaction
        setType('expense');
        setAmount('');
        setCategoryId('');
        setDescription('');
        setDate(new Date().toISOString().split('T')[0]);
      }
    }
  }, [isOpen, isEditMode, transactionToEdit, initialData]);

  const filteredCategories = categories.filter((c) => c.type === type);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!amount || !categoryId || !user) {
      toast.error('Please fill all required fields.');
      return;
    }

    const transactionData = {
      user_id: user.id,
      type,
      amount: parseFloat(amount),
      category_id: categoryId,
      description,
      date: new Date(date),
    };

    if (isEditMode && transactionToEdit) {
      await updateTransaction(transactionToEdit.id, transactionData);
    } else {
      await addTransaction(transactionData);
    }

    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose}></div>
      <div className="relative z-10 w-full max-w-md rounded-xl border-4 border-black bg-[var(--background)] p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] my-8 max-h-[90vh] overflow-y-auto">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-black text-black uppercase">{isEditMode ? 'Edit Transaction' : 'Add Transaction'}</h2>
          <button
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-lg border-2 border-black bg-white text-black transition-all hover:bg-red-200 hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
          >
            <X size={20} strokeWidth={3} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => { setType('income'); setCategoryId(''); }}
              className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-3 font-bold border-2 border-black transition-all ${type === 'income' ? 'bg-[var(--neo-success)] text-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] -translate-y-[2px]' : 'bg-white text-black opacity-60 hover:opacity-100 hover:bg-gray-100'}`}
            >
              <Plus size={20} strokeWidth={3} />
              Income
            </button>
            <button
              type="button"
              onClick={() => { setType('expense'); setCategoryId(''); }}
              className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-3 font-bold border-2 border-black transition-all ${type === 'expense' ? 'bg-[var(--neo-error)] text-white shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] -translate-y-[2px]' : 'bg-white text-black opacity-60 hover:opacity-100 hover:bg-gray-100'}`}
            >
              <Minus size={20} strokeWidth={3} />
              Expense
            </button>
          </div>

          <div>
            <label className="mb-2 block text-sm font-bold text-black uppercase">Amount *</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-black font-bold">Rp</span>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0"
                className="w-full rounded-lg border-2 border-black bg-white py-3 pl-12 pr-4 text-lg font-bold text-black placeholder-gray-400 focus:outline-none focus:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all"
                required
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-bold text-black uppercase">Category *</label>
            <div className="grid grid-cols-3 gap-2">
              {filteredCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategoryId(cat.id)}
                  className={`flex flex-col items-center justify-center gap-2 rounded-lg p-3 border-2 transition-all ${categoryId === cat.id ? 'bg-[var(--neo-primary)] text-black border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] -translate-y-[2px]' : 'bg-white text-black opacity-70 border-transparent hover:opacity-100 hover:border-black hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'}`}
                >
                  <DynamicIcon name={cat.icon} size={24} color={'#000000'} />
                  <span className="text-xs font-bold">{cat.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-bold text-black uppercase">Description</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g., Lunch"
              className="w-full rounded-lg border-2 border-black bg-white py-3 px-4 text-black font-medium placeholder-gray-400 focus:outline-none focus:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-bold text-black uppercase">Date *</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-lg border-2 border-black bg-white py-3 px-4 text-black font-medium focus:outline-none focus:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-lg border-2 border-black bg-[var(--neo-success)] py-4 font-black text-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all hover:-translate-y-[2px] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:translate-y-0 active:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] uppercase tracking-wide"
          >
            {isEditMode ? 'Update Transaction' : 'Save Transaction'}
          </button>
        </form>
      </div>
    </div>
  );
}
