'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Consultant } from '@/types';

type ApprovalStatus = 'approved' | 'pending' | 'rejected';

interface ConsultantWithStatus extends Consultant {
  approvalStatus: ApprovalStatus;
  appliedDate: string;
}

const STATUS_CONFIG: Record<ApprovalStatus, { label: string; color: string; bg: string }> = {
  approved: { label: '承認済み', color: 'text-emerald-700', bg: 'bg-emerald-100' },
  pending:  { label: '審査中', color: 'text-amber-700', bg: 'bg-amber-100' },
  rejected: { label: '却下', color: 'text-red-600', bg: 'bg-red-100' },
};

const APPLIED_DATES = ['2026-04-01', '2026-04-05', '2026-04-10', '2026-04-15', '2026-04-20', '2026-04-22'];

export function AdminConsultantsClient({ consultants }: { consultants: Consultant[] }) {
  const [list, setList] = useState<ConsultantWithStatus[]>(
    consultants.map((c, i) => ({
      ...c,
      approvalStatus: i < 4 ? 'approved' : i === 4 ? 'pending' : 'pending',
      appliedDate: APPLIED_DATES[i] ?? '2026-04-25',
    }))
  );
  const [filter, setFilter] = useState<ApprovalStatus | ''>('');
  const [toast, setToast] = useState('');

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const updateStatus = (id: string, status: ApprovalStatus) => {
    setList((prev) => prev.map((c) => (c.id === id ? { ...c, approvalStatus: status } : c)));
    const labels: Record<ApprovalStatus, string> = { approved: '承認', pending: '審査中', rejected: '却下' };
    showToast(`コンサルタントを「${labels[status]}」に変更しました`);
  };

  const filtered = filter ? list.filter((c) => c.approvalStatus === filter) : list;

  return (
    <div>
      {toast && (
        <div className="fixed bottom-6 right-6 bg-slate-800 text-white text-sm px-5 py-3 rounded-xl shadow-xl z-50 flex items-center gap-2">
          <span>✅</span> {toast}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-4">
        {(['approved', 'pending', 'rejected'] as const).map((s) => {
          const count = list.filter((c) => c.approvalStatus === s).length;
          const cfg = STATUS_CONFIG[s];
          return (
            <button key={s} onClick={() => setFilter(filter === s ? '' : s)}
              className={`bg-white rounded-xl border-2 p-3 text-center transition-all ${filter === s ? 'border-slate-800' : 'border-slate-100 hover:border-slate-200'}`}>
              <div className={`text-xl font-bold ${cfg.color}`}>{count}</div>
              <div className={`text-xs font-semibold px-2 py-0.5 rounded-full inline-block mt-1 ${cfg.bg} ${cfg.color}`}>{cfg.label}</div>
            </button>
          );
        })}
      </div>

      {/* List */}
      <div className="space-y-3">
        {filtered.map((c) => {
          const cfg = STATUS_CONFIG[c.approvalStatus];
          const minPrice = Math.min(...c.menus.map((m) => m.price));
          return (
            <div key={c.id} className="bg-white rounded-2xl border border-slate-100 p-5">
              <div className="flex items-start gap-4">
                {/* Avatar */}
                <div className={`w-12 h-12 rounded-2xl ${c.avatarColor} flex items-center justify-center text-white text-lg font-bold flex-shrink-0`}>
                  {c.initials}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="font-bold text-slate-800 text-sm">{c.name}</span>
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${cfg.bg} ${cfg.color}`}>{cfg.label}</span>
                    {c.isPopular && <span className="text-xs px-2 py-0.5 bg-amber-50 text-amber-600 font-semibold rounded-full">人気</span>}
                    {c.isNew && <span className="text-xs px-2 py-0.5 bg-emerald-50 text-emerald-600 font-semibold rounded-full">NEW</span>}
                  </div>
                  <p className="text-slate-500 text-xs line-clamp-1 mb-2">{c.bio}</p>
                  <div className="flex items-center gap-4 text-xs text-slate-400">
                    <span>申請日: {c.appliedDate}</span>
                    <span>最低価格: ¥{minPrice.toLocaleString()}</span>
                    <span>評価: ⭐ {c.rating} ({c.reviewCount}件)</span>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${c.level === 'beginner' ? 'bg-blue-100 text-blue-700' : 'bg-violet-100 text-violet-700'}`}>
                      {c.level === 'beginner' ? '初心者向け' : '中級者向け'}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-col gap-2 flex-shrink-0">
                  <Link href={`/consultants/${c.id}`} target="_blank"
                    className="text-xs text-blue-600 border border-blue-200 hover:bg-blue-50 px-3 py-1.5 rounded-lg transition-colors text-center">
                    プロフィールを見る
                  </Link>
                  {c.approvalStatus !== 'approved' && (
                    <button onClick={() => updateStatus(c.id, 'approved')}
                      className="text-xs text-white bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 rounded-lg transition-colors">
                      ✓ 承認する
                    </button>
                  )}
                  {c.approvalStatus !== 'rejected' && (
                    <button onClick={() => updateStatus(c.id, 'rejected')}
                      className="text-xs text-red-600 border border-red-200 hover:bg-red-50 px-3 py-1.5 rounded-lg transition-colors">
                      却下
                    </button>
                  )}
                  {c.approvalStatus !== 'pending' && (
                    <button onClick={() => updateStatus(c.id, 'pending')}
                      className="text-xs text-amber-600 border border-amber-200 hover:bg-amber-50 px-3 py-1.5 rounded-lg transition-colors">
                      審査中に戻す
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-12 text-slate-400 text-sm">該当するコンサルタントがいません</div>
      )}
    </div>
  );
}
