'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  HeartHandshake,
  LayoutDashboard,
  IndianRupee,
  Megaphone,
  Users,
  Images,
  MessageSquare,
  Settings,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

const MENU_ITEMS = [
  { label: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Donations', href: '/admin/donations', icon: IndianRupee },
  { label: 'Campaigns', href: '/admin/campaigns', icon: Megaphone },
  { label: 'Volunteers', href: '/admin/volunteers', icon: Users },
  { label: 'Gallery Management', href: '/admin/gallery', icon: Images },
  {
    label: 'Contact Messages',
    href: '/admin/messages',
    icon: MessageSquare,
    badgeKey: 'unreadMessages',
  },
  { label: 'Website Settings', href: '/admin/settings', icon: Settings },
];

export default function AdminSidebar({ admin }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [unreadMessages, setUnreadMessages] = useState(0);

  useEffect(() => {
    let active = true;
    async function loadBadge() {
      try {
        const res = await fetch('/api/admin/overview');
        if (!res.ok) return;
        const json = await res.json();
        if (active) {
          setUnreadMessages(json?.overview?.unreadMessages || 0);
        }
      } catch {
        // Ignore silent badge refresh error
      }
    }
    loadBadge();
    return () => {
      active = false;
    };
  }, [pathname]);

  const handleLogout = async () => {
    try {
      await fetch('/api/admin/auth', { method: 'DELETE' });
      const supabase = createClient();
      await supabase.auth.signOut();
    } finally {
      router.push('/admin/login');
      router.refresh();
    }
  };

  const navContent = (
    <div className="flex h-full flex-col justify-between bg-[#143024] px-4 py-6 text-[#FAF8F3]">
      <div>
        <div className="flex items-center gap-3 border-b border-[#294A3B] px-2 pb-6">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#C89D42] text-[#143024]">
            <HeartHandshake className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="truncate font-serif text-xl font-bold text-white">
              JANASEVA
            </p>
            <p className="truncate text-[11px] text-[#DCE4DF]">
              {admin?.email || 'Admin'} ({admin?.role || 'admin'})
            </p>
          </div>
        </div>

        <nav className="mt-6 space-y-1.5" aria-label="Admin Navigation">
          {MENU_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            const badgeCount =
              item.badgeKey === 'unreadMessages' ? unreadMessages : 0;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  active
                    ? 'bg-[#C89D42] font-semibold text-[#143024] shadow-sm'
                    : 'text-[#DCE4DF] hover:bg-[#1B4332] hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {badgeCount > 0 && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                      active
                        ? 'bg-[#143024] text-[#FAF8F3]'
                        : 'bg-[#C89D42] text-[#143024]'
                    }`}
                  >
                    {badgeCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-[#294A3B] pt-4">
        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm text-[#DCE4DF] hover:bg-[#1B4332] hover:text-white"
        >
          <ExternalLink className="h-4 w-4" />
          <span>View Public Website</span>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium text-red-200 hover:bg-red-900/40 hover:text-white"
        >
          <LogOut className="h-4 w-4" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-[#294A3B] bg-[#143024] px-4 py-3 text-white lg:hidden">
        <span className="font-serif text-xl font-bold">
          JANASEVA Admin
        </span>
        <button
          type="button"
          onClick={() => setOpen((p) => !p)}
          className="rounded-lg border border-[#2D5544] p-2"
          aria-label="Toggle admin sidebar"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setOpen(false)}
        >
          <div className="h-full w-72" onClick={(e) => e.stopPropagation()}>
            {navContent}
          </div>
        </div>
      )}

      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:block lg:w-72">
        {navContent}
      </aside>
    </>
  );
}
