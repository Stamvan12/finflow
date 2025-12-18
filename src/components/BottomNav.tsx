'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, FileText, PiggyBank, Settings } from 'lucide-react';

const navItems = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Laporan', href: '/laporan', icon: FileText },
  { name: 'Budget', href: '/budgeting', icon: PiggyBank },
  { name: 'Setting', href: '/pengaturan', icon: Settings },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 md:hidden">
      <div className="mx-4 mb-4 rounded-xl border-3 border-black bg-white shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
        <div className="flex items-center justify-around px-2 py-3">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex flex-col items-center space-y-1 rounded-lg px-4 py-2 transition-all duration-200 border-2 ${isActive
                  ? 'bg-[var(--neo-primary)] text-black border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] -translate-y-1'
                  : 'border-transparent text-black opacity-70 hover:opacity-100 hover:bg-[var(--neo-success)] hover:border-black hover:text-black'
                  }`}
              >
                <Icon size={22} strokeWidth={isActive ? 3 : 2} />
                <span className={`text-xs ${isActive ? 'font-black' : 'font-bold'}`}>
                  {item.name}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
