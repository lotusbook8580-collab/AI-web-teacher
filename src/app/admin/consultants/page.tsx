import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getAdminSession } from '@/lib/auth';
import { AdminNav } from '@/components/admin/AdminNav';
import { AdminConsultantsClient } from '@/components/admin/AdminConsultantsClient';
import { fetchConsultants } from '@/lib/consultants-db';

export const metadata: Metadata = { title: 'コンサルタント管理' };

export default async function AdminConsultantsPage() {
  const isAdmin = await getAdminSession();
  if (!isAdmin) redirect('/admin/login');

  const consultants = await fetchConsultants();

  return (
    <div className="min-h-screen bg-slate-100">
      <AdminNav />
      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-bold text-slate-800">コンサルタント管理</h1>
            <p className="text-slate-500 text-sm mt-0.5">登録コンサルタントの審査・管理</p>
          </div>
          <div className="text-xs text-slate-500 bg-white border border-slate-200 rounded-xl px-4 py-2">
            合計 <span className="font-bold text-slate-800">{consultants.length}名</span>
          </div>
        </div>
        <AdminConsultantsClient consultants={consultants} />
      </main>
    </div>
  );
}
