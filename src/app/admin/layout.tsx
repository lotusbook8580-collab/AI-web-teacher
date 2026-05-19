import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getAdminSession } from '@/lib/auth';
import { AdminNav } from '@/components/admin/AdminNav';

export const metadata: Metadata = {
  title: { default: '管理者パネル', template: '%s | 管理パネル' },
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // ログインページは認証不要
  return (
    <div className="min-h-screen bg-slate-100">
      {children}
    </div>
  );
}
