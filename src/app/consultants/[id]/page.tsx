import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { LevelBadge, TagBadge } from '@/components/ui/Badge';
import { StarRating } from '@/components/ui/StarRating';
import { fetchConsultantById } from '@/lib/consultants-db';
import { getCategoryById } from '@/data/categories';
import { ShareButton } from '@/components/ui/ShareButton';
import { MobileStickyBooking } from '@/components/consultant/MobileStickyBooking';

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const consultant = await fetchConsultantById(id);
  if (!consultant) return { title: '相談相手が見つかりません' };
  const levelLabel = consultant.level === 'beginner' ? '初心者向け' : '中級者向け';
  return {
    title: `${consultant.name} — ${levelLabel}AI相談`,
    description: consultant.bio,
    openGraph: {
      title: `${consultant.name}さんのAI相談プロフィール`,
      description: consultant.bio,
    },
  };
}

export default async function ConsultantDetailPage({ params }: Props) {
  const { id } = await params;
  const consultant = await fetchConsultantById(id);
  if (!consultant) notFound();

  const accentBg = consultant.level === 'beginner' ? 'bg-blue-50' : 'bg-violet-50';
  const accentText = consultant.level === 'beginner' ? 'text-blue-500' : 'text-violet-500';
  const btnClass = consultant.level === 'beginner'
    ? 'bg-blue-600 hover:bg-blue-700'
    : 'bg-violet-600 hover:bg-violet-700';

  return (
    <div className="min-h-screen pb-24 md:pb-0">
      <Header />
      <main className="max-w-4xl mx-auto px-4 py-10">
        <nav className="text-sm text-slate-400 mb-8">
          <Link href="/" className="hover:text-blue-600 transition-colors">トップ</Link>
          <span className="mx-2">›</span>
          <Link href="/consultants" className="hover:text-blue-600 transition-colors">相談相手一覧</Link>
          <span className="mx-2">›</span>
          <span className="text-slate-600">{consultant.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main */}
          <div className="lg:col-span-2 space-y-6">

            {/* Profile header */}
            <div className="bg-white rounded-2xl border border-slate-100 p-6">
              <div className="flex items-start gap-5">
                <div className={`w-20 h-20 rounded-2xl ${consultant.avatarColor} flex items-center justify-center text-white text-3xl font-bold flex-shrink-0`}>
                  {consultant.initials}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-2">
                    <LevelBadge level={consultant.level} />
                    {consultant.isPopular && (
                      <span className="text-xs px-2.5 py-1 bg-amber-50 text-amber-600 font-semibold rounded-full">人気</span>
                    )}
                    {consultant.isNew && (
                      <span className="text-xs px-2.5 py-1 bg-emerald-50 text-emerald-600 font-semibold rounded-full">NEW</span>
                    )}
                  </div>
                  <h1 className="text-2xl font-bold text-slate-800 mb-1">{consultant.name}</h1>
                  <p className="text-slate-400 text-sm mb-2">{consultant.nameKana}</p>
                  <StarRating rating={consultant.rating} reviewCount={consultant.reviewCount} />
                </div>
                {/* Share button */}
                <ShareButton name={consultant.name} />
              </div>

              <p className="mt-5 text-slate-600 leading-relaxed">{consultant.bio}</p>

              <div className="mt-4 pt-4 border-t border-slate-50">
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-2">経歴・バックグラウンド</div>
                <p className="text-slate-600 text-sm leading-relaxed">{consultant.background}</p>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {consultant.specialties.map((catId) => {
                  const cat = getCategoryById(catId);
                  return cat ? (
                    <TagBadge key={catId} variant={consultant.level === 'beginner' ? 'blue' : 'violet'}>
                      {cat.icon} {cat.name}
                    </TagBadge>
                  ) : null;
                })}
              </div>
            </div>

            {/* Can solve */}
            <div className="bg-white rounded-2xl border border-slate-100 p-6">
              <h2 className="font-bold text-slate-800 text-lg mb-4">🎯 この人が解決できること</h2>
              <ul className="space-y-3">
                {consultant.canSolve.map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-slate-600 text-sm">
                    <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">✓</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {/* Benefits */}
            <div className={`rounded-2xl p-6 ${accentBg}`}>
              <h2 className="font-bold text-slate-800 text-lg mb-4">✨ 相談後に得られること</h2>
              <ul className="space-y-3">
                {consultant.benefits.map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-slate-700 text-sm">
                    <span className={`flex-shrink-0 mt-0.5 ${accentText}`}>→</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {/* Reviews */}
            <div className="bg-white rounded-2xl border border-slate-100 p-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-bold text-slate-800 text-lg">レビュー</h2>
                <StarRating rating={consultant.rating} reviewCount={consultant.reviewCount} />
              </div>
              <div className="space-y-4">
                {consultant.reviews.map((review) => (
                  <div key={review.id} className="border-b border-slate-50 last:border-0 pb-4 last:pb-0">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-semibold text-slate-700">{review.authorName}</span>
                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <span key={i} className={`text-sm ${i < review.rating ? 'text-amber-400' : 'text-slate-200'}`}>★</span>
                        ))}
                      </div>
                    </div>
                    <p className="text-slate-600 text-sm leading-relaxed">{review.comment}</p>
                    <p className="text-slate-400 text-xs mt-2">{review.date}</p>
                  </div>
                ))}
              </div>
              <div className="mt-4 pt-4 border-t border-slate-50">
                <Link
                  href={`/review/${consultant.id}`}
                  className="text-sm text-blue-600 hover:underline font-medium"
                >
                  ⭐ この相談相手のレビューを書く
                </Link>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-4">
              <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
                <h3 className="font-bold text-slate-800 mb-4">相談メニュー</h3>
                <div className="space-y-3 mb-4">
                  {consultant.menus.map((menu) => (
                    <div key={menu.duration} className="border border-slate-100 rounded-xl p-4">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="font-bold text-slate-800">{menu.duration}分コース</span>
                        <span className={`font-bold text-lg ${consultant.level === 'beginner' ? 'text-blue-600' : 'text-violet-600'}`}>
                          ¥{menu.price.toLocaleString()}
                        </span>
                      </div>
                      <p className="text-slate-500 text-xs leading-relaxed">{menu.description}</p>
                    </div>
                  ))}
                </div>
                <Link
                  href={`/booking/${consultant.id}`}
                  className={`block w-full text-center font-bold py-3.5 rounded-xl text-white transition-colors ${btnClass}`}
                >
                  日程を選んで予約する
                </Link>
                <p className="text-center text-slate-400 text-xs mt-2">予約・相談は無料で開始</p>
              </div>

              <div className="bg-slate-50 rounded-xl p-4 text-sm text-slate-500 leading-relaxed">
                <p className="font-semibold text-slate-600 mb-2">📋 相談の流れ</p>
                <ol className="space-y-1 text-xs">
                  <li>1. 日程・メニューを選択</li>
                  <li>2. 事前ヒアリングを入力</li>
                  <li>3. 予約確定・リマインドメール</li>
                  <li>4. ビデオ通話で相談（当日）</li>
                </ol>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Mobile sticky CTA */}
      <MobileStickyBooking consultant={consultant} />

      <Footer />
    </div>
  );
}
