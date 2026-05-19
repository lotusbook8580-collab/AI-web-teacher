import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { LevelBadge, TagBadge } from '@/components/ui/Badge';
import { StarRating } from '@/components/ui/StarRating';
import { fetchConsultantById } from '@/lib/consultants-db';
import { getCategoryById } from '@/data/categories';
import { Consultant } from '@/types';

interface Props {
  searchParams: Promise<{ ids?: string }>;
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <tr className="border-b border-slate-100">
      <td className="py-3 pr-4 text-xs font-bold text-slate-500 uppercase tracking-wide align-top whitespace-nowrap w-28 bg-slate-50">
        {label}
      </td>
      {children}
    </tr>
  );
}

export default async function ComparePage({ searchParams }: Props) {
  const { ids } = await searchParams;
  const idList = (ids ?? '').split(',').filter(Boolean).slice(0, 3);
  if (idList.length < 2) notFound();

  const consultants = (await Promise.all(idList.map((id) => fetchConsultantById(id)))).filter(Boolean) as Consultant[];
  if (consultants.length < 2) notFound();

  const colWidth = consultants.length === 2 ? 'w-1/2' : 'w-1/3';

  return (
    <div className="min-h-screen">
      <Header />
      <main className="max-w-5xl mx-auto px-4 py-10">
        <nav className="text-sm text-slate-400 mb-6">
          <Link href="/" className="hover:text-blue-600 transition-colors">トップ</Link>
          <span className="mx-2">›</span>
          <Link href="/consultants" className="hover:text-blue-600 transition-colors">相談相手一覧</Link>
          <span className="mx-2">›</span>
          <span className="text-slate-600">比較</span>
        </nav>

        <div className="flex items-center justify-between mb-6">
          <h1 className="text-xl font-bold text-slate-800">
            相談相手を比較 <span className="text-slate-400 font-normal text-base">({consultants.length}名)</span>
          </h1>
          <Link href="/consultants" className="text-sm text-blue-600 hover:underline font-medium">
            ← 一覧に戻る
          </Link>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 overflow-x-auto shadow-sm">
          <table className="w-full min-w-[480px]">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="py-4 pr-4 w-28 bg-slate-50" />
                {consultants.map((c) => (
                  <th key={c.id} className={`py-4 px-3 text-center ${colWidth}`}>
                    <div className={`w-16 h-16 rounded-2xl ${c.avatarColor} flex items-center justify-center text-white text-2xl font-bold mx-auto mb-2`}>
                      {c.initials}
                    </div>
                    <Link href={`/consultants/${c.id}`} className="font-bold text-slate-800 hover:text-blue-600 transition-colors text-base block">
                      {c.name}
                    </Link>
                    <div className="flex justify-center mt-1">
                      <LevelBadge level={c.level} size="sm" />
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <Row label="評価">
                {consultants.map((c) => (
                  <td key={c.id} className="py-4 px-3 text-center align-top">
                    <div className="flex justify-center">
                      <StarRating rating={c.rating} reviewCount={c.reviewCount} size="sm" />
                    </div>
                  </td>
                ))}
              </Row>

              <Row label="料金（30分）">
                {consultants.map((c) => {
                  const menu30 = c.menus.find((m) => m.duration === 30);
                  return (
                    <td key={c.id} className="py-4 px-3 text-center align-top">
                      {menu30 ? (
                        <span className="font-bold text-slate-800">¥{menu30.price.toLocaleString()}</span>
                      ) : (
                        <span className="text-slate-300">—</span>
                      )}
                    </td>
                  );
                })}
              </Row>

              <Row label="料金（60分）">
                {consultants.map((c) => {
                  const menu60 = c.menus.find((m) => m.duration === 60);
                  return (
                    <td key={c.id} className="py-4 px-3 text-center align-top">
                      {menu60 ? (
                        <span className="font-bold text-slate-800">¥{menu60.price.toLocaleString()}</span>
                      ) : (
                        <span className="text-slate-300">—</span>
                      )}
                    </td>
                  );
                })}
              </Row>

              <Row label="得意カテゴリ">
                {consultants.map((c) => (
                  <td key={c.id} className="py-4 px-3 align-top">
                    <div className="flex flex-wrap gap-1 justify-center">
                      {c.specialties.map((id) => {
                        const cat = getCategoryById(id);
                        return cat ? (
                          <TagBadge key={id} variant={c.level === 'beginner' ? 'blue' : 'violet'}>
                            {cat.icon} {cat.name}
                          </TagBadge>
                        ) : null;
                      })}
                    </div>
                  </td>
                ))}
              </Row>

              <Row label="解決できること">
                {consultants.map((c) => (
                  <td key={c.id} className="py-4 px-3 align-top">
                    <ul className="space-y-1.5 text-left">
                      {c.canSolve.map((item, i) => (
                        <li key={i} className="flex items-start gap-1.5 text-xs text-slate-600">
                          <span className="text-blue-400 flex-shrink-0 mt-0.5">✓</span>
                          {item}
                        </li>
                      ))}
                    </ul>
                  </td>
                ))}
              </Row>

              <Row label="相談後に得られること">
                {consultants.map((c) => (
                  <td key={c.id} className="py-4 px-3 align-top">
                    <ul className="space-y-1.5 text-left">
                      {c.benefits.map((item, i) => (
                        <li key={i} className="flex items-start gap-1.5 text-xs text-slate-600">
                          <span className={`flex-shrink-0 mt-0.5 ${c.level === 'beginner' ? 'text-blue-400' : 'text-violet-400'}`}>→</span>
                          {item}
                        </li>
                      ))}
                    </ul>
                  </td>
                ))}
              </Row>

              <Row label="自己紹介">
                {consultants.map((c) => (
                  <td key={c.id} className="py-4 px-3 align-top">
                    <p className="text-xs text-slate-600 leading-relaxed">{c.bio}</p>
                  </td>
                ))}
              </Row>

              {/* CTA row */}
              <tr>
                <td className="py-5 pr-4 bg-slate-50" />
                {consultants.map((c) => (
                  <td key={c.id} className="py-5 px-3 text-center">
                    <Link
                      href={`/booking/${c.id}`}
                      className={`block w-full font-bold py-2.5 rounded-xl text-white transition-colors text-sm ${
                        c.level === 'beginner' ? 'bg-blue-600 hover:bg-blue-700' : 'bg-violet-600 hover:bg-violet-700'
                      }`}
                    >
                      予約する
                    </Link>
                    <Link href={`/consultants/${c.id}`} className="block text-xs text-blue-600 hover:underline mt-2">
                      詳細を見る
                    </Link>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </main>
      <Footer />
    </div>
  );
}
