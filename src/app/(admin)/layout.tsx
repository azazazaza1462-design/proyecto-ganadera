import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import Sidebar from '@/components/admin/Sidebar';
import SessionProvider from '@/components/providers/SessionProvider';

export const dynamic = 'force-dynamic';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect('/auth/login');

  return (
    <SessionProvider>
      <div className="md:flex min-h-screen">
        <Sidebar rol={session.user.rol} nombre={session.user.nombre} />
        <main className="flex-1 min-w-0">
          <div className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">{children}</div>
        </main>
      </div>
    </SessionProvider>
  );
}
