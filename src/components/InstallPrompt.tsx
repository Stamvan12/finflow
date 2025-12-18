'use client';

import { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';

export default function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showPrompt, setShowPrompt] = useState(false);

  useEffect(() => {
    // Check if already installed
    const isInstalled = window.matchMedia('(display-mode: standalone)').matches;
    const handler = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowPrompt(true);
    };

    window.addEventListener('beforeinstallprompt', handler);

    return () => {
      window.removeEventListener('beforeinstallprompt', handler);
    };
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setShowPrompt(false);
    }
  };

  if (!showPrompt) return null;

  return (
    <div className="fixed bottom-20 left-4 right-4 z-50 animate-neo-shake md:bottom-4 md:left-auto md:w-96">
      <div className="flex items-start justify-between rounded-xl border-3 border-black bg-white p-4 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
        <div className="flex gap-4">
          <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg border-2 border-black bg-[var(--neo-primary)] shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            <Download className="text-black" size={24} strokeWidth={3} />
          </div>
          <div>
            <h3 className="mb-1 font-black text-black">Install FinFlow</h3>
            <p className="mb-3 text-sm font-bold text-black opacity-80">
              Install aplikasi untuk akses lebih cepat dan offline mode!
            </p>
            <div className="flex gap-2">
              <button
                onClick={handleInstall}
                className="rounded-lg border-2 border-black bg-[var(--neo-success)] px-3 py-1.5 text-xs font-bold text-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-transform active:translate-y-[1px] active:shadow-none"
              >
                Install Sekarang
              </button>
              <button
                onClick={() => setShowPrompt(false)}
                className="rounded-lg border-2 border-black bg-white px-3 py-1.5 text-xs font-bold text-black hover:bg-gray-100"
              >
                Nanti Saja
              </button>
            </div>
          </div>
        </div>
        <button
          onClick={() => setShowPrompt(false)}
          className="text-black hover:bg-red-200 rounded p-1"
        >
          <X size={20} strokeWidth={3} />
        </button>
      </div>
    </div>
  );
}
