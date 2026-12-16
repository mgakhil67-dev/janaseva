import { redirect } from 'next/navigation';
import { getAuthenticatedAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function AdminIndexPage() {
  const auth = await getAuthenticatedAdmin();
  if (auth.error || !auth.admin) {
    redirect('/admin/login');
  }
  redirect('/admin/dashboard');
}
