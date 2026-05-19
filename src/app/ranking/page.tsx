import type { Metadata } from 'next';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { StarRating } from '@/components/ui/StarRating';
import { LevelBadge, TagBadge } from '@/components/ui/Badge';
import { fetchConsultants } from '@/lib/consultants-db';
import { getCategoryById } from '@/data/categories';
import type { Consultant } from '@/types';

export const metadata: Metadata = {
  title: '人気ランキング — 相談相手を探す',
  description: '評価・レビュー数をもとにした相談相手の人気ランキング。初心者向け・中級者向けそれぞれのトップを確認できます。',
};

const MEDAL = ['🥇', '🥈', '🥉'];

function RankCard({ consultant, rank }: { consultant: Consultant; rank: number }) {
  const isTop3 = rank <= 3;
  const medal = MEDAL[rank - 1];
  const accentBorder = consultant.level === 'beginner' ? 'border-blue-200' : 'border-violet-200';
  const accentBg = consultant.level === 'beginner' ? 'bg-blue-50' : 'bg-violet-50';

  return (
    <Link href={`/consultants/${consultant.id}`} className="block group">
      <div className={`bg-white rounded-2xl border ${isTop3 ? accentBorder : 'border-slate-100'} p-5 hover:shadow-md transition-shadow`}>
        <div className="flex items-start gap-4">
          {/* Rank */}
          <div className="flex-shrink-0 w-10 text-center">
            {isTop3 ? (
              <span className="text-2xl">{medal}</span>
            ) : (
              <span className="text-lg font-bold text-slate-300">{rank}</span>
            )}
          </div>

          {/* Avatar */}
          <div className={`w-14 h-14 rounded-2xl ${consultant.avatarColor} flex items-center justify-center text-white text-xl font-bold flex-shrink-0`}>
            {consultant.initials}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <LevelBadge level={consultant.level} size="sm" />
              {consultant.isPopular && (
                <span className="text-xs px-2 py-0.5 bg-amber-50 text-amber-600 font-semibold rounded-full">人気</span>
              )}
            </div>
            <h3 className="font-bold text-slate-800 group-hover:text-blue-600 transition-colors">{consultant.name}</h3>
            <StarRating rating={consultant.rating} reviewCount={consultant.reviewCount} size="sm" />
            <p className="text-slate-500 text-xs mt-1.5 leading-relaxed line-clamp-2">{consultant.bio}</p>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {consultant.specialties.slice(0, 2).map((catId) => {
                const cat = getCategoryById(catId);
                return cat ? (
                  <TagBadge key={catId} variant={consultant.level === 'beginner' ? 'blue' : 'violet'}>
                    {cat.icon} {cat.name}
                  </TagBadge>
                ) : null;
              })}
            </div>
          </div>

          {/* Price */}
          <div className="flex-shrink-0 text-right">
            <div className="text-xs text-slate-400 mb-0.5">30分〜</div>
            <div className={`font-bold text-lg ${consultant.level === 'beginner' ? 'text-blue-600' : 'text-violet-600'}`}>
              {consultant.menus.length > 0 ? `¥${Math.min(...consultant.menus.map((m) => m.price)).toLocaleString()}` : '—'}
            </div>
            <div className={`mt-2 text-xs font-semibold px-3 py-1 rounded-lg ${accentBg} ${consultant.level === 'beginner' ? 'text-blue-600' : 'text-violet-600'}`}>
              予約する →
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}

export default async function RankingPage() {
  const allConsultants = await fetchConsultants();
  const byRating = [...allConsultants].sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
  const beginnerRanking = byRating.filter((c) => c.level === 'beginner');
  const intermediateRanking = byRating.filter((c) => c.level === 'intermediate');

  return (
    <div className="min-h-screen">
      <Header />
      <main className="max-w-3xl mx-auto px-4 py-10">
        <nav className="text-sm text-slate-400 mb-6">
          <Link href="/" className="hover:text-blue-600 transition-colors">トップ</Link>
          <span className="mx-2">›</span>
          <span className="text-slate-600">人気ランキング</span>
        </nav>

        <div className="text-center mb-10">
          <h1 className="text-2xl md:text-3xl font-bold text-slate-800 mb-2">人気ランキング</h1>
          <p className="text-slate-500 text-sm">評価・レビュー数をもとに集計しています</p>
        </div>

        {/* Overall top3 highlight */}
        <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl p-5 mb-10 border border-amber-100">
          <h2 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
            <span>🏆</span> 総合トップ3
          </h2>
          <div className="space-y-3">
            {byRating.slice(0, 3).map((c, i) => (
              <Link key={c.id} href={`/consultants/${c.id}`} className="flex items-center gap-3 bg-white rounded-xl p-3.5 hover:shadow-sm transition-shadow group">
                <span className="text-xl">{MEDAL[i]}</span>
                <div className={`w-10 h-10 rounded-xl ${c.avatarColor} flex items-center justify-center text-white font-bold`}>
                  {c.initials}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-slate-800 group-hover:text-blue-600 transition-colors text-sm">{c.name}</div>
                  <StarRating rating={c.rating} reviewCount={c.reviewCount} size="sm" />
                </div>
                <LevelBadge level={c.level} size="sm" />
              </Link>
            ))}
          </div>
        </div>

        {/* Beginner ranking */}
        <section className="mb-10">
          <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <span className="w-6 h-6 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center text-xs font-bold">初</span>
            初心者向けランキング
          </h2>
          <div className="space-y-3">
            {beginnerRanking.map((c, i) => (
              <RankCard key={c.id} consultant={c} rank={i + 1} />
            ))}
          </div>
        </section>

        {/* Intermediate ranking */}
        <section className="mb-10">
          <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <span className="w-6 h-6 bg-violet-100 text-violet-600 rounded-lg flex items-center justify-center text-xs font-bold">中</span>
            中級者向けランキング
          </h2>
          <div className="space-y-3">
            {intermediateRanking.map((c, i) => (
              <RankCard key={c.id} consultant={c} rank={i + 1} />
            ))}
          </div>
        </section>

        <div className="text-center">
          <Link href="/consultants" className="bg-slate-800 hover:bg-slate-900 text-white font-bold px-8 py-3.5 rounded-xl transition-colors inline-block">
            すべての相談相手を見る
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
