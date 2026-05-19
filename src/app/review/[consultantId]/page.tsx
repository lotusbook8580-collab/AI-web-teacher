'use client';

import { useParams } from 'next/navigation';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { LevelBadge } from '@/components/ui/Badge';
import type { Consultant } from '@/types';

export default function ReviewPage() {
  const { consultantId } = useParams<{ consultantId: string }>();

  const [consultant, setConsultant] = useState<Consultant | null>(null);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    fetch(`/api/consultants/${consultantId}`)
      .then((res) => {
        if (!res.ok) throw new Error('not found');
        return res.json();
      })
      .then((data) => setConsultant(data.consultant))
      .catch(() => setConsultant(null))
      .finally(() => setLoading(false));
  }, [consultantId]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <span className="w-6 h-6 border-2 border-slate-200 border-t-slate-600 rounded-full animate-spin" />
      </div>
    );
  }

  if (!consultant) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-slate-500">相談相手が見つかりませんでした</p>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="min-h-screen">
        <Header />
        <main className="max-w-lg mx-auto px-4 py-16 text-center">
          <div className="bg-white rounded-2xl border border-slate-100 p-10">
            <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center text-3xl mx-auto mb-5">
              ⭐
            </div>
            <h1 className="text-xl font-bold text-slate-800 mb-2">
              レビューを投稿しました！
            </h1>
            <p className="text-slate-500 text-sm mb-2">
              {consultant.name}さんへのレビューが公開されました。<br />
              ご協力ありがとうございます。
            </p>
            <div className="flex justify-center gap-1 mb-6">
              {Array.from({ length: 5 }).map((_, i) => (
                <span key={i} className={`text-2xl ${i < rating ? 'text-amber-400' : 'text-slate-200'}`}>
                  ★
                </span>
              ))}
            </div>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                href={`/consultants/${consultant.id}`}
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 py-3 rounded-xl transition-colors"
              >
                プロフィールを見る
              </Link>
              <Link
                href="/consultants"
                className="border-2 border-slate-200 hover:border-slate-300 text-slate-600 font-semibold px-6 py-3 rounded-xl transition-colors"
              >
                他の相談相手を見る
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const displayRating = hoverRating || rating;
  const ratingLabels = ['', '残念だった', 'やや不満', '普通', '良かった', '最高だった！'];

  return (
    <div className="min-h-screen">
      <Header />
      <main className="max-w-lg mx-auto px-4 py-12">
        <nav className="text-sm text-slate-400 mb-8">
          <Link href="/" className="hover:text-blue-600 transition-colors">トップ</Link>
          <span className="mx-2">›</span>
          <Link href={`/consultants/${consultant.id}`} className="hover:text-blue-600 transition-colors">
            {consultant.name}
          </Link>
          <span className="mx-2">›</span>
          <span className="text-slate-600">レビューを書く</span>
        </nav>

        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-slate-800 mb-2">相談の感想を教えてください</h1>
          <p className="text-slate-500 text-sm">
            あなたのレビューが次の相談者の参考になります
          </p>
        </div>

        {/* Consultant summary */}
        <div className="bg-white border border-slate-100 rounded-2xl p-4 flex items-center gap-3 mb-6">
          <div className={`w-12 h-12 rounded-xl ${consultant.avatarColor} flex items-center justify-center text-white font-bold text-lg flex-shrink-0`}>
            {consultant.initials}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-800">{consultant.name}</span>
              <LevelBadge level={consultant.level} size="sm" />
            </div>
            <div className="text-xs text-slate-400">の相談について</div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-100 p-6 space-y-6">
          {/* Star rating */}
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-3">
              総合評価 *
            </label>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  className={`text-4xl transition-all duration-100 ${
                    star <= displayRating ? 'text-amber-400 scale-110' : 'text-slate-200 hover:text-amber-200'
                  }`}
                >
                  ★
                </button>
              ))}
              {displayRating > 0 && (
                <span className="text-sm font-semibold text-amber-500 ml-2">
                  {ratingLabels[displayRating]}
                </span>
              )}
            </div>
          </div>

          {/* Topics */}
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-3">
              特に良かった点（任意）
            </label>
            <div className="flex flex-wrap gap-2">
              {[
                '説明がわかりやすかった',
                '実践的な内容だった',
                '親切・丁寧だった',
                '即効性があった',
                '時間通りだった',
                'また相談したい',
              ].map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={(e) => {
                    const btn = e.currentTarget;
                    btn.classList.toggle('bg-blue-100');
                    btn.classList.toggle('text-blue-700');
                    btn.classList.toggle('border-blue-300');
                    btn.classList.toggle('bg-white');
                    btn.classList.toggle('text-slate-500');
                    btn.classList.toggle('border-slate-200');
                  }}
                  className="text-xs px-3 py-1.5 rounded-full border-2 border-slate-200 bg-white text-slate-500 font-medium transition-all hover:border-blue-200"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          {/* Comment */}
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">
              コメント *
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={4}
              required
              placeholder="相談してみてどうでしたか？具体的な体験を書いていただけると、次の相談者の参考になります。（例：ChatGPTの使い方を基礎から丁寧に教えてもらい、翌日から実践できました。）"
              className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-700 focus:outline-none focus:border-blue-400 resize-none placeholder:text-slate-300 transition-colors"
            />
            <div className="flex justify-between mt-1">
              <p className="text-xs text-slate-400">
                実名は表示されません。ニックネームで表示されます。
              </p>
              <span className={`text-xs ${comment.length > 200 ? 'text-amber-500' : 'text-slate-400'}`}>
                {comment.length} / 300
              </span>
            </div>
          </div>

          <button
            type="submit"
            disabled={rating === 0 || !comment}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 disabled:cursor-not-allowed text-white font-bold py-3.5 rounded-xl transition-colors"
          >
            レビューを投稿する
          </button>
          <p className="text-center text-slate-400 text-xs">
            ※ デモ版のため実際には送信されません
          </p>
        </form>
      </main>
      <Footer />
    </div>
  );
}
