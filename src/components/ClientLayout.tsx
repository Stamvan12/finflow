'use client';

import { usePathname } from 'next/navigation';
import TopNav from "@/components/TopNav";
import BottomNav from "@/components/BottomNav";
import NatureBackground from "@/components/NatureBackground";
import PWARegister from "@/components/PWARegister";
import InstallPrompt from "@/components/InstallPrompt";
import RealtimeNotification from "@/components/RealtimeNotification";
import AuthGuard from "@/components/AuthGuard";

const publicRoutes = ['/login', '/signup', '/forgot-password'];

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isPublicRoute = publicRoutes.includes(pathname);

  return (
    <AuthGuard>
      <PWARegister />
      <InstallPrompt />
      {!isPublicRoute && <RealtimeNotification />}
      <div className="min-h-screen bg-[var(--background)]">
        {!isPublicRoute && <TopNav />}
        <main className={isPublicRoute ? '' : 'pb-24 pt-24 md:pb-8 md:pt-28'}>
          {children}
        </main>
        {!isPublicRoute && <BottomNav />}
      </div>
    </AuthGuard>
  );
}
