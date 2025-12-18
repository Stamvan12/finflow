import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuthStore } from '@/stores/authStore';
import { useFinanceStore } from '@/stores/financeStore';

const publicRoutes = ['/login', '/signup', '/forgot-password'];

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isAuthenticated, isLoading, initialize } = useAuthStore();
  const { fetchInitialData } = useFinanceStore();

  useEffect(() => {
    initialize();
  }, [initialize]);

  useEffect(() => {
    if (isLoading) return;

    const isPublicRoute = publicRoutes.includes(pathname);

    if (isAuthenticated && user) {
      fetchInitialData(user.id);
      if (isPublicRoute) {
        router.push('/');
      }
    } else if (!isAuthenticated && !isPublicRoute) {
      router.push('/login');
    }
  }, [isAuthenticated, isLoading, pathname, router, user, fetchInitialData]);

  if (isLoading || (!isAuthenticated && !publicRoutes.includes(pathname))) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--background)]">
        <div className="text-center">
          <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-black border-t-emerald-500 mx-auto"></div>
          <p className="font-bold text-black uppercase">Loading Data...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
