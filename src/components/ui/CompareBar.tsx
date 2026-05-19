'use client';

import Link from 'next/link';
import { Consultant } from '@/types';

interface Props {
  list: string[];
  consultants: Consultant[];
  onClear: () => void;
}

export function CompareBar({ list, consultants, onClear }: Props) {
  if (list.length < 1) return null;

  const selected = list.map((id) => consultants.find((c) => c.id === id)).filter(Boolean) as Consultant[];
  const compareUrl = `/compare?ids=${list.join(',')}`;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-slate-900 text-white shadow-2xl border-t border-slate-700">
      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center gap-3">
        <div className="flex-1 flex items-center gap-2 overflow-x-auto">
          <span className="text-slate-400 text-xs font-semibold whitespace-nowrap flex-shrink-0">
            比較中 {list.length}/3
          </span>
          {selected.map((c) => (
            <div key={c.id} className="flex items-center gap-1.5 bg-slate-800 rounded-lg px-3 py-1.5 flex-shrink-0">
              <div className={`w-5 h-5 rounded-md ${c.avatarColor} flex items-center justify-center text-xs font-bold`}>
                {c.initials}
              </div>
              <span className="text-sm font-medium whitespace-nowrap">{c.name}</span>
            </div>
          ))}
          {list.length < 3 && (
            <span className="text-slate-500 text-xs whitespace-nowrap flex-shrink-0">
              あと{3 - list.length}名追加できます
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            onClick={onClear}
            className="text-slate-400 hover:text-white text-xs font-medium transition-colors px-2"
          >
            リセット
          </button>
          <Link
            href={compareUrl}
            className={`font-bold text-sm px-5 py-2.5 rounded-xl transition-colors ${
              list.length >= 2
                ? 'bg-blue-500 hover:bg-blue-400 text-white'
                : 'bg-slate-700 text-slate-400 cursor-not-allowed pointer-events-none'
            }`}
          >
            比較する ({list.length})
          </Link>
        </div>
      </div>
    </div>
  );
}
