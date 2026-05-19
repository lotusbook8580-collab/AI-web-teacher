'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

const NAV_ITEMS = [
  { href: '/admin', label: 'ダッシュボード', icon: '📊', exact: true },
  { href: '/admin/users', label: 'ユーザー管理', icon: '👥' },
  { href: '/admin/consultants', label: 'コンサルタント管理', icon: '🎓' },
  { href: '/admin/bookings', label: '予約管理', icon: '📅' },
  { href: '/admin/payments', label: '入金管理', icon: '💳' },
  { href: '/admin/reports', label: 'レポート', icon: '📈' },
];

export function AdminNav() {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    router.push('/admin/login');
    router.refresh();
  };

  return (
    <header className="bg-slate-900 text-white px-4 py-3 flex items-center justify-between shadow-lg">
      <div className="flex items-center gap-6">
        <Link href="/admin" className="flex items-center gap-2.5">
          <div className="w-7 h-7 bg-blue-500 rounded-lg flex items-center justify-center text-xs font-bold">
            AI
          </div>
          <span className="font-bold text-sm hidden sm:block">管理パネル</span>
        </Link>

        {/* Nav */}
        <nav className="hidden md:flex items-center gap-1">
          {NAV_ITEMS.map((item) => {
            const active = item.exact ? pathname === item.href : pathname.startsWith(item.href) && item.href !== '/admin';
            const isExactMatch = item.exact && pathname === item.href;
            const isActive = isExactMatch || (!item.exact && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  isActive
                    ? 'bg-slate-700 text-white'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="flex items-center gap-3">
        <Link href="/" className="text-slate-400 hover:text-white text-xs transition-colors hidden sm:block">
          サイトを見る →
        </Link>
        <button
          onClick={handleLogout}
          className="text-xs bg-slate-700 hover:bg-red-800 px-3 py-1.5 rounded-lg transition-colors text-slate-300 hover:text-white"
        >
          ログアウト
        </button>
      </div>
    </header>
  );
}
