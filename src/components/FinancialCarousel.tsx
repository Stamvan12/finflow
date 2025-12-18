'use client';

import { useCallback, useEffect, useState } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import { Wallet, ArrowUpCircle, ArrowDownCircle, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { formatCurrency } from '@/utils/helpers';
import AnimatedValue from './AnimatedValue';

interface CarouselItem {
  id: number;
  title: string;
  amount: number;
  icon: React.ReactNode;
  color: string;
  bgGradient: string;
  subtitle?: string;
  trend?: number;
}

interface FinancialCarouselProps {
  balance: number;
  totalIncome: number;
  totalExpense: number;
  thisMonthIncome: number;
  thisMonthExpense: number;
  growth: number;
}

export default function FinancialCarousel({
  balance,
  totalIncome,
  totalExpense,
  thisMonthIncome,
  thisMonthExpense,
  growth,
}: FinancialCarouselProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, align: 'center' });
  const [selectedIndex, setSelectedIndex] = useState(0);

  const items: CarouselItem[] = [
    {
      id: 1,
      title: 'Saldo Total',
      amount: balance,
      icon: <Wallet size={32} />,
      color: 'from-blue-400 to-cyan-500',
      bgGradient: 'from-blue-50/80 to-cyan-50/80',
      subtitle: 'Total Aset Anda',
      trend: growth,
    },
    {
      id: 2,
      title: 'Pemasukan Bulan Ini',
      amount: thisMonthIncome,
      icon: <ArrowUpCircle size={32} />,
      color: 'from-green-400 to-emerald-500',
      bgGradient: 'from-green-50/80 to-emerald-50/80',
      subtitle: 'Income',
    },
    {
      id: 3,
      title: 'Pengeluaran Bulan Ini',
      amount: thisMonthExpense,
      icon: <ArrowDownCircle size={32} />,
      color: 'from-red-400 to-rose-500',
      bgGradient: 'from-red-50/80 to-rose-50/80',
      subtitle: 'Expense',
    },
    {
      id: 4,
      title: 'Total Pemasukan',
      amount: totalIncome,
      icon: <ArrowUpRight size={32} />,
      color: 'from-purple-400 to-pink-500',
      bgGradient: 'from-purple-50/80 to-pink-50/80',
      subtitle: 'Sepanjang Waktu',
    },
    {
      id: 5,
      title: 'Total Pengeluaran',
      amount: totalExpense,
      icon: <ArrowDownRight size={32} />,
      color: 'from-orange-400 to-amber-500',
      bgGradient: 'from-orange-50/80 to-amber-50/80',
      subtitle: 'Sepanjang Waktu',
    },
  ];

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on('select', onSelect);

    // Auto scroll
    const autoScroll = setInterval(() => {
      emblaApi.scrollNext();
    }, 5000);

    return () => {
      clearInterval(autoScroll);
      emblaApi.off('select', onSelect);
    };
  }, [emblaApi, onSelect]);

  return (
    <div className="relative">
      <div className="overflow-hidden" ref={emblaRef}>
        <div className="flex">
          {items.map((item) => (
            <div key={item.id} className="min-w-0 flex-[0_0_100%] px-2 md:flex-[0_0_50%] lg:flex-[0_0_33.33%]">
              <div className={`relative overflow-hidden rounded-xl border-3 border-black bg-white p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]`}>
                {/* Background Solid Color instead of Gradient */}
                <div className={`absolute inset-0 opacity-10 ${item.id === 1 ? 'bg-blue-500' :
                  item.id === 2 ? 'bg-[#2EC4B6]' :
                    item.id === 3 ? 'bg-[#FF3333]' :
                      item.id === 4 ? 'bg-[#6C5CE7]' : 'bg-[#FF9F1C]'
                  }`}></div>

                {/* Content */}
                <div className="relative z-10">
                  <div className="mb-4 flex items-center justify-between">
                    <div className={`flex h-14 w-14 items-center justify-center rounded-lg border-2 border-black text-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] ${item.id === 1 ? 'bg-blue-300' :
                      item.id === 2 ? 'bg-green-300' :
                        item.id === 3 ? 'bg-red-300' :
                          item.id === 4 ? 'bg-purple-300' : 'bg-orange-300'
                      }`}>
                      {item.icon}
                    </div>
                    {item.trend !== undefined && item.trend !== 0 && (
                      <div className={`flex items-center space-x-1 rounded-md border-2 border-black px-3 py-1 text-xs font-bold shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] ${item.trend > 0 ? 'bg-[#2EC4B6] text-black' : 'bg-[#FF3333] text-white'
                        }`}>
                        <span>{item.trend > 0 ? '+' : ''}{item.trend.toFixed(1)}%</span>
                      </div>
                    )}
                  </div>

                  <p className="mb-1 text-sm font-bold text-black uppercase tracking-wider">{item.title}</p>
                  <div className="mb-2 text-2xl font-black text-black md:text-3xl">
                    <AnimatedValue
                      value={item.amount}
                      formatValue={formatCurrency}
                      showTrend={true}
                    />
                  </div>
                  {item.subtitle && (
                    <p className="text-xs font-black text-black border-t-2 border-black pt-1 mt-1 inline-block">
                      {item.subtitle}
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Dots indicator */}
      <div className="mt-6 flex justify-center space-x-2">
        {items.map((_, index) => (
          <button
            key={index}
            className={`h-3 rounded-none border-2 border-black transition-all duration-300 ${index === selectedIndex
              ? 'w-8 bg-black shadow-[2px_2px_0px_0px_rgba(0,0,0,0.5)]'
              : 'w-3 bg-white hover:bg-gray-200'
              }`}
            onClick={() => emblaApi?.scrollTo(index)}
          />
        ))}
      </div>
    </div>
  );
}
