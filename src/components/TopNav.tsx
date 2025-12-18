'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LayoutDashboard, FileText, PiggyBank, Settings, LogOut } from 'lucide-react';
import { useFinanceStore } from '@/stores/financeStore';
import { useAuthStore } from '@/stores/authStore';
import { calculateTotals, formatCurrency } from '@/utils/helpers';
import AnimatedValue from './AnimatedValue';

const navItems = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Laporan', href: '/laporan', icon: FileText },
  { name: 'Budgeting', href: '/budgeting', icon: PiggyBank },
  { name: 'Pengaturan', href: '/pengaturan', icon: Settings },
];

export default function TopNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { transactions } = useFinanceStore();
  const { user, logout } = useAuthStore();
  const summary = calculateTotals(transactions);

  const handleLogout = () => {
    if (confirm('Apakah Anda yakin ingin logout?')) {
      logout();
      router.push('/login');
    }
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 hidden md:block">
      <div className="mx-4 mt-4 rounded-xl border-3 border-black bg-white shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <div className="flex items-center space-x-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg border-2 border-black bg-[#E2B714] shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6 text-black" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                </svg>
              </div>
              <span className="text-xl font-bold text-black uppercase tracking-tight">
                FinFlow
              </span>
            </div>

            {/* Navigation Items */}
            <div className="flex items-center space-x-2">
              {navItems.map((item) => {
                const isActive = pathname === item.href;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`flex items-center space-x-2 rounded-lg px-4 py-2 border-2 transition-all duration-200 ${isActive
                      ? 'bg-[var(--neo-primary)] text-black border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] -translate-y-[2px]'
                      : 'border-transparent text-black opacity-60 hover:opacity-100 hover:border-black hover:bg-[var(--neo-success)] hover:text-black hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
                      }`}
                  >
                    <Icon size={20} strokeWidth={2.5} />
                    <span className="font-bold">{item.name}</span>
                  </Link>
                );
              })}
            </div>

            {/* Balance Display & User Menu */}
            <div className="flex items-center gap-3">
              <div className="rounded-lg border-2 border-black bg-[var(--neo-card)] px-4 py-2 text-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                <p className="text-xs font-bold uppercase tracking-wider opacity-80">Saldo Total</p>
                <div className="text-lg font-black">
                  <AnimatedValue
                    value={summary.balance}
                    formatValue={formatCurrency}
                    showTrend={true}
                    className="text-black"
                  />
                </div>
              </div>

              {/* User Info & Logout */}
              <div className="flex items-center gap-2">
                <div className="text-right">
                  <p className="text-sm font-bold text-black border-b-2 border-black">{user?.user_metadata?.full_name || user?.email}</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex h-10 w-10 items-center justify-center rounded-lg border-2 border-black bg-[var(--neo-error)] text-white transition-all hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-[2px] active:translate-y-0 active:shadow-none"
                  title="Logout"
                >
                  <LogOut size={20} strokeWidth={2.5} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
