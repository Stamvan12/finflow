'use client';

import { ReactNode } from 'react';

interface NatureBackgroundProps {
  children: ReactNode;
}

export default function NatureBackground({ children }: NatureBackgroundProps) {
  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Animated nature elements */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        {/* Floating leaves */}
        <div className="absolute left-[10%] top-[20%] text-6xl opacity-20 animate-float" style={{ animationDelay: '0s' }}>
          🍃
        </div>
        <div className="absolute right-[15%] top-[40%] text-5xl opacity-15 animate-float" style={{ animationDelay: '2s' }}>
          🌿
        </div>
        <div className="absolute left-[20%] bottom-[30%] text-7xl opacity-10 animate-float" style={{ animationDelay: '4s' }}>
          🌱
        </div>
        <div className="absolute right-[25%] bottom-[20%] text-6xl opacity-20 animate-float" style={{ animationDelay: '1s' }}>
          🍂
        </div>
        <div className="absolute left-[70%] top-[15%] text-5xl opacity-15 animate-float" style={{ animationDelay: '3s' }}>
          🌾
        </div>
        <div className="absolute right-[60%] top-[60%] text-4xl opacity-10 animate-float" style={{ animationDelay: '5s' }}>
          🌿
        </div>

        {/* Gradient orbs */}
        <div className="absolute -left-20 -top-20 h-64 w-64 rounded-full bg-green-200/30 blur-3xl"></div>
        <div className="absolute -right-20 top-40 h-80 w-80 rounded-full bg-emerald-200/20 blur-3xl"></div>
        <div className="absolute bottom-20 left-1/3 h-72 w-72 rounded-full bg-teal-200/25 blur-3xl"></div>
        <div className="absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-green-300/20 blur-3xl"></div>
      </div>

      {/* Content */}
      <div className="relative z-10">{children}</div>
    </div>
  );
}
