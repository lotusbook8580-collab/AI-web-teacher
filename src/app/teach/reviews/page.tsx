'use client';

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { StarRating } from '@/components/ui/StarRating';

type Review = {
  id: string;
  userName: string;
  userInitial: string;
  userColor: string;
  rating: number;
  date: string;
  menu: string;
  comment: string;
  reply?: string;
};


type Filter = 'all' | 'unreplied' | '5' | '4' | 'low';

export default function TeachReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<Filter>('all');
  const [replyOpen, setReplyOpen] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [replySaving, setReplySaving] = useState(false);

  useEffect(() => {
    fetch('/api/consultant/reviews')
      .then((res) => res.json())
      .then((data) => {
        if (data.reviews) setReviews(data.reviews);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    switch (filter) {
      case 'unreplied': return reviews.filter((r) => !r.reply);
      case '5': return reviews.filter((r) => r.rating === 5);
      case '4': return reviews.filter((r) => r.rating === 4);
      case 'low': return reviews.filter((r) => r.rating <= 3);
      default: return reviews;
    }
  }, [filter, reviews]);

  const total = reviews.length;
  const avg = total > 0 ? reviews.reduce((s, r) => s + r.rating, 0) / total : 0;
  const distribution = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: reviews.filter((r) => r.rating === star).length,
  }));
  const unrepliedCount = reviews.filter((r) => !r.reply).length;

  if (loading) {
    return (
      <div className="min-h-screen">
        <Header />
        <main className="max-w-4xl mx-auto px-4 py-10 flex items-center justify-center min-h-[400px]">
          <span className="w-6 h-6 border-2 border-slate-200 border-t-slate-600 rounded-full animate-spin" />
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Header />
      <main className="max-w-4xl mx-auto px-4 py-10">
        <nav className="text-sm text-slate-400 mb-6">
          <Link href="/" className="hover:text-blue-600 transition-colors">トップ</Link>
          <span className="mx-2">›</span>
          <Link href="/teach/dashboard" className="hover:text-blue-600 transition-colors">ダッシュボード</Link>
          <span className="mx-2">›</span>
          <span className="text-slate-600">レビュー管理</span>
        </nav>

        <h1 className="text-2xl font-bold text-slate-800 mb-6">レビュー管理</h1>

        {total === 0 && (
          <div className="bg-white rounded-2xl border border-slate-100 p-16 text-center mb-6">
            <div className="text-4xl mb-4">⭐</div>
            <p className="text-slate-500 font-medium">まだレビューがありません</p>
            <p className="text-slate-400 text-sm mt-1">相談が完了すると、ここにレビューが表示されます</p>
          </div>
        )}

        {total > 0 && (
        <>
        {/* Summary */}
        <section className="bg-white border border-slate-100 rounded-2xl p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="text-center md:text-left">
              <p className="text-xs text-slate-500 font-semibold mb-2">総合評価</p>
              <div className="flex items-center gap-3 justify-center md:justify-start mb-1">
                <p className="text-5xl font-bold text-slate-800">{avg.toFixed(1)}</p>
                <div>
                  <StarRating rating={avg} size="md" />
                  <p className="text-xs text-slate-500 mt-1">{total}件のレビュー</p>
                </div>
              </div>
            </div>
            <div className="space-y-1.5">
              {distribution.map((d) => {
                const pct = total ? (d.count / total) * 100 : 0;
                return (
                  <div key={d.star} className="flex items-center gap-2 text-xs">
                    <span className="w-4 text-slate-500 font-semibold">{d.star}</span>
                    <span className="text-amber-400">★</span>
                    <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-amber-400 rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="text-slate-400 w-6 text-right">{d.count}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Filter tabs */}
        <div className="flex gap-1 mb-5 overflow-x-auto border-b border-slate-200">
          {([
            ['all', `すべて (${total})`],
            ['unreplied', `未返信 (${unrepliedCount})`],
            ['5', '★5のみ'],
            ['4', '★4のみ'],
            ['low', '★3以下'],
          ] as [Filter, string][]).map(([id, label]) => (
            <button
              key={id}
              onClick={() => setFilter(id)}
              className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
                filter === id
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Reviews list */}
        <div className="space-y-4">
          {filtered.length === 0 && (
            <div className="bg-white rounded-2xl border border-slate-100 p-10 text-center text-sm text-slate-500">
              該当するレビューはありません
            </div>
          )}
          {filtered.map((r) => (
            <article key={r.id} className="bg-white border border-slate-100 rounded-2xl p-6">
              <div className="flex items-start gap-4 mb-3">
                <div className={`w-11 h-11 rounded-xl ${r.userColor} flex items-center justify-center text-white font-bold flex-shrink-0`}>
                  {r.userInitial}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="font-bold text-slate-800 text-sm">{r.userName}</span>
                    <span className="text-xs text-slate-400">• {r.menu}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <StarRating rating={r.rating} size="sm" />
                    <span className="text-xs text-slate-400">{r.date}</span>
                  </div>
                </div>
              </div>
              <p className="text-sm text-slate-700 leading-relaxed mb-4 whitespace-pre-wrap">{r.comment}</p>

              {r.reply ? (
                <div className="bg-blue-50 border-l-4 border-blue-400 rounded-r-xl p-4 ml-0 md:ml-6">
                  <p className="text-xs font-bold text-blue-700 mb-1.5">あなたの返信</p>
                  <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">{r.reply}</p>
                </div>
              ) : replyOpen === r.id ? (
                <div className="ml-0 md:ml-6 space-y-2">
                  <textarea
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    rows={3}
                    maxLength={300}
                    placeholder="レビューへの返信を書きましょう。お礼や補足説明、次回への案内などが喜ばれます。"
                    className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  />
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-slate-400">{replyText.length} / 300</p>
                    <div className="flex gap-2">
                      <button
                        onClick={() => { setReplyOpen(null); setReplyText(''); }}
                        className="text-sm text-slate-500 hover:text-slate-700 font-semibold px-3 py-1.5"
                      >
                        キャンセル
                      </button>
                      <button
                        disabled={!replyText.trim() || replySaving}
                        onClick={async () => {
                          setReplySaving(true);
                          try {
                            const res = await fetch('/api/consultant/reviews', {
                              method: 'PATCH',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ reviewId: r.id, reply: replyText }),
                            });
                            if (res.ok) {
                              setReviews((prev) =>
                                prev.map((rev) =>
                                  rev.id === r.id ? { ...rev, reply: replyText } : rev
                                )
                              );
                              setReplyOpen(null);
                              setReplyText('');
                            }
                          } catch {
                            // silently fail
                          } finally {
                            setReplySaving(false);
                          }
                        }}
                        className="text-sm bg-blue-600 hover:bg-blue-700 disabled:bg-blue-200 text-white font-semibold px-4 py-1.5 rounded-lg transition-colors flex items-center gap-1.5"
                      >
                        {replySaving && <span className="w-3 h-3 border border-white/40 border-t-white rounded-full animate-spin" />}
                        返信する
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="ml-0 md:ml-6">
                  <button
                    onClick={() => setReplyOpen(r.id)}
                    className="text-sm border border-blue-200 text-blue-600 hover:bg-blue-50 font-semibold px-4 py-1.5 rounded-lg transition-colors"
                  >
                    返信する
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>

        </>
        )}

        {/* Tip */}
        <div className="mt-8 bg-amber-50 border border-amber-100 rounded-2xl p-5">
          <p className="text-sm font-bold text-amber-800 mb-1">💡 返信率を上げるコツ</p>
          <p className="text-xs text-amber-700 leading-relaxed">
            すべてのレビューに返信している相談相手は、予約率が平均1.6倍というデータがあります。
            特に★3以下のレビューには24時間以内に誠実な返信をすると、プロフィールの信頼感が大きく上がります。
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
