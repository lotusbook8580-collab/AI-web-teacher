'use client';

import { useMemo, useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { LevelBadge } from '@/components/ui/Badge';
import { StarRating } from '@/components/ui/StarRating';
import { columns } from '@/data/columns';
import type { Consultant } from '@/types';

type Tab = 'all' | 'consultants' | 'columns';

const POPULAR = ['ChatGPT', 'プロンプト', '画像生成', 'RAG', '副業', 'Notion AI'];

function SearchInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialQ = searchParams.get('q') ?? '';
  const [query, setQuery] = useState(initialQ);
  const [input, setInput] = useState(initialQ);
  const [tab, setTab] = useState<Tab>('all');
  const [allConsultants, setAllConsultants] = useState<Consultant[]>([]);

  useEffect(() => {
    setQuery(initialQ);
    setInput(initialQ);
  }, [initialQ]);

  useEffect(() => {
    fetch('/api/consultants')
      .then((res) => res.json())
      .then((data) => {
        if (data.consultants) setAllConsultants(data.consultants);
      })
      .catch(console.error);
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return { consultants: [], columns: [] };

    const hitConsultants = allConsultants.filter((c) => {
      const hay = [
        c.name,
        c.nameKana,
        c.bio,
        c.background ?? '',
        ...(c.canSolve ?? []),
        ...(c.specialties ?? []),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });

    const hitColumns = columns.filter((col) => {
      const hay = [col.title, col.description, col.category, col.body].join(' ').toLowerCase();
      return hay.includes(q);
    });

    return { consultants: hitConsultants, columns: hitColumns };
  }, [query, allConsultants]);

  const total = results.consultants.length + results.columns.length;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = input.trim();
    setQuery(q);
    router.replace(q ? `/search?q=${encodeURIComponent(q)}` : '/search');
  };

  const highlight = (text: string) => {
    if (!query.trim()) return text;
    const q = query.trim();
    const idx = text.toLowerCase().indexOf(q.toLowerCase());
    if (idx < 0) return text;
    return (
      <>
        {text.slice(0, idx)}
        <mark className="bg-amber-100 text-slate-900 rounded px-0.5">{text.slice(idx, idx + q.length)}</mark>
        {text.slice(idx + q.length)}
      </>
    );
  };

  return (
    <div className="min-h-screen">
      <Header />
      <main className="max-w-4xl mx-auto px-4 py-10">
        <nav className="text-sm text-slate-400 mb-6">
          <Link href="/" className="hover:text-blue-600 transition-colors">トップ</Link>
          <span className="mx-2">›</span>
          <span className="text-slate-600">検索</span>
        </nav>

        <h1 className="text-2xl font-bold text-slate-800 mb-4">サイト内検索</h1>

        <form onSubmit={submit} className="relative mb-6">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="キーワードを入力（例：ChatGPT 業務効率化）"
            className="w-full border border-slate-200 rounded-xl pl-11 pr-24 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white shadow-sm"
            autoFocus
          />
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">🔍</span>
          <button
            type="submit"
            className="absolute right-2 top-1/2 -translate-y-1/2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors"
          >
            検索
          </button>
        </form>

        {/* Popular keywords when empty */}
        {!query && (
          <div className="mb-8">
            <p className="text-xs text-slate-500 mb-2">よく検索されるキーワード</p>
            <div className="flex flex-wrap gap-2">
              {POPULAR.map((kw) => (
                <button
                  key={kw}
                  onClick={() => { setInput(kw); setQuery(kw); router.replace(`/search?q=${encodeURIComponent(kw)}`); }}
                  className="text-xs bg-white border border-slate-200 text-slate-600 hover:border-blue-300 hover:text-blue-600 px-3 py-1.5 rounded-full transition-colors"
                >
                  {kw}
                </button>
              ))}
            </div>
          </div>
        )}

        {query && (
          <>
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-slate-500">
                「<span className="font-semibold text-slate-800">{query}</span>」の検索結果：<span className="font-semibold">{total}件</span>
              </p>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 border-b border-slate-200 mb-6 overflow-x-auto">
              {([
                ['all', 'すべて', total],
                ['consultants', '相談相手', results.consultants.length],
                ['columns', 'コラム', results.columns.length],
              ] as [Tab, string, number][]).map(([id, label, count]) => (
                <button
                  key={id}
                  onClick={() => setTab(id)}
                  className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
                    tab === id
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-slate-500 hover:text-slate-700'
                  }`}
                >
                  {label} <span className="text-xs text-slate-400 ml-1">({count})</span>
                </button>
              ))}
            </div>

            {total === 0 && (
              <div className="bg-white rounded-2xl border border-slate-100 p-10 text-center">
                <p className="text-4xl mb-3">🔎</p>
                <p className="font-semibold text-slate-700 mb-1">該当する結果が見つかりませんでした</p>
                <p className="text-sm text-slate-500 mb-5">別のキーワードで試すか、カテゴリから探してみてください</p>
                <Link
                  href="/level"
                  className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-semibold px-5 py-2.5 rounded-xl text-sm transition-colors"
                >
                  相談相手を探す →
                </Link>
              </div>
            )}

            {/* Consultants */}
            {(tab === 'all' || tab === 'consultants') && results.consultants.length > 0 && (
              <div className="mb-8">
                {tab === 'all' && (
                  <h2 className="text-sm font-bold text-slate-500 mb-3">相談相手（{results.consultants.length}件）</h2>
                )}
                <div className="space-y-3">
                  {results.consultants.slice(0, tab === 'all' ? 3 : undefined).map((c) => (
                    <Link
                      key={c.id}
                      href={`/consultants/${c.id}`}
                      className="bg-white rounded-2xl border border-slate-100 p-5 flex items-start gap-4 hover:border-blue-200 hover:shadow-sm transition-all"
                    >
                      <div className={`w-12 h-12 rounded-xl ${c.avatarColor} flex items-center justify-center text-white font-bold flex-shrink-0`}>
                        {c.initials}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <span className="font-bold text-slate-800 text-sm">{highlight(c.name)}</span>
                          <LevelBadge level={c.level} size="sm" />
                          <StarRating rating={c.rating} reviewCount={c.reviewCount} size="sm" />
                        </div>
                        <p className="text-xs text-slate-500 line-clamp-2">{highlight(c.bio)}</p>
                      </div>
                    </Link>
                  ))}
                </div>
                {tab === 'all' && results.consultants.length > 3 && (
                  <button
                    onClick={() => setTab('consultants')}
                    className="mt-3 text-sm text-blue-600 hover:underline font-medium"
                  >
                    相談相手の結果をすべて見る（{results.consultants.length}件）→
                  </button>
                )}
              </div>
            )}

            {/* Columns */}
            {(tab === 'all' || tab === 'columns') && results.columns.length > 0 && (
              <div className="mb-8">
                {tab === 'all' && (
                  <h2 className="text-sm font-bold text-slate-500 mb-3">コラム（{results.columns.length}件）</h2>
                )}
                <div className="space-y-3">
                  {results.columns.slice(0, tab === 'all' ? 3 : undefined).map((col) => (
                    <Link
                      key={col.slug}
                      href={`/column/${col.slug}`}
                      className="bg-white rounded-2xl border border-slate-100 p-5 flex items-start gap-4 hover:border-blue-200 hover:shadow-sm transition-all"
                    >
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-50 to-violet-50 flex items-center justify-center text-2xl flex-shrink-0">
                        {col.thumbnail}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-semibold text-blue-600">{col.category}</span>
                          <span className="text-xs text-slate-400">{col.readingTime}分で読めます</span>
                        </div>
                        <p className="font-bold text-slate-800 text-sm mb-1 line-clamp-1">{highlight(col.title)}</p>
                        <p className="text-xs text-slate-500 line-clamp-2">{highlight(col.description)}</p>
                      </div>
                    </Link>
                  ))}
                </div>
                {tab === 'all' && results.columns.length > 3 && (
                  <button
                    onClick={() => setTab('columns')}
                    className="mt-3 text-sm text-blue-600 hover:underline font-medium"
                  >
                    コラムの結果をすべて見る（{results.columns.length}件）→
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-slate-400 text-sm">読み込み中…</div>}>
      <SearchInner />
    </Suspense>
  );
}
