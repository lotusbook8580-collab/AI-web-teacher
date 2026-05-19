'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { AdminNav } from '@/components/admin/AdminNav';
import {
  PAYMENT_STATUS_META,
  type PaymentStatus,
  formatDateJP,
  daysUntilDeadline,
} from '@/lib/payment-constants';

interface Payment {
  id: string;
  bookingId: string;
  userName: string;
  userEmail: string;
  consultantName: string;
  amount: number;
  paymentStatus: PaymentStatus;
  bankTransferDeadline: string | null;
  paidAt: string | null;
  bookedAt: string;
  adminMemo: string;
  duration: 30 | 60;
}

// 管理者が実行できる状態遷移
const ALLOWED_TRANSITIONS: Record<PaymentStatus, PaymentStatus[]> = {
  unpaid: ['bank_transfer_pending', 'overdue', 'cancelled'],
  bank_transfer_pending: ['paid', 'unpaid', 'overdue'],
  paid: ['refunded'],
  overdue: ['paid', 'cancelled'],
  cancelled: [],
  refunded: [],
};

const TRANSITION_LABELS: Record<PaymentStatus, string> = {
  unpaid: '未振込に戻す',
  bank_transfer_pending: '振込通知済みに変更',
  paid: '入金確認済みにする ✅',
  overdue: '期限超過にする 🚨',
  cancelled: 'キャンセル',
  refunded: '返金済みにする ↩',
};

const STATUS_FILTERS: { value: string; label: string }[] = [
  { value: 'all', label: 'すべて' },
  { value: 'unpaid', label: '未振込' },
  { value: 'bank_transfer_pending', label: '振込確認中' },
  { value: 'paid', label: '入金確認済み' },
  { value: 'overdue', label: '期限超過' },
  { value: 'cancelled', label: 'キャンセル' },
  { value: 'refunded', label: '返金済み' },
];

export default function AdminPaymentsClient() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [memoEdits, setMemoEdits] = useState<Record<string, string>>({});
  const [updating, setUpdating] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/admin/payments')
      .then((res) => res.json())
      .then((data) => {
        if (data.payments) setPayments(data.payments);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = filter === 'all'
    ? payments
    : payments.filter((p) => p.paymentStatus === filter);

  const stats = {
    total: payments.length,
    unpaid: payments.filter((p) => p.paymentStatus === 'unpaid').length,
    pending: payments.filter((p) => p.paymentStatus === 'bank_transfer_pending').length,
    paid: payments.filter((p) => p.paymentStatus === 'paid').length,
    overdue: payments.filter((p) => p.paymentStatus === 'overdue').length,
    totalPaid: payments.filter((p) => p.paymentStatus === 'paid').reduce((s, p) => s + p.amount, 0),
  };

  const updateStatus = async (paymentId: string, newStatus: PaymentStatus) => {
    setUpdating(paymentId);
    try {
      const res = await fetch('/api/admin/payments', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: paymentId, paymentStatus: newStatus }),
      });
      if (res.ok) {
        setPayments((prev) =>
          prev.map((p) =>
            p.id === paymentId
              ? {
                  ...p,
                  paymentStatus: newStatus,
                  paidAt: newStatus === 'paid' ? new Date().toISOString() : p.paidAt,
                }
              : p
          )
        );
      }
    } catch (e) {
      console.error(e);
    }
    setUpdating(null);
  };

  const saveMemo = async (paymentId: string) => {
    const memo = memoEdits[paymentId] ?? '';
    setUpdating(paymentId);
    try {
      const res = await fetch('/api/admin/payments', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: paymentId, adminMemo: memo }),
      });
      if (res.ok) {
        setPayments((prev) =>
          prev.map((p) => (p.id === paymentId ? { ...p, adminMemo: memo } : p))
        );
      }
    } catch (e) {
      console.error(e);
    }
    setUpdating(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <span className="w-6 h-6 border-2 border-slate-200 border-t-slate-600 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <AdminNav />
      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">入金管理</h1>
            <p className="text-slate-500 text-sm mt-1">銀行振込の確認・ステータス変更</p>
          </div>
          <Link href="/admin" className="text-sm text-blue-600 hover:underline">← ダッシュボード</Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
          {[
            { label: '合計件数', value: `${stats.total}件`, color: 'text-slate-700' },
            { label: '未振込', value: `${stats.unpaid}件`, color: 'text-amber-600' },
            { label: '振込確認中', value: `${stats.pending}件`, color: 'text-blue-600' },
            { label: '入金確認済み', value: `${stats.paid}件`, color: 'text-emerald-600' },
            { label: '入金総額', value: `¥${stats.totalPaid.toLocaleString()}`, color: 'text-emerald-700' },
          ].map((s) => (
            <div key={s.label} className="bg-white rounded-xl border border-slate-100 p-4">
              <div className={`text-xl font-bold ${s.color}`}>{s.value}</div>
              <div className="text-xs text-slate-400 mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Alert: overdue */}
        {stats.overdue > 0 && (
          <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 mb-6 flex items-center gap-3 text-sm">
            <span className="text-xl">🚨</span>
            <span className="text-red-700 font-semibold">
              期限超過が {stats.overdue} 件あります。確認してください。
            </span>
            <button
              onClick={() => setFilter('overdue')}
              className="ml-auto text-xs bg-red-600 hover:bg-red-700 text-white font-bold px-3 py-1.5 rounded-lg transition-colors"
            >
              確認する
            </button>
          </div>
        )}

        {/* Filter tabs */}
        <div className="flex gap-2 flex-wrap mb-4">
          {STATUS_FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className={`text-xs font-semibold px-3 py-1.5 rounded-full border transition-colors ${
                filter === f.value
                  ? 'bg-slate-800 text-white border-slate-800'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
              }`}
            >
              {f.label}
              {f.value !== 'all' && (
                <span className="ml-1 opacity-70">
                  ({payments.filter((p) => p.paymentStatus === f.value).length})
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
          {filtered.length === 0 ? (
            <div className="py-16 text-center text-slate-400 text-sm">該当する支払いはありません</div>
          ) : (
            <div className="divide-y divide-slate-50">
              {filtered.map((payment) => {
                const meta = PAYMENT_STATUS_META[payment.paymentStatus];
                const deadline = payment.bankTransferDeadline ? new Date(payment.bankTransferDeadline) : new Date();
                const paidAtDate = payment.paidAt ? new Date(payment.paidAt) : null;
                const bookedAtDate = new Date(payment.bookedAt);
                const deadlineDays = daysUntilDeadline(deadline);
                const isExpanded = expandedId === payment.id;
                const transitions = ALLOWED_TRANSITIONS[payment.paymentStatus];
                const currentMemo = memoEdits[payment.id] ?? payment.adminMemo;
                const isUpdating = updating === payment.id;

                return (
                  <div key={payment.id} className="hover:bg-slate-50/50 transition-colors">
                    {/* Row */}
                    <div
                      className="px-5 py-4 cursor-pointer"
                      onClick={() => setExpandedId(isExpanded ? null : payment.id)}
                    >
                      <div className="flex items-center gap-4 flex-wrap">
                        <span className="font-mono text-xs text-slate-400 w-20 flex-shrink-0">
                          {payment.bookingId.slice(0, 8)}
                        </span>
                        <div className="flex-1 min-w-0">
                          <div className="font-semibold text-slate-800 text-sm">{payment.userName}</div>
                          <div className="text-xs text-slate-400">{payment.userEmail}</div>
                        </div>
                        <div className="text-sm text-slate-600 hidden sm:block w-28 flex-shrink-0">
                          {payment.consultantName}
                        </div>
                        <div className="text-right flex-shrink-0">
                          <div className="font-bold text-slate-800">¥{payment.amount.toLocaleString()}</div>
                          <div className="text-xs text-slate-400">{payment.duration}分コース</div>
                        </div>
                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full flex-shrink-0 ${meta.color}`}>
                          {meta.icon} {meta.label}
                        </span>
                        <div className="text-xs flex-shrink-0 w-28 text-right">
                          {paidAtDate ? (
                            <span className="text-emerald-600">入金日: {paidAtDate.toLocaleDateString('ja-JP')}</span>
                          ) : payment.bankTransferDeadline ? (
                            <span className={
                              deadlineDays < 0 ? 'text-red-600 font-bold' :
                              deadlineDays <= 2 ? 'text-amber-600 font-bold' :
                              'text-slate-500'
                            }>
                              {deadlineDays < 0
                                ? `${Math.abs(deadlineDays)}日超過`
                                : `残${deadlineDays}日`}
                            </span>
                          ) : null}
                        </div>
                        <span className="text-slate-300 text-lg">{isExpanded ? '▲' : '▼'}</span>
                      </div>
                    </div>

                    {/* Expanded detail */}
                    {isExpanded && (
                      <div className="px-5 pb-5 border-t border-slate-100 bg-slate-50/50">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                          <div>
                            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">支払い詳細</h3>
                            <dl className="space-y-2 text-sm">
                              {[
                                ['予約ID', payment.bookingId],
                                ['ユーザー', `${payment.userName}（${payment.userEmail}）`],
                                ['コンサルタント', payment.consultantName],
                                ['金額', `¥${payment.amount.toLocaleString()}`],
                                ['振込期限', payment.bankTransferDeadline ? formatDateJP(deadline) : '—'],
                                ['入金確認日', paidAtDate ? paidAtDate.toLocaleDateString('ja-JP') : '未確認'],
                                ['申請日', bookedAtDate.toLocaleDateString('ja-JP')],
                              ].map(([l, v]) => (
                                <div key={l} className="flex gap-3">
                                  <dt className="text-slate-400 w-28 flex-shrink-0">{l}</dt>
                                  <dd className="text-slate-700 font-medium">{v}</dd>
                                </div>
                              ))}
                            </dl>
                          </div>

                          <div>
                            {transitions.length > 0 && (
                              <div className="mb-4">
                                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">ステータス変更</h3>
                                <div className="flex flex-wrap gap-2">
                                  {transitions.map((next) => (
                                    <button
                                      key={next}
                                      disabled={isUpdating}
                                      onClick={() => updateStatus(payment.id, next)}
                                      className={`text-xs font-bold px-3 py-2 rounded-lg transition-colors border disabled:opacity-50 ${
                                        next === 'paid'
                                          ? 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-600'
                                          : next === 'overdue' || next === 'cancelled'
                                          ? 'bg-red-600 hover:bg-red-700 text-white border-red-600'
                                          : next === 'refunded'
                                          ? 'bg-violet-600 hover:bg-violet-700 text-white border-violet-600'
                                          : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200'
                                      }`}
                                    >
                                      {TRANSITION_LABELS[next]}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}

                            <div>
                              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">管理者メモ</h3>
                              <textarea
                                rows={3}
                                value={currentMemo}
                                onChange={(e) =>
                                  setMemoEdits((prev) => ({
                                    ...prev,
                                    [payment.id]: e.target.value,
                                  }))
                                }
                                placeholder="内部メモ（ユーザーには表示されません）"
                                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                              />
                              <button
                                disabled={isUpdating}
                                onClick={() => saveMemo(payment.id)}
                                className="mt-2 text-xs bg-slate-700 hover:bg-slate-800 disabled:opacity-50 text-white font-semibold px-3 py-1.5 rounded-lg transition-colors"
                              >
                                {isUpdating ? '保存中...' : 'メモを保存'}
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
