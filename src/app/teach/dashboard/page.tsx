'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { StarRating } from '@/components/ui/StarRating';

type BookingStatus = 'requested' | 'confirmed' | 'awaiting_payment' | 'completed' | 'cancelled';
type PaymentStatusSimple = 'unpaid' | 'bank_transfer_pending' | 'paid' | 'overdue' | 'cancelled';

interface ConsultantBooking {
  id: string;
  user_id: string;
  menu_duration: number;
  menu_price: number;
  scheduled_date: string;
  scheduled_time: string;
  status: BookingStatus;
  concern: string | null;
  created_at: string;
  payments: Array<{
    payment_status: PaymentStatusSimple;
    bank_transfer_deadline: string | null;
    paid_at: string | null;
  }>;
}

interface ConsultantInfo {
  id: string;
  name: string;
  initials: string;
  avatar_color: string;
  level: string;
  rating: number;
  review_count: number;
}

const STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  confirmed: { label: '確定', color: 'bg-emerald-100 text-emerald-700' },
  requested: { label: '申請中', color: 'bg-amber-100 text-amber-700' },
  awaiting_payment: { label: '振込待ち', color: 'bg-blue-100 text-blue-700' },
  completed: { label: '完了', color: 'bg-slate-100 text-slate-500' },
  cancelled: { label: 'キャンセル', color: 'bg-red-50 text-red-400' },
};

const PAYMENT_CONFIG: Record<string, { label: string; color: string; icon: string }> = {
  unpaid: { label: '未入金', color: 'bg-amber-50 text-amber-600', icon: '⏳' },
  bank_transfer_pending: { label: '振込確認中', color: 'bg-blue-50 text-blue-600', icon: '🔍' },
  paid: { label: '入金済み', color: 'bg-emerald-50 text-emerald-600', icon: '✅' },
  overdue: { label: '期限超過', color: 'bg-red-50 text-red-600', icon: '🚨' },
  cancelled: { label: 'キャンセル済', color: 'bg-slate-50 text-slate-400', icon: '✕' },
};

function BookingItem({ booking }: { booking: ConsultantBooking }) {
  const status = STATUS_CONFIG[booking.status] ?? STATUS_CONFIG['requested'];
  const payment = PAYMENT_CONFIG[booking.payments?.[0]?.payment_status ?? 'unpaid'];

  // ユーザーのイニシャル（user_idから生成できないので「利」で代替）
  const userInitials = booking.user_id.slice(0, 1).toUpperCase();
  const colors = ['bg-pink-400', 'bg-blue-400', 'bg-violet-400', 'bg-green-400', 'bg-amber-400', 'bg-teal-400'];
  const userColor = colors[parseInt(booking.user_id.slice(0, 2), 16) % colors.length];

  return (
    <div className={`border rounded-xl p-4 ${
      booking.status === 'cancelled' ? 'opacity-60 border-slate-100' :
      booking.payments?.[0]?.payment_status === 'overdue' ? 'border-red-200 bg-red-50/30' :
      'border-slate-100'
    }`}>
      <div className="flex items-start justify-between mb-2.5 gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className={`w-9 h-9 ${userColor} rounded-xl flex items-center justify-center text-white text-sm font-bold flex-shrink-0`}>
            {userInitials}
          </div>
          <div className="min-w-0">
            <div className="font-semibold text-slate-800 text-sm">相談者</div>
            <div className="text-xs text-slate-400">
              {booking.scheduled_date} {booking.scheduled_time.slice(0, 5)}〜（{booking.menu_duration}分）
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1.5 flex-shrink-0 flex-wrap justify-end">
          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${status.color}`}>
            {status.label}
          </span>
          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${payment.color}`}>
            {payment.icon} {payment.label}
          </span>
          <div className="text-sm font-bold text-emerald-600">¥{booking.menu_price.toLocaleString()}</div>
        </div>
      </div>

      {booking.concern && (
        <div className="bg-slate-50 rounded-lg p-2.5 mb-3">
          <p className="text-xs text-slate-500">
            <span className="font-semibold text-slate-600">相談内容：</span>
            {booking.concern}
          </p>
        </div>
      )}

      {booking.status === 'confirmed' && (
        <div className="flex gap-2">
          <button className="text-xs bg-blue-600 hover:bg-blue-700 text-white font-semibold px-3 py-1.5 rounded-lg transition-colors">
            Zoomリンクを送る
          </button>
          <Link
            href={`/admin/bookings`}
            className="text-xs border border-slate-200 text-slate-500 font-semibold px-3 py-1.5 rounded-lg hover:bg-slate-50 transition-colors"
          >
            詳細
          </Link>
        </div>
      )}
      {booking.status === 'awaiting_payment' && (
        <p className="text-xs text-blue-600 font-medium">🏦 ユーザーの振込確認待ちです</p>
      )}
      {booking.status === 'requested' && (
        <p className="text-xs text-amber-600 font-medium">⏳ ユーザーが予約申請中です</p>
      )}
    </div>
  );
}

function SimpleRevenueChart({ bookings }: { bookings: ConsultantBooking[] }) {
  // 過去7日の日次売上を計算
  const today = new Date();
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() - (6 - i));
    const key = `${d.getMonth() + 1}/${d.getDate()}`;
    const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const amount = bookings
      .filter((b) => b.scheduled_date === dateStr && b.status === 'completed' && b.payments?.[0]?.payment_status === 'paid')
      .reduce((sum, b) => sum + b.menu_price, 0);
    return { day: key, amount };
  });

  const maxAmount = Math.max(...days.map((d) => d.amount), 1);
  const total = days.reduce((sum, d) => sum + d.amount, 0);

  return (
    <div>
      <div className="flex items-end justify-between gap-1.5 h-24 mb-1">
        {days.map((d, i) => {
          const height = d.amount === 0 ? 4 : Math.max(8, Math.round((d.amount / maxAmount) * 88));
          const isToday = i === 6;
          return (
            <div key={d.day} className="flex-1 flex flex-col items-center justify-end gap-1">
              {d.amount > 0 && (
                <span className="text-xs text-slate-400 font-medium">
                  {(d.amount / 1000).toFixed(0)}k
                </span>
              )}
              <div
                className={`w-full rounded-t-md transition-all ${isToday ? 'bg-blue-500' : d.amount === 0 ? 'bg-slate-100' : 'bg-blue-200'}`}
                style={{ height: `${height}px` }}
              />
            </div>
          );
        })}
      </div>
      <div className="flex justify-between gap-1.5">
        {days.map((d) => (
          <div key={d.day} className="flex-1 text-center text-xs text-slate-400">
            {d.day}
          </div>
        ))}
      </div>
      <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between">
        <span className="text-xs text-slate-500">過去7日間合計</span>
        <span className="text-sm font-bold text-slate-800">¥{total.toLocaleString()}</span>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const router = useRouter();
  const [tab, setTab] = useState<'upcoming' | 'past'>('upcoming');
  const [consultant, setConsultant] = useState<ConsultantInfo | null>(null);
  const [bookings, setBookings] = useState<ConsultantBooking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/consultant/bookings')
      .then((res) => {
        if (res.status === 401) { router.push('/login?redirect=/teach/dashboard'); return null; }
        if (res.status === 404) { router.push('/teach/profile'); return null; }
        return res.json();
      })
      .then((data) => {
        if (data) {
          setConsultant(data.consultant);
          setBookings(data.bookings ?? []);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [router]);

  const today = new Date().toISOString().slice(0, 10);
  const upcomingBookings = bookings.filter(
    (b) => b.scheduled_date >= today && b.status !== 'cancelled' && b.status !== 'completed'
  );
  const pastBookings = bookings.filter(
    (b) => b.scheduled_date < today || b.status === 'completed' || b.status === 'cancelled'
  );

  // 今月の集計
  const currentMonth = new Date().toISOString().slice(0, 7);
  const thisMonthBookings = bookings.filter(
    (b) => b.scheduled_date.startsWith(currentMonth) && b.status === 'completed' && b.payments?.[0]?.payment_status === 'paid'
  );
  const thisMonthRevenue = thisMonthBookings.reduce((sum, b) => sum + b.menu_price, 0);
  const totalCompleted = bookings.filter((b) => b.status === 'completed').length;

  if (loading) {
    return (
      <div className="min-h-screen">
        <Header />
        <main className="max-w-5xl mx-auto px-4 py-20 flex items-center justify-center">
          <span className="w-6 h-6 border-2 border-slate-200 border-t-slate-600 rounded-full animate-spin mr-3" />
          <span className="text-slate-400">読み込み中...</span>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Header />
      <main className="max-w-5xl mx-auto px-4 py-10">
        {/* Page header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">ダッシュボード</h1>
            <p className="text-slate-500 text-sm mt-1">
              {consultant ? `${consultant.name} さん、おつかれさまです！` : 'おつかれさまです！'}
            </p>
          </div>
          {consultant && (
            <Link href={`/consultants/${consultant.id}`} className="text-sm text-blue-600 hover:underline font-medium hidden sm:block">
              公開プロフィールを見る →
            </Link>
          )}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
          {[
            { label: '今月の相談件数', value: `${thisMonthBookings.length}件`, icon: '📅', color: 'text-blue-600', sub: '完了済み' },
            { label: '今月の売上', value: `¥${thisMonthRevenue.toLocaleString()}`, icon: '💰', color: 'text-emerald-600', sub: '入金確認済み' },
            { label: '累計相談件数', value: `${totalCompleted}件`, icon: '💬', color: 'text-violet-600', sub: '完了済み合計' },
            { label: '平均評価', value: consultant ? String(consultant.rating.toFixed(1)) : '-', icon: '★', color: 'text-amber-500', sub: `${consultant?.review_count ?? 0}件のレビュー` },
          ].map((stat) => (
            <div key={stat.label} className="bg-white rounded-2xl border border-slate-100 p-4">
              <div className="text-xl mb-1">{stat.icon}</div>
              <div className={`text-2xl font-bold ${stat.color} leading-tight`}>{stat.value}</div>
              <div className="text-xs text-slate-400 mt-0.5">{stat.label}</div>
              <div className="text-xs text-slate-500 mt-1">{stat.sub}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Bookings — main column */}
          <div className="lg:col-span-2 space-y-5">
            <div className="bg-white rounded-2xl border border-slate-100">
              <div className="flex border-b border-slate-100">
                <button
                  onClick={() => setTab('upcoming')}
                  className={`flex-1 py-4 text-sm font-semibold transition-colors rounded-tl-2xl ${
                    tab === 'upcoming' ? 'text-blue-600 border-b-2 border-blue-600 -mb-px' : 'text-slate-400 hover:text-slate-600'
                  }`}
                >
                  今後の予約
                  <span className="ml-1.5 text-xs bg-blue-100 text-blue-600 px-1.5 py-0.5 rounded-full">
                    {upcomingBookings.length}
                  </span>
                </button>
                <button
                  onClick={() => setTab('past')}
                  className={`flex-1 py-4 text-sm font-semibold transition-colors rounded-tr-2xl ${
                    tab === 'past' ? 'text-blue-600 border-b-2 border-blue-600 -mb-px' : 'text-slate-400 hover:text-slate-600'
                  }`}
                >
                  過去の相談
                  <span className="ml-1.5 text-xs bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded-full">
                    {pastBookings.length}
                  </span>
                </button>
              </div>

              <div className="p-5 space-y-3">
                {tab === 'upcoming' ? (
                  upcomingBookings.length > 0
                    ? upcomingBookings.map((b) => <BookingItem key={b.id} booking={b} />)
                    : <p className="text-center text-slate-400 text-sm py-8">今後の予約はありません</p>
                ) : (
                  pastBookings.length > 0
                    ? pastBookings.map((b) => <BookingItem key={b.id} booking={b} />)
                    : <p className="text-center text-slate-400 text-sm py-8">過去の相談はありません</p>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Weekly revenue chart */}
            <div className="bg-white rounded-2xl border border-slate-100 p-5">
              <h3 className="font-bold text-slate-800 mb-4 text-sm">売上トレンド（過去7日）</h3>
              <SimpleRevenueChart bookings={bookings} />
            </div>

            {/* Monthly summary */}
            <div className="bg-emerald-50 rounded-2xl p-5">
              <h3 className="font-bold text-slate-800 mb-3 text-sm">今月の売上サマリー</h3>
              <div className="text-3xl font-bold text-emerald-600 mb-0.5">
                ¥{thisMonthRevenue.toLocaleString()}
              </div>
              <div className="text-xs text-slate-500 mb-4">手数料15%控除後：¥{Math.round(thisMonthRevenue * 0.85).toLocaleString()}</div>
              <Link
                href="/teach/earnings"
                className="block w-full text-center bg-emerald-500 hover:bg-emerald-600 text-white font-semibold py-2.5 rounded-xl text-sm transition-colors"
              >
                売上・振込を管理
              </Link>
            </div>

            {/* Profile & links */}
            {consultant && (
              <div className="bg-white rounded-2xl border border-slate-100 p-5">
                <h3 className="font-bold text-slate-800 mb-3 text-sm">プロフィール</h3>
                <div className="flex items-center gap-3 mb-4">
                  <div className={`w-11 h-11 ${consultant.avatar_color} rounded-xl flex items-center justify-center text-white font-bold`}>
                    {consultant.initials}
                  </div>
                  <div>
                    <div className="font-semibold text-slate-800 text-sm">{consultant.name}</div>
                    <StarRating rating={consultant.rating} reviewCount={consultant.review_count} size="sm" />
                  </div>
                </div>
                <div className="space-y-2">
                  {[
                    { href: '/teach/profile', label: 'プロフィールを編集' },
                    { href: '/teach/menu', label: '相談メニューを編集' },
                    { href: '/teach/calendar', label: 'カレンダーを設定' },
                    { href: '/teach/reviews', label: 'レビューを管理' },
                  ].map((link) => (
                    <Link key={link.href} href={link.href} className="block text-sm text-blue-600 hover:underline">
                      {link.label}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
