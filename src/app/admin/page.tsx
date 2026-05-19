import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getAdminSession } from '@/lib/auth';
import { AdminNav } from '@/components/admin/AdminNav';
import { fetchConsultants } from '@/lib/consultants-db';
import { createAdminSupabaseClient } from '@/lib/supabase-server';

export const metadata: Metadata = {
  title: 'ダッシュボード',
  robots: { index: false, follow: false },
};

const STATUS_CONFIG = {
  completed: { label: '完了', color: 'bg-emerald-100 text-emerald-700' },
  confirmed: { label: '予約確定', color: 'bg-blue-100 text-blue-700' },
  requested: { label: '申込中', color: 'bg-amber-100 text-amber-700' },
  awaiting_payment: { label: '支払い待ち', color: 'bg-orange-100 text-orange-700' },
  cancelled: { label: 'キャンセル', color: 'bg-red-50 text-red-500' },
};

export default async function AdminPage() {
  const isAdmin = await getAdminSession();
  if (!isAdmin) redirect('/admin/login');

  const supabase = createAdminSupabaseClient();

  // 並列でデータ取得
  const [consultants, bookingsRes, profilesRes] = await Promise.all([
    fetchConsultants(),
    supabase
      .from('bookings')
      .select('id, user_id, consultant_id, menu_duration, menu_price, scheduled_date, scheduled_time, status, created_at')
      .order('created_at', { ascending: false })
      .limit(50),
    supabase
      .from('profiles')
      .select('id, name, email, created_at')
      .order('created_at', { ascending: false }),
  ]);

  const allBookings = bookingsRes.data ?? [];
  const allUsers = profilesRes.data ?? [];

  // ユーザー名マップ
  const profileMap = new Map(allUsers.map((p) => [p.id, p]));

  // コンサルタント名マップ
  const consultantMap = new Map(consultants.map((c) => [c.id, c]));

  const totalRevenue = allBookings
    .filter((b) => b.status === 'completed')
    .reduce((s, b) => s + b.menu_price, 0);

  // コンサルタント別売上
  const consultantStats = consultants.map((c) => {
    const bks = allBookings.filter((b) => b.consultant_id === c.id);
    const revenue = bks
      .filter((b) => b.status === 'completed')
      .reduce((s, b) => s + b.menu_price, 0);
    return { consultant: c, bookingCount: bks.length, revenue };
  }).sort((a, b) => b.revenue - a.revenue);

  // 最近の予約（先頭10件）
  const recentBookings = allBookings.slice(0, 10);

  return (
    <div className="min-h-screen bg-slate-100">
      <AdminNav />
      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-xl font-bold text-slate-800">ダッシュボード</h1>
          <p className="text-slate-500 text-sm mt-0.5">管理者概要</p>
        </div>

        {/* KPI */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: '累計売上', value: `¥${totalRevenue.toLocaleString()}`, icon: '💰', color: 'text-emerald-600', bg: 'bg-emerald-50' },
            { label: '総予約数', value: `${allBookings.length}件`, icon: '📅', color: 'text-blue-600', bg: 'bg-blue-50' },
            { label: '登録ユーザー', value: `${allUsers.length}名`, icon: '👥', color: 'text-violet-600', bg: 'bg-violet-50' },
            { label: '登録コンサルタント', value: `${consultants.length}名`, icon: '🎓', color: 'text-amber-600', bg: 'bg-amber-50' },
          ].map((stat) => (
            <div key={stat.label} className="bg-white rounded-2xl border border-slate-100 p-5">
              <div className={`w-9 h-9 ${stat.bg} rounded-xl flex items-center justify-center text-lg mb-3`}>{stat.icon}</div>
              <div className={`text-2xl font-bold ${stat.color} mb-0.5`}>{stat.value}</div>
              <div className="text-slate-500 text-xs">{stat.label}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 最近の予約 */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="font-bold text-slate-800 text-sm">最近の予約</h2>
              <Link href="/admin/bookings" className="text-xs text-blue-600 hover:underline">すべて見る →</Link>
            </div>
            {recentBookings.length === 0 ? (
              <div className="p-10 text-center text-slate-400 text-sm">予約データがありません</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50 text-left">
                      <th className="px-5 py-3 text-xs font-semibold text-slate-500">利用者</th>
                      <th className="px-5 py-3 text-xs font-semibold text-slate-500">相談相手</th>
                      <th className="px-5 py-3 text-xs font-semibold text-slate-500">日時</th>
                      <th className="px-5 py-3 text-xs font-semibold text-slate-500 text-right">金額</th>
                      <th className="px-5 py-3 text-xs font-semibold text-slate-500">状態</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentBookings.map((b) => {
                      const profile = profileMap.get(b.user_id);
                      const c = consultantMap.get(b.consultant_id);
                      const statusKey = b.status as keyof typeof STATUS_CONFIG;
                      const { label, color } = STATUS_CONFIG[statusKey] ?? { label: b.status, color: 'bg-slate-100 text-slate-500' };
                      return (
                        <tr key={b.id} className="border-t border-slate-50 hover:bg-slate-50/50 transition-colors">
                          <td className="px-5 py-3.5 font-medium text-slate-700 text-xs">{profile?.name ?? '不明'}</td>
                          <td className="px-5 py-3.5">
                            {c && (
                              <div className="flex items-center gap-2">
                                <div className={`w-6 h-6 rounded-md ${c.avatarColor} flex items-center justify-center text-white text-xs font-bold`}>{c.initials}</div>
                                <span className="text-slate-600 text-xs">{c.name}</span>
                              </div>
                            )}
                          </td>
                          <td className="px-5 py-3.5 text-slate-500 text-xs">{b.scheduled_date} {b.scheduled_time}</td>
                          <td className="px-5 py-3.5 text-right font-semibold text-slate-700 text-xs">¥{b.menu_price.toLocaleString()}</td>
                          <td className="px-5 py-3.5">
                            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${color}`}>{label}</span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* サイドバー */}
          <div className="space-y-4">
            {/* コンサルタント売上 */}
            <div className="bg-white rounded-2xl border border-slate-100 p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-slate-800 text-sm">売上ランキング</h2>
                <Link href="/admin/consultants" className="text-xs text-blue-600 hover:underline">管理 →</Link>
              </div>
              {consultantStats.filter((s) => s.revenue > 0).length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-4">データなし</p>
              ) : (
                <div className="space-y-3">
                  {consultantStats.slice(0, 5).map((s, i) => (
                    <div key={s.consultant.id} className="flex items-center gap-3">
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${i === 0 ? 'bg-amber-400 text-white' : i === 1 ? 'bg-slate-300 text-white' : i === 2 ? 'bg-amber-600 text-white' : 'bg-slate-100 text-slate-400'}`}>
                        {i + 1}
                      </div>
                      <div className={`w-7 h-7 rounded-lg ${s.consultant.avatarColor} flex items-center justify-center text-white text-xs font-bold flex-shrink-0`}>
                        {s.consultant.initials}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-semibold text-slate-700 truncate">{s.consultant.name}</div>
                        <div className="text-xs text-slate-400">{s.bookingCount}件</div>
                      </div>
                      <div className="text-sm font-bold text-slate-700 flex-shrink-0">¥{s.revenue.toLocaleString()}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* クイックナビ */}
            <div className="bg-white rounded-2xl border border-slate-100 p-5">
              <h2 className="font-bold text-slate-800 text-sm mb-3">管理メニュー</h2>
              <div className="space-y-1.5">
                {[
                  { href: '/admin/users', label: 'ユーザー一覧・管理', icon: '👥', badge: `${allUsers.length}名` },
                  { href: '/admin/consultants', label: 'コンサルタント管理', icon: '🎓', badge: `${consultants.length}名` },
                  { href: '/admin/bookings', label: '全予約を管理', icon: '📅', badge: `${allBookings.length}件` },
                  { href: '/admin/reports', label: 'レポート・分析', icon: '📈', badge: null },
                ].map((link) => (
                  <Link key={link.href} href={link.href}
                    className="flex items-center gap-2.5 text-xs text-slate-600 hover:text-blue-600 hover:bg-blue-50 px-3 py-2.5 rounded-lg transition-colors group"
                  >
                    <span>{link.icon}</span>
                    <span className="flex-1">{link.label}</span>
                    {link.badge && <span className="text-slate-400 group-hover:text-blue-400 font-semibold">{link.badge}</span>}
                    <span className="text-slate-300 group-hover:text-blue-400">›</span>
                  </Link>
                ))}
              </div>
            </div>

            {/* 登録状況 */}
            <div className="bg-slate-800 rounded-2xl p-5 text-white">
              <h3 className="font-bold text-sm mb-3">登録状況</h3>
              <div className="space-y-2.5">
                {[
                  { label: '登録相談相手', value: `${consultants.length}名` },
                  { label: '初心者向け', value: `${consultants.filter((c) => c.level === 'beginner').length}名` },
                  { label: '中級者向け', value: `${consultants.filter((c) => c.level === 'intermediate').length}名` },
                  { label: '人気コンサルタント', value: `${consultants.filter((c) => c.isPopular).length}名` },
                ].map((s) => (
                  <div key={s.label} className="flex items-center justify-between">
                    <span className="text-slate-400 text-xs">{s.label}</span>
                    <span className="font-bold text-sm">{s.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
