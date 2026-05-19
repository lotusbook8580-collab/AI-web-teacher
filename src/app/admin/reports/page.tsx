import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getAdminSession } from '@/lib/auth';
import { AdminNav } from '@/components/admin/AdminNav';
import { fetchConsultants } from '@/lib/consultants-db';
import { createAdminSupabaseClient } from '@/lib/supabase-server';

export const metadata: Metadata = { title: 'レポート' };

const MONTH_LABELS = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];

export default async function AdminReportsPage() {
  const isAdmin = await getAdminSession();
  if (!isAdmin) redirect('/admin/login');

  const supabase = createAdminSupabaseClient();

  const [consultants, bookingsRes] = await Promise.all([
    fetchConsultants(),
    supabase
      .from('bookings')
      .select('menu_price, created_at, status')
      .eq('status', 'completed'),
  ]);

  const completedBookings = bookingsRes.data ?? [];

  // 直近12ヶ月の月別データを集計
  const now = new Date();
  const monthlyMap = new Map<string, { revenue: number; bookings: number }>();

  // 直近12ヶ月のキーを初期化
  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    monthlyMap.set(key, { revenue: 0, bookings: 0 });
  }

  // 予約データを月別に集計
  for (const b of completedBookings) {
    const d = new Date(b.created_at);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    if (monthlyMap.has(key)) {
      const entry = monthlyMap.get(key)!;
      entry.revenue += b.menu_price;
      entry.bookings += 1;
    }
  }

  const monthlyData = Array.from(monthlyMap.entries()).map(([key, val]) => {
    const month = parseInt(key.split('-')[1], 10);
    return { month: MONTH_LABELS[month - 1], ...val };
  });

  const maxRevenue = Math.max(...monthlyData.map((d) => d.revenue), 1);
  const totalRevenue = completedBookings.reduce((s, b) => s + b.menu_price, 0);
  const totalBookings = completedBookings.length;

  return (
    <div className="min-h-screen bg-slate-100">
      <AdminNav />
      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-xl font-bold text-slate-800">レポート・分析</h1>
          <p className="text-slate-500 text-sm mt-0.5">サービス全体の推移と分析</p>
        </div>

        {/* Summary KPI */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
          {[
            { label: '累計売上（完了）', value: `¥${totalRevenue.toLocaleString()}`, color: 'text-emerald-600' },
            { label: '完了予約数', value: `${totalBookings}件`, color: 'text-blue-600' },
            { label: '登録コンサルタント', value: `${consultants.length}名`, color: 'text-violet-600' },
          ].map((s) => (
            <div key={s.label} className="bg-white rounded-2xl border border-slate-100 p-5">
              <div className={`text-2xl font-bold ${s.color} mb-0.5`}>{s.value}</div>
              <div className="text-xs text-slate-500">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Revenue chart */}
        <div className="bg-white rounded-2xl border border-slate-100 p-6 mb-6">
          <h2 className="font-bold text-slate-800 text-sm mb-6">月別売上推移（直近12ヶ月）</h2>
          <div className="flex items-end gap-2 h-40 overflow-x-auto">
            {monthlyData.map((d) => {
              const height = (d.revenue / maxRevenue) * 100;
              return (
                <div key={d.month} className="flex-1 min-w-[40px] flex flex-col items-center gap-2">
                  <div className="text-xs font-bold text-slate-700">
                    {d.revenue > 0 ? `¥${(d.revenue / 1000).toFixed(1)}k` : '—'}
                  </div>
                  <div className="w-full bg-slate-100 rounded-t-lg relative" style={{ height: '100px' }}>
                    <div
                      className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-blue-600 to-blue-400 rounded-t-lg transition-all"
                      style={{ height: `${height}%` }}
                    />
                  </div>
                  <div className="text-xs text-slate-500">{d.month}</div>
                  <div className="text-xs text-slate-400">{d.bookings}件</div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Level breakdown */}
          <div className="bg-white rounded-2xl border border-slate-100 p-6">
            <h2 className="font-bold text-slate-800 text-sm mb-4">レベル別コンサルタント数</h2>
            {[
              { label: '🌱 初心者向け', count: consultants.filter((c) => c.level === 'beginner').length, color: 'bg-blue-500' },
              { label: '🚀 中級者向け', count: consultants.filter((c) => c.level === 'intermediate').length, color: 'bg-violet-500' },
            ].map((item) => (
              <div key={item.label} className="mb-4">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs text-slate-600">{item.label}</span>
                  <span className="text-xs font-bold text-slate-700">{item.count}名</span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${item.color} rounded-full`}
                    style={{ width: `${consultants.length > 0 ? (item.count / consultants.length) * 100 : 0}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Key metrics */}
          <div className="bg-white rounded-2xl border border-slate-100 p-6">
            <h2 className="font-bold text-slate-800 text-sm mb-4">主要指標</h2>
            <div className="space-y-3">
              {[
                {
                  label: '平均評価',
                  value: consultants.length > 0
                    ? `${(consultants.reduce((s, c) => s + c.rating, 0) / consultants.length).toFixed(2)} / 5.0`
                    : '—',
                  icon: '⭐',
                },
                {
                  label: '総レビュー数',
                  value: `${consultants.reduce((s, c) => s + c.reviewCount, 0)}件`,
                  icon: '💬',
                },
                {
                  label: '最高評価',
                  value: consultants.length > 0
                    ? `⭐ ${Math.max(...consultants.map((c) => c.rating))}`
                    : '—',
                  icon: '🏆',
                },
                {
                  label: '平均最低価格',
                  value: (() => {
                    const withMenus = consultants.filter((c) => c.menus.length > 0);
                    if (withMenus.length === 0) return '—';
                    const avg = withMenus.reduce((s, c) => s + Math.min(...c.menus.map((m) => m.price)), 0) / withMenus.length;
                    return `¥${Math.round(avg).toLocaleString()}`;
                  })(),
                  icon: '💴',
                },
              ].map((m) => (
                <div key={m.label} className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span>{m.icon}</span>
                    <span>{m.label}</span>
                  </div>
                  <span className="font-bold text-slate-800 text-sm">{m.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
