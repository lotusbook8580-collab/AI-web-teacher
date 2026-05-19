'use client';

import { use, useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { LevelBadge } from '@/components/ui/Badge';
import {
  BANK_ACCOUNT,
  PAYMENT_STATUS_META,
  BOOKING_STATUS_META,
  type PaymentStatus,
  type BookingStatus,
  daysUntilDeadline,
  formatDateJP,
} from '@/lib/payment-constants';

interface BookingData {
  id: string;
  consultant_id: string;
  menu_duration: number;
  menu_price: number;
  scheduled_date: string;
  scheduled_time: string;
  status: BookingStatus;
  payment_type: string;
  concern: string | null;
  goal: string | null;
  created_at: string;
  consultants: {
    id: string;
    name: string;
    initials: string;
    avatar_color: string;
    level: string;
    bio: string;
  } | null;
  payments: Array<{
    payment_status: PaymentStatus;
    bank_transfer_deadline: string | null;
    paid_at: string | null;
  }>;
}

function formatWeekday(dateStr: string): string {
  const d = new Date(`${dateStr}T00:00:00+09:00`);
  return ['日', '月', '火', '水', '木', '金', '土'][d.getDay()];
}

export default function BookingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();

  const [booking, setBooking] = useState<BookingData | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [cancelConfirm, setCancelConfirm] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [cancelled, setCancelled] = useState(false);
  const [notified, setNotified] = useState(false);
  const [notifying, setNotifying] = useState(false);
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    fetch(`/api/bookings/${id}`)
      .then((res) => {
        if (res.status === 401) { router.push(`/login?redirect=/bookings/${id}`); return null; }
        if (res.status === 404) { setNotFound(true); return null; }
        return res.json();
      })
      .then((data) => {
        if (data?.booking) {
          setBooking(data.booking);
          // 振込通知済みかチェック
          if (data.booking.payments?.[0]?.payment_status === 'bank_transfer_pending') {
            setNotified(true);
          }
        }
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [id, router]);

  const handleCancel = async () => {
    setCancelling(true);
    setActionError('');
    try {
      const res = await fetch(`/api/bookings/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'cancel' }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        setActionError(d.error ?? 'キャンセルに失敗しました');
        setCancelling(false);
        return;
      }
      setCancelled(true);
      setCancelConfirm(false);
    } catch {
      setActionError('通信エラーが発生しました');
    }
    setCancelling(false);
  };

  const handleNotifyTransfer = async () => {
    setNotifying(true);
    setActionError('');
    try {
      const res = await fetch(`/api/bookings/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'notify_transfer' }),
      });
      if (res.ok) setNotified(true);
      else {
        const d = await res.json().catch(() => ({}));
        setActionError(d.error ?? '通知に失敗しました');
      }
    } catch {
      setActionError('通信エラーが発生しました');
    }
    setNotifying(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen">
        <Header />
        <main className="max-w-3xl mx-auto px-4 py-20 flex items-center justify-center">
          <span className="w-6 h-6 border-2 border-slate-200 border-t-slate-600 rounded-full animate-spin mr-3" />
          <span className="text-slate-400">読み込み中...</span>
        </main>
        <Footer />
      </div>
    );
  }

  if (notFound || !booking) {
    return (
      <div className="min-h-screen">
        <Header />
        <main className="max-w-3xl mx-auto px-4 py-20 text-center">
          <p className="text-slate-400 text-lg mb-4">予約が見つかりません</p>
          <Link href="/mypage" className="text-blue-600 hover:underline">マイページに戻る</Link>
        </main>
        <Footer />
      </div>
    );
  }

  const consultant = booking.consultants;
  const payment = booking.payments?.[0];
  const paymentStatus: PaymentStatus = cancelled ? 'cancelled' : (payment?.payment_status ?? 'unpaid');
  const status: BookingStatus = cancelled ? 'cancelled' : booking.status;

  const bookingMeta = BOOKING_STATUS_META[status] ?? BOOKING_STATUS_META['requested'];
  const payMeta = PAYMENT_STATUS_META[paymentStatus];

  const deadline = payment?.bank_transfer_deadline ? new Date(payment.bank_transfer_deadline) : null;
  const deadlineDays = deadline ? daysUntilDeadline(deadline) : null;
  const isOverdue = deadlineDays !== null && deadlineDays < 0;
  const isUrgent = deadlineDays !== null && deadlineDays >= 0 && deadlineDays <= 2;

  const bookingDateTime = new Date(`${booking.scheduled_date}T${booking.scheduled_time}+09:00`);
  const hoursUntil = (bookingDateTime.getTime() - Date.now()) / (1000 * 60 * 60);
  const canCancel = ['awaiting_payment', 'confirmed'].includes(status) && hoursUntil > 24;

  return (
    <div className="min-h-screen">
      <Header />
      <main className="max-w-3xl mx-auto px-4 py-10">
        <nav className="text-sm text-slate-400 mb-6">
          <Link href="/" className="hover:text-blue-600 transition-colors">トップ</Link>
          <span className="mx-2">›</span>
          <Link href="/mypage" className="hover:text-blue-600 transition-colors">マイページ</Link>
          <span className="mx-2">›</span>
          <span className="text-slate-600">予約詳細</span>
        </nav>

        <div className="flex items-center gap-3 mb-6 flex-wrap">
          <h1 className="text-xl font-bold text-slate-800">予約詳細</h1>
          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${bookingMeta.color}`}>
            {bookingMeta.icon} {bookingMeta.label}
          </span>
          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${payMeta.color}`}>
            {payMeta.icon} {payMeta.label}
          </span>
        </div>

        {actionError && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-3 mb-4 text-sm text-red-700 flex items-center gap-2">
            <span>⚠️</span>{actionError}
          </div>
        )}

        {/* 振込待ち：振込案内 */}
        {status === 'awaiting_payment' && !cancelled && deadline && (
          <div className={`rounded-2xl p-5 mb-6 border-2 ${
            isOverdue ? 'bg-red-50 border-red-200'
            : isUrgent ? 'bg-amber-50 border-amber-200'
            : 'bg-blue-50 border-blue-200'
          }`}>
            {isOverdue ? (
              <p className="font-bold text-red-700 text-sm mb-1">🚨 振込期限が過ぎています</p>
            ) : isUrgent ? (
              <p className="font-bold text-amber-700 text-sm mb-1">
                ⚠️ 振込期限まであと {deadlineDays} 日です
              </p>
            ) : (
              <p className="font-bold text-blue-800 text-sm mb-1">
                🏦 振込期限：{formatDateJP(deadline)}
              </p>
            )}
            <p className="text-xs text-slate-600 mb-4 leading-relaxed">
              {isOverdue
                ? '入金が確認できなかったため、まもなく自動キャンセルになります。至急ご連絡ください。'
                : `下記口座へ ¥${booking.menu_price.toLocaleString()} をお振り込みください。入金確認後に予約が確定します。`}
            </p>

            {!isOverdue && (
              <div className="bg-white rounded-xl p-4 mb-4 space-y-2">
                {[
                  { label: '銀行名', value: `${BANK_ACCOUNT.bankName} ${BANK_ACCOUNT.branchName}` },
                  { label: '口座種別', value: BANK_ACCOUNT.accountType },
                  { label: '口座番号', value: BANK_ACCOUNT.accountNumber },
                  { label: '口座名義', value: BANK_ACCOUNT.accountHolderName },
                  { label: '振込金額', value: `¥${booking.menu_price.toLocaleString()}` },
                ].map((row) => (
                  <div key={row.label} className="flex gap-3 text-xs">
                    <span className="text-slate-400 w-20 flex-shrink-0">{row.label}</span>
                    <span className="font-semibold text-slate-800 font-mono">{row.value}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              {!isOverdue && !notified && (
                <button
                  onClick={handleNotifyTransfer}
                  disabled={notifying}
                  className="text-xs bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-bold px-4 py-2 rounded-lg transition-colors flex items-center gap-1.5"
                >
                  {notifying && <span className="w-3 h-3 border border-white/40 border-t-white rounded-full animate-spin" />}
                  振込完了を通知する ✓
                </button>
              )}
              {notified && (
                <span className="text-xs bg-emerald-100 text-emerald-700 font-bold px-4 py-2 rounded-lg">
                  ✅ 通知済み（確認まで1〜2営業日）
                </span>
              )}
              <Link
                href="/contact"
                className="text-xs bg-white border border-slate-200 text-slate-600 font-semibold px-4 py-2 rounded-lg hover:bg-slate-50 transition-colors"
              >
                お問い合わせ
              </Link>
            </div>
          </div>
        )}

        {/* 予約確定：Zoom案内 */}
        {status === 'confirmed' && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 mb-6">
            <p className="font-bold text-emerald-800 text-sm mb-2">
              ✅ 予約確定！相談まであと {Math.max(0, Math.ceil(hoursUntil))} 時間
            </p>
            <p className="text-xs text-emerald-700 leading-relaxed mb-3">
              お支払いが確認されました。相談時刻の5分前にはZoomに入室してください。
            </p>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/messages"
                className="text-xs bg-white border border-emerald-200 text-emerald-700 font-semibold px-4 py-2 rounded-lg hover:bg-emerald-50 transition-colors"
              >
                相談相手にメッセージ
              </Link>
            </div>
          </div>
        )}

        {/* Consultant card */}
        {consultant && (
          <div className="bg-white rounded-2xl border border-slate-100 p-5 mb-6">
            <div className="flex items-start gap-4">
              <div className={`w-14 h-14 rounded-2xl ${consultant.avatar_color} flex items-center justify-center text-white text-xl font-bold flex-shrink-0`}>
                {consultant.initials}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <Link href={`/consultants/${consultant.id}`} className="font-bold text-slate-800 hover:text-blue-600 transition-colors">
                    {consultant.name}
                  </Link>
                  <LevelBadge level={consultant.level as 'beginner' | 'intermediate' | 'both'} size="sm" />
                </div>
                <p className="text-xs text-slate-500 line-clamp-2">{consultant.bio}</p>
              </div>
              <Link
                href={`/consultants/${consultant.id}`}
                className="text-xs border border-slate-200 text-slate-600 font-semibold px-3 py-1.5 rounded-lg hover:bg-slate-50 transition-colors flex-shrink-0"
              >
                プロフィール
              </Link>
            </div>
          </div>
        )}

        {/* Booking summary */}
        <div className="bg-white rounded-2xl border border-slate-100 p-6 mb-6">
          <h2 className="font-bold text-slate-800 mb-4">予約内容</h2>
          <dl className="space-y-3 text-sm">
            {[
              ['予約ID', booking.id.slice(0, 8).toUpperCase()],
              ['日時', `${booking.scheduled_date}（${formatWeekday(booking.scheduled_date)}） ${booking.scheduled_time.slice(0, 5)}〜`],
              ['所要時間', `${booking.menu_duration}分`],
              ['料金', `¥${booking.menu_price.toLocaleString()}（税込）`],
              ['予約日', booking.created_at.slice(0, 10)],
            ].map(([label, value]) => (
              <div key={label} className="flex gap-4 py-1.5 border-b border-slate-50 last:border-b-0">
                <dt className="text-slate-500 font-medium w-24 flex-shrink-0">{label}</dt>
                <dd className="text-slate-700 flex-1">{value}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Payment section */}
        <div className="bg-white rounded-2xl border border-slate-100 p-6 mb-6">
          <h2 className="font-bold text-slate-800 mb-4">お支払い</h2>
          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">支払い方法</span>
              <span className="font-semibold text-slate-700">銀行振込</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">ステータス</span>
              <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${payMeta.color}`}>
                {payMeta.icon} {payMeta.label}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-slate-50 pt-3">
              <span className="text-slate-500">金額</span>
              <span className="font-bold text-slate-800 text-lg">¥{booking.menu_price.toLocaleString()}</span>
            </div>
            {paymentStatus === 'paid' && payment?.paid_at && (
              <div className="flex items-center justify-between">
                <span className="text-slate-500">入金確認日</span>
                <span className="text-emerald-600 font-medium">{payment.paid_at.slice(0, 10)}</span>
              </div>
            )}
            {deadline && (paymentStatus === 'unpaid' || paymentStatus === 'bank_transfer_pending') && (
              <div className="flex items-center justify-between">
                <span className="text-slate-500">振込期限</span>
                <span className={`font-bold ${isOverdue ? 'text-red-600' : isUrgent ? 'text-amber-600' : 'text-slate-700'}`}>
                  {formatDateJP(deadline)}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Pre-hearing notes */}
        {booking.concern && (
          <div className="bg-white rounded-2xl border border-slate-100 p-6 mb-6">
            <h2 className="font-bold text-slate-800 mb-3">事前ヒアリング</h2>
            <div className="bg-slate-50 rounded-xl p-4 text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
              {booking.concern}
            </div>
            {booking.goal && (
              <div className="mt-3 bg-slate-50 rounded-xl p-4 text-sm text-slate-700 leading-relaxed">
                <span className="font-semibold text-slate-500 text-xs block mb-1">達成したいゴール</span>
                {booking.goal}
              </div>
            )}
          </div>
        )}

        {/* Actions */}
        {(status === 'awaiting_payment' || status === 'confirmed') && !cancelConfirm && (
          <div className="flex gap-3 mb-6">
            <button
              onClick={() => setCancelConfirm(true)}
              disabled={!canCancel}
              className="flex-1 border border-red-200 text-red-600 hover:bg-red-50 disabled:text-slate-300 disabled:border-slate-100 disabled:cursor-not-allowed font-semibold px-5 py-3 rounded-xl text-sm transition-colors"
            >
              {canCancel ? '予約をキャンセル' : 'キャンセル期限超過'}
            </button>
          </div>
        )}

        {(status === 'awaiting_payment' || status === 'confirmed') && cancelConfirm && (
          <div className="bg-red-50 border border-red-100 rounded-2xl p-5 mb-6">
            <p className="font-bold text-red-700 text-sm mb-2">本当にキャンセルしますか？</p>
            <p className="text-xs text-red-600 mb-4 leading-relaxed">
              キャンセル後は元に戻せません。振込済みの場合は返金手続きについてお問い合わせください。
            </p>
            <div className="flex gap-2">
              <button
                onClick={handleCancel}
                disabled={cancelling}
                className="flex-1 bg-red-600 hover:bg-red-700 disabled:bg-red-300 text-white font-bold px-4 py-2.5 rounded-xl text-sm transition-colors flex items-center justify-center gap-2"
              >
                {cancelling && <span className="w-3 h-3 border border-white/40 border-t-white rounded-full animate-spin" />}
                キャンセルする
              </button>
              <button
                onClick={() => setCancelConfirm(false)}
                className="flex-1 bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 font-semibold px-4 py-2.5 rounded-xl text-sm transition-colors"
              >
                やめる
              </button>
            </div>
          </div>
        )}

        {status === 'completed' && (
          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            <Link
              href={`/review/${booking.consultant_id}`}
              className="flex-1 text-center bg-amber-400 hover:bg-amber-500 text-slate-900 font-bold px-5 py-3 rounded-xl text-sm transition-colors"
            >
              ⭐ レビューを書く
            </Link>
            <Link
              href={`/booking/${booking.consultant_id}`}
              className="flex-1 text-center bg-blue-600 hover:bg-blue-700 text-white font-semibold px-5 py-3 rounded-xl text-sm transition-colors"
            >
              同じ相談相手に再予約
            </Link>
          </div>
        )}

        {status === 'cancelled' && (
          <div className="bg-white rounded-2xl border border-slate-100 p-5 text-center mb-6">
            <p className="text-sm text-slate-500 mb-3">この予約はキャンセルされました</p>
            {consultant && (
              <Link
                href={`/consultants/${consultant.id}`}
                className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-semibold px-5 py-2.5 rounded-xl text-sm transition-colors"
              >
                別の日程で予約する
              </Link>
            )}
          </div>
        )}

        <div className="text-center">
          <Link href="/mypage" className="text-sm text-slate-500 hover:text-blue-600 transition-colors">
            ← マイページに戻る
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
