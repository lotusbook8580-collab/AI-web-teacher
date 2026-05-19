import { redirect } from 'next/navigation';
import { getAdminSession } from '@/lib/auth';
import AdminPaymentsClient from './AdminPaymentsClient';

export default async function AdminPaymentsPage() {
  const session = await getAdminSession();
  if (!session) redirect('/admin/login');

  return <AdminPaymentsClient />;
}
