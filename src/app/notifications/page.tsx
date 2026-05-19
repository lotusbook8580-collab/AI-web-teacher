'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

type NotifType = 'booking' | 'review' | 'system' | 'message';

interface Notification {
  id: string;
  type: NotifType;
  title: string;
  body: string;
  href: string;
  date: string;
  read: boolean;
}

const INITIAL: Notification[] = [
  {
    id: 'n1',
    type: 'booking',
    title: '予約が確定しました',
    body: '田中 美咲さんとの相談（4月28日 10:00〜）が確定しました。',
    href: '/mypage',
    date: '2026-04-23 09:12',
    read: false,
  },
  {
    id: 'n2',
    type: 'message',
    title: '田中 美咲さんからメッセージが届きました',
    body: '「当日はZoomリンクをお送りします。ご不明な点があればお気軽に！」',
    href: '/messages',
    date: '2026-04-23 09:30',
    read: false,
  },
  {
    id: 'n3',
    type: 'review',
    title: 'レビューをお願いします',
    body: '山田 誠さんとの相談が完了しました。ぜひレビューをお書きください。',
    href: '/review/4',
    date: '2026-04-22 18:00',
    read: false,
  },
  {
    id: 'n4',
    type: 'system',
    title: 'AI相性診断が新しくなりました',
    body: 'より精度の高いマッチングが可能になりました。ぜひ試してみてください。',
    href: '/diagnose',
    date: '2026-04-20 12:00',
    read: true,
  },
  {
    id: 'n5',
    type: 'booking',
    title: '相談リマインド',
    body: '明日14:00に佐藤 健さんとの相談があります。事前に準備しておきましょう。',
    href: '/mypage',
    date: '2026-04-19 08:00',
    read: true,
  },
  {
    id: 'n6',
    type: 'system',
    title: 'お気に入りの相談相手が新しいメニューを追加しました',
    body: '田中 美咲さんが「90分コース」を追加しました。',
    href: '/consultants/1',
    date: '2026-04-17 14:30',
    read: true,
  },
];

const TYPE_CONFIG: Record<NotifType, { icon: string; color: string }> = {
  booking: { icon: '📅', color: 'bg-blue-100' },
  review: { icon: '⭐', color: 'bg-amber-100' },
  system: { icon: '📢', color: 'bg-slate-100' },
  message: { icon: '💬', color: 'bg-emerald-100' },
};

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState(INITIAL);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAllRead = () =>
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));

  const markRead = (id: string) =>
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );

  return (
    <div className="min-h-screen">
      <Header />
      <main className="max-w-2xl mx-auto px-4 py-10">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-bold text-slate-800">お知らせ</h1>
            {unreadCount > 0 && (
              <p className="text-sm text-slate-500 mt-0.5">未読 {unreadCount}件</p>
            )}
          </div>
          {unreadCount > 0 && (
            <button
              onClick={markAllRead}
              className="text-sm text-blue-600 hover:underline font-medium"
            >
              すべて既読にする
            </button>
          )}
        </div>

        {notifications.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-4xl mb-3">🔔</div>
            <p className="text-slate-500">お知らせはありません</p>
          </div>
        ) : (
          <div className="space-y-2">
            {notifications.map((n) => {
              const cfg = TYPE_CONFIG[n.type];
              return (
                <Link
                  key={n.id}
                  href={n.href}
                  onClick={() => markRead(n.id)}
                  className={`flex items-start gap-4 p-4 rounded-2xl border transition-colors hover:shadow-sm ${
                    n.read
                      ? 'bg-white border-slate-100'
                      : 'bg-blue-50/60 border-blue-100'
                  }`}
                >
                  <div className={`w-10 h-10 rounded-xl ${cfg.color} flex items-center justify-center text-lg flex-shrink-0 mt-0.5`}>
                    {cfg.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className={`text-sm font-semibold ${n.read ? 'text-slate-700' : 'text-slate-900'}`}>
                        {n.title}
                      </p>
                      {!n.read && (
                        <span className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0 mt-1.5" />
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{n.body}</p>
                    <p className="text-xs text-slate-400 mt-1.5">{n.date}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
