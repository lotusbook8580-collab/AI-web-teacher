import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getAdminSession } from '@/lib/auth';
import { AdminNav } from '@/components/admin/AdminNav';
import { AdminUsersClient } from '@/components/admin/AdminUsersClient';
import { createAdminSupabaseClient } from '@/lib/supabase-server';

export const metadata: Metadata = { title: 'ユーザー管理' };

export default async function AdminUsersPage() {
  const isAdmin = await getAdminSession();
  if (!isAdmin) redirect('/admin/login');

  const supabase = createAdminSupabaseClient();

  const [profilesRes, bookingsRes] = await Promise.all([
    supabase
      .from('profiles')
      .select('id, name, email, created_at')
      .order('created_at', { ascending: false }),
    supabase.from('bookings').select('user_id'),
  ]);

  const profiles = profilesRes.data ?? [];
  const bookingCounts = new Map<string, number>();
  for (const b of bookingsRes.data ?? []) {
    bookingCounts.set(b.user_id, (bookingCounts.get(b.user_id) ?? 0) + 1);
  }

  const users = profiles.map((p) => ({
    id: p.id,
    name: p.name,
    email: p.email,
    joinDate: p.created_at.slice(0, 10),
    status: 'active' as const,
    bookings: bookingCounts.get(p.id) ?? 0,
    lastLogin: p.created_at.slice(0, 10),
  }));

  return (
    <div className="min-h-screen bg-slate-100">
      <AdminNav />
      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-bold text-slate-800">ユーザー管理</h1>
            <p className="text-slate-500 text-sm mt-0.5">登録ユーザーの管理・状態変更</p>
          </div>
          <div className="text-xs text-slate-500 bg-white border border-slate-200 rounded-xl px-4 py-2">
            合計 <span className="font-bold text-slate-800">{users.length}名</span>
          </div>
        </div>
        <AdminUsersClient users={users} />
      </main>
    </div>
  );
}
