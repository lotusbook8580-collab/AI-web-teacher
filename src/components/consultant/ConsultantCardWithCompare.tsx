'use client';

import { Consultant } from '@/types';
import { ConsultantCard } from './ConsultantCard';

interface Props {
  consultant: Consultant;
  isComparing: boolean;
  isFull: boolean;
  onToggle: (id: string) => void;
}

export function ConsultantCardWithCompare({ consultant, isComparing, isFull, onToggle }: Props) {
  return (
    <div className="relative">
      <ConsultantCard consultant={consultant} />
      <button
        onClick={() => onToggle(consultant.id)}
        disabled={!isComparing && isFull}
        className={`absolute bottom-4 right-4 text-xs font-semibold px-2.5 py-1 rounded-lg border transition-all ${
          isComparing
            ? 'bg-blue-600 text-white border-blue-600'
            : isFull
            ? 'bg-slate-100 text-slate-300 border-slate-100 cursor-not-allowed'
            : 'bg-white text-slate-500 border-slate-200 hover:border-blue-300 hover:text-blue-600'
        }`}
      >
        {isComparing ? '✓ 比較中' : '比較に追加'}
      </button>
    </div>
  );
}
