import { redirect } from 'next/navigation';
import { getAuthenticatedAdmin } from '@/lib/auth';
import AdminSidebar from '@/components/admin/AdminSidebar';

export const dynamic = 'force-dynamic';

export default async function ProtectedAdminLayout({ children }) {
  const auth = await getAuthenticatedAdmin();
  if (auth.error || !auth.admin) {
    redirect('/admin/login');
  }

  return (
    <div className="min-h-screen bg-[#FAF8F3]">
      <AdminSidebar admin={auth.admin} />
      <div className="lg:pl-72">
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
