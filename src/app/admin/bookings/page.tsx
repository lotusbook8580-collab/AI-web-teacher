import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getAdminSession } from '@/lib/auth';
import { AdminNav } from '@/components/admin/AdminNav';
import { fetchConsultants } from '@/lib/consultants-db';
import { createAdminSupabaseClient } from '@/lib/supabase-server';

export const metadata: Metadata = { title: '予約管理' };

const STATUS_CONFIG = {
  completed: { label: '完了', color: 'bg-emerald-100 text-emerald-700' },
  confirmed: { label: '予約確定', color: 'bg-blue-100 text-blue-700' },
  requested: { label: '申込中', color: 'bg-amber-100 text-amber-700' },
  awaiting_payment: { label: '支払い待ち', color: 'bg-orange-100 text-orange-700' },
  cancelled: { label: 'キャンセル', color: 'bg-red-50 text-red-500' },
};

export default async function AdminBookingsPage() {
  const isAdmin = await getAdminSession();
  if (!isAdmin) redirect('/admin/login');

  const supabase = createAdminSupabaseClient();

  const [consultants, bookingsRes, profilesRes] = await Promise.all([
    fetchConsultants(),
    supabase
      .from('bookings')
      .select('id, user_id, consultant_id, menu_duration, menu_price, scheduled_date, scheduled_time, status, created_at')
      .order('created_at', { ascending: false }),
    supabase.from('profiles').select('id, name, email'),
  ]);

  const allBookings = bookingsRes.data ?? [];
  const profileMap = new Map((profilesRes.data ?? []).map((p) => [p.id, p]));
  const consultantMap = new Map(consultants.map((c) => [c.id, c]));

  const totalRevenue = allBookings
    .filter((b) => b.status === 'completed')
    .reduce((s, b) => s + b.menu_price, 0);

  return (
    <div className="min-h-screen bg-slate-100">
      <AdminNav />
      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-bold text-slate-800">予約管理</h1>
            <p className="text-slate-500 text-sm mt-0.5">全予約の確認・管理</p>
          </div>
          <div className="text-xs bg-white border border-slate-200 rounded-xl px-4 py-2 text-slate-600">
            累計売上: <span className="font-bold text-emerald-600">¥{totalRevenue.toLocaleString()}</span>
          </div>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          {(['completed', 'confirmed', 'cancelled'] as const).map((s) => {
            const count = allBookings.filter((b) => b.status === s).length;
            const { label, color } = STATUS_CONFIG[s];
            return (
              <div key={s} className="bg-white rounded-2xl border border-slate-100 p-4 text-center">
                <div className="text-2xl font-bold text-slate-800 mb-1">{count}件</div>
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${color}`}>{label}</span>
              </div>
            );
          })}
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
          {allBookings.length === 0 ? (
            <div className="p-16 text-center text-slate-400">予約データがありません</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 text-left border-b border-slate-100">
                    <th className="px-5 py-3 text-xs font-semibold text-slate-500">利用者</th>
                    <th className="px-5 py-3 text-xs font-semibold text-slate-500">コンサルタント</th>
                    <th className="px-5 py-3 text-xs font-semibold text-slate-500">日時</th>
                    <th className="px-5 py-3 text-xs font-semibold text-slate-500 text-center">時間</th>
                    <th className="px-5 py-3 text-xs font-semibold text-slate-500 text-right">金額</th>
                    <th className="px-5 py-3 text-xs font-semibold text-slate-500">状態</th>
                  </tr>
                </thead>
                <tbody>
                  {allBookings.map((b) => {
                    const profile = profileMap.get(b.user_id);
                    const c = consultantMap.get(b.consultant_id);
                    const statusKey = b.status as keyof typeof STATUS_CONFIG;
                    const { label, color } = STATUS_CONFIG[statusKey] ?? { label: b.status, color: 'bg-slate-100 text-slate-500' };
                    return (
                      <tr key={b.id} className="border-t border-slate-50 hover:bg-slate-50/50 transition-colors">
                        <td className="px-5 py-3.5">
                          <div className="font-medium text-slate-700 text-xs">{profile?.name ?? '不明'}</div>
                          <div className="text-slate-400 text-xs">{profile?.email ?? ''}</div>
                        </td>
                        <td className="px-5 py-3.5">
                          {c && (
                            <div className="flex items-center gap-2">
                              <div className={`w-6 h-6 rounded-md ${c.avatarColor} flex items-center justify-center text-white text-xs font-bold`}>{c.initials}</div>
                              <span className="text-slate-600 text-xs">{c.name}</span>
                            </div>
                          )}
                        </td>
                        <td className="px-5 py-3.5 text-slate-500 text-xs">{b.scheduled_date} {b.scheduled_time}</td>
                        <td className="px-5 py-3.5 text-center text-slate-500 text-xs">{b.menu_duration}分</td>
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
      </main>
    </div>
  );
}
