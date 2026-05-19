'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { LevelBadge } from '@/components/ui/Badge';
import { useFavorites } from '@/hooks/useFavorites';
import { createClient } from '@/lib/supabase';
import {
  PAYMENT_STATUS_META,
  type PaymentStatus,
  daysUntilDeadline,
  formatDateJP,
} from '@/lib/payment-constants';

type BookingStatus = 'completed' | 'confirmed' | 'awaiting_payment' | 'requested' | 'cancelled';

interface BookingItem {
  id: string;
  consultant_id: string;
  menu_duration: number;
  menu_price: number;
  scheduled_date: string;
  scheduled_time: string;
  status: BookingStatus;
  concern: string;
  created_at: string;
  consultants: {
    name: string;
    initials: string;
    avatar_color: string;
    level: string;
  } | null;
  payments: Array<{
    payment_status: PaymentStatus;
    bank_transfer_deadline: string | null;
    paid_at: string | null;
  }>;
}

const STATUS_LABEL: Record<string, { label: string; color: string }> = {
  completed: { label: '完了', color: 'bg-slate-100 text-slate-500' },
  confirmed: { label: '予約確定', color: 'bg-emerald-100 text-emerald-700' },
  awaiting_payment: { label: '振込待ち', color: 'bg-blue-100 text-blue-700' },
  requested: { label: '申請中', color: 'bg-amber-100 text-amber-700' },
  cancelled: { label: 'キャンセル', color: 'bg-red-50 text-red-500' },
};

export default function MyPage() {
  const router = useRouter();
  const { favorites, mounted: favoritesMounted } = useFavorites();

  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loadingBookings, setLoadingBookings] = useState(true);
  const [userLoaded, setUserLoaded] = useState(false);

  useEffect(() => {
    const supabase = createClient();

    // ユーザー情報取得
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) {
        router.push('/login?redirect=/mypage');
        return;
      }
      setUserName(user.user_metadata?.name ?? user.email?.split('@')[0] ?? 'ユーザー');
      setUserEmail(user.email ?? '');
      setUserLoaded(true);
    });

    // 予約履歴取得
    fetch('/api/bookings')
      .then((res) => res.json())
      .then((data) => {
        setBookings(data.bookings ?? []);
      })
      .catch(() => setBookings([]))
      .finally(() => setLoadingBookings(false));
  }, [router]);

  // 統計
  const completedBookings = bookings.filter((b) => b.status === 'completed');
  const totalPaid = bookings
    .filter((b) => b.payments?.[0]?.payment_status === 'paid')
    .reduce((sum, b) => sum + b.menu_price, 0);

  return (
    <div className="min-h-screen">
      <Header />
      <main className="max-w-4xl mx-auto px-4 py-10">

        {/* Profile header */}
        <div className="bg-gradient-to-br from-blue-50 to-violet-50 rounded-2xl p-6 mb-8 flex items-center gap-5">
          <div className="w-16 h-16 bg-slate-300 rounded-2xl flex items-center justify-center text-white text-2xl font-bold flex-shrink-0">
            👤
          </div>
          <div className="flex-1">
            <h1 className="text-xl font-bold text-slate-800 mb-0.5">
              {userLoaded ? userName : '読み込み中...'}
            </h1>
            <p className="text-slate-500 text-sm">{userEmail}</p>
          </div>
          <Link href="/mypage/edit" className="text-sm border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 font-medium px-4 py-2 rounded-xl transition-colors">
            プロフィール編集
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Left: Booking history */}
          <div className="lg:col-span-2 space-y-5">
            <div>
              <h2 className="text-lg font-bold text-slate-800 mb-4">相談履歴</h2>

              {loadingBookings ? (
                <div className="flex items-center justify-center py-12 text-slate-400">
                  <span className="w-5 h-5 border-2 border-slate-200 border-t-slate-400 rounded-full animate-spin mr-2" />
                  読み込み中...
                </div>
              ) : bookings.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-100 p-8 text-center">
                  <p className="text-slate-400 text-sm mb-3">まだ相談履歴がありません</p>
                  <Link href="/level" className="text-sm bg-slate-800 text-white font-semibold px-4 py-2 rounded-xl hover:bg-slate-900 transition-colors">
                    相談相手を探す →
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {bookings.map((booking) => {
                    const consultant = booking.consultants;
                    const payment = booking.payments?.[0];
                    const paymentStatus: PaymentStatus = payment?.payment_status ?? 'unpaid';
                    const payMeta = PAYMENT_STATUS_META[paymentStatus];
                    const { label, color } = STATUS_LABEL[booking.status] ?? STATUS_LABEL['requested'];

                    const deadline = payment?.bank_transfer_deadline
                      ? new Date(payment.bank_transfer_deadline)
                      : null;
                    const deadlineDays = deadline ? daysUntilDeadline(deadline) : null;
                    const isUrgent = deadlineDays !== null && deadlineDays <= 2 && deadlineDays >= 0;
                    const isOverdue = deadlineDays !== null && deadlineDays < 0;

                    return (
                      <div key={booking.id} className={`bg-white rounded-2xl border p-5 hover:border-blue-200 transition-colors ${
                        isOverdue ? 'border-red-200' : isUrgent ? 'border-amber-200' : 'border-slate-100'
                      }`}>
                        <div className="flex items-start gap-4">
                          {consultant ? (
                            <div className={`w-11 h-11 rounded-xl ${consultant.avatar_color} flex items-center justify-center text-white font-bold flex-shrink-0 text-sm`}>
                              {consultant.initials}
                            </div>
                          ) : (
                            <div className="w-11 h-11 rounded-xl bg-slate-200 flex items-center justify-center flex-shrink-0 text-slate-400 text-sm">
                              ?
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap mb-1">
                              {consultant ? (
                                <Link
                                  href={`/consultants/${booking.consultant_id}`}
                                  className="font-bold text-slate-800 hover:text-blue-600 transition-colors text-sm"
                                >
                                  {consultant.name}
                                </Link>
                              ) : (
                                <span className="font-bold text-slate-800 text-sm">コンサルタント</span>
                              )}
                              {consultant && (
                                <LevelBadge level={consultant.level as 'beginner' | 'intermediate' | 'both'} size="sm" />
                              )}
                              <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${color}`}>{label}</span>
                              <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${payMeta.color}`}>
                                {payMeta.icon} {payMeta.label}
                              </span>
                            </div>
                            <p className="text-xs text-slate-400">
                              {booking.scheduled_date} {booking.scheduled_time.slice(0, 5)}〜 / {booking.menu_duration}分 / ¥{booking.menu_price.toLocaleString()}
                            </p>
                            {deadline && booking.status === 'awaiting_payment' && (
                              <p className={`text-xs mt-1 font-medium ${
                                isOverdue ? 'text-red-600' : isUrgent ? 'text-amber-600' : 'text-blue-600'
                              }`}>
                                {isOverdue
                                  ? '🚨 振込期限超過'
                                  : isUrgent
                                  ? `⚠️ 振込期限まであと${deadlineDays}日`
                                  : `🏦 振込期限：${formatDateJP(deadline)}`}
                              </p>
                            )}
                          </div>
                          <Link
                            href={`/bookings/${booking.id}`}
                            className="text-xs text-blue-600 hover:underline font-medium flex-shrink-0"
                          >
                            詳細 ›
                          </Link>
                        </div>

                        {booking.status === 'completed' && (
                          <div className="mt-3 pt-3 border-t border-slate-50 flex gap-2">
                            <Link
                              href={`/review/${booking.consultant_id}`}
                              className="text-xs bg-amber-400 hover:bg-amber-500 text-slate-900 font-semibold px-3 py-1.5 rounded-lg transition-colors"
                            >
                              ⭐ レビューを書く
                            </Link>
                            <Link
                              href={`/booking/${booking.consultant_id}`}
                              className="text-xs border border-slate-200 text-slate-600 font-semibold px-3 py-1.5 rounded-lg hover:bg-slate-50 transition-colors"
                            >
                              再予約する
                            </Link>
                          </div>
                        )}
                        {booking.status === 'awaiting_payment' && (
                          <div className="mt-3 pt-3 border-t border-slate-50 flex items-center justify-between">
                            <Link
                              href={`/bookings/${booking.id}`}
                              className="text-xs bg-blue-600 hover:bg-blue-700 text-white font-bold px-3 py-1.5 rounded-lg transition-colors"
                            >
                              振込先を確認する 🏦
                            </Link>
                            {isUrgent && (
                              <span className="text-xs text-amber-600 font-medium">⚠️ 期限間近</span>
                            )}
                          </div>
                        )}
                        {booking.status === 'confirmed' && (
                          <div className="mt-3 pt-3 border-t border-slate-50 flex items-center justify-between">
                            <button className="text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-3 py-1.5 rounded-lg transition-colors">
                              Zoomで参加
                            </button>
                            <span className="text-xs text-emerald-600 font-medium">✅ 入金確認済み</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Right: Stats + quick links */}
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-slate-100 p-5">
              <h3 className="font-bold text-slate-800 mb-4 text-sm">あなたの相談実績</h3>
              <div className="space-y-3">
                {[
                  { label: '合計相談回数', value: loadingBookings ? '...' : `${completedBookings.length}回`, icon: '💬' },
                  { label: '合計支払額', value: loadingBookings ? '...' : `¥${totalPaid.toLocaleString()}`, icon: '💰' },
                  { label: 'お気に入り数', value: `${favoritesMounted ? favorites.length : 0}名`, icon: '♥' },
                ].map((s) => (
                  <div key={s.label} className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm text-slate-500">
                      <span>{s.icon}</span>
                      <span>{s.label}</span>
                    </div>
                    <span className="font-bold text-slate-800 text-sm">{s.value}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-100 p-5">
              <h3 className="font-bold text-slate-800 mb-4 text-sm">クイックリンク</h3>
              <div className="space-y-2">
                {[
                  { href: '/level', label: '相談相手を探す', icon: '🔍' },
                  { href: '/diagnose', label: 'AI相性診断', icon: '🤖' },
                  { href: '/favorites', label: 'お気に入り一覧', icon: '♥' },
                  { href: '/consultants', label: '全相談相手を見る', icon: '👥' },
                ].map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="flex items-center gap-2 text-sm text-slate-600 hover:text-blue-600 hover:bg-blue-50 px-3 py-2 rounded-lg transition-colors"
                  >
                    <span>{link.icon}</span>
                    <span>{link.label}</span>
                    <span className="ml-auto text-slate-300">›</span>
                  </Link>
                ))}
              </div>
            </div>

            <div className="bg-slate-800 rounded-2xl p-5 text-center">
              <p className="text-white font-semibold text-sm mb-1">教える側として登録しませんか？</p>
              <p className="text-slate-400 text-xs mb-3">あなたのAI知識で副収入を得られます</p>
              <Link href="/teach" className="block bg-amber-400 hover:bg-amber-500 text-slate-900 font-bold py-2 rounded-xl text-sm transition-colors">
                詳しく見る →
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
