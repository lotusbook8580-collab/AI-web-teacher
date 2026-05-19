'use client';

import Link from 'next/link';
import { Consultant } from '@/types';

interface Props {
  consultant: Consultant;
}

export function MobileStickyBooking({ consultant }: Props) {
  const minPrice = Math.min(...consultant.menus.map((m) => m.price));
  const btnClass = consultant.level === 'beginner'
    ? 'bg-blue-600 hover:bg-blue-700'
    : 'bg-violet-600 hover:bg-violet-700';

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 lg:hidden bg-white border-t border-slate-100 px-4 py-3 shadow-lg">
      <div className="flex items-center gap-3 max-w-lg mx-auto">
        <div className="flex-1 min-w-0">
          <div className="text-xs text-slate-400 truncate">{consultant.name}</div>
          <div className="text-sm font-bold text-slate-800">
            ¥{minPrice.toLocaleString()}<span className="text-xs text-slate-400 font-normal">〜 / 30分</span>
          </div>
        </div>
        <div className="flex gap-2 flex-shrink-0">
          <Link
            href={`/review/${consultant.id}`}
            className="border-2 border-slate-200 text-slate-500 font-semibold px-3 py-2.5 rounded-xl text-sm hover:bg-slate-50 transition-colors"
          >
            ⭐ レビュー
          </Link>
          <Link
            href={`/booking/${consultant.id}`}
            className={`${btnClass} text-white font-bold px-5 py-2.5 rounded-xl text-sm transition-colors`}
          >
            予約する
          </Link>
        </div>
      </div>
    </div>
  );
}
