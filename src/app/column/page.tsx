import type { Metadata } from 'next';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { columns } from '@/data/columns';

export const metadata: Metadata = {
  title: 'AIコラム — AI活用のヒントと実践例',
  description: 'ChatGPTの使い方、プロンプト術、AI副業、業務効率化など、AI活用に役立つコラム記事を掲載しています。',
};

const CATEGORY_COLORS: Record<string, string> = {
  'AI入門': 'bg-blue-100 text-blue-700',
  'プロンプト': 'bg-violet-100 text-violet-700',
  'AI×副業': 'bg-emerald-100 text-emerald-700',
  'AIツール比較': 'bg-amber-100 text-amber-700',
  '就活×AI': 'bg-pink-100 text-pink-700',
  '業務効率化': 'bg-orange-100 text-orange-700',
};

export default function ColumnListPage() {
  const featured = columns[columns.length - 1];
  const rest = columns.slice(0, -1).reverse();

  return (
    <div className="min-h-screen">
      <Header />
      <main className="max-w-4xl mx-auto px-4 py-10">
        <nav className="text-sm text-slate-400 mb-6">
          <Link href="/" className="hover:text-blue-600 transition-colors">トップ</Link>
          <span className="mx-2">›</span>
          <span className="text-slate-600">AIコラム</span>
        </nav>

        <div className="mb-10">
          <h1 className="text-2xl md:text-3xl font-bold text-slate-800 mb-2">AIコラム</h1>
          <p className="text-slate-500 text-sm">AI活用のヒント・実践例・ツール比較など役立つ記事を掲載</p>
        </div>

        {/* Featured */}
        <Link href={`/column/${featured.slug}`} className="block mb-10 group">
          <div className="bg-gradient-to-br from-blue-50 to-violet-50 rounded-2xl p-6 md:p-8 border border-blue-100 hover:shadow-md transition-shadow">
            <div className="flex items-start gap-5">
              <div className="text-5xl flex-shrink-0">{featured.thumbnail}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-xs font-bold text-blue-600 bg-blue-100 px-2.5 py-1 rounded-full">最新記事</span>
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${CATEGORY_COLORS[featured.category] ?? 'bg-slate-100 text-slate-600'}`}>
                    {featured.category}
                  </span>
                </div>
                <h2 className="text-xl font-bold text-slate-800 group-hover:text-blue-600 transition-colors mb-2 leading-tight">
                  {featured.title}
                </h2>
                <p className="text-slate-500 text-sm leading-relaxed mb-3">{featured.description}</p>
                <div className="flex items-center gap-3 text-xs text-slate-400">
                  <span>{featured.publishedAt}</span>
                  <span>·</span>
                  <span>約{featured.readingTime}分で読めます</span>
                </div>
              </div>
            </div>
          </div>
        </Link>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {rest.map((col) => (
            <Link key={col.slug} href={`/column/${col.slug}`} className="group block">
              <div className="bg-white rounded-2xl border border-slate-100 p-5 h-full hover:shadow-md transition-shadow flex flex-col">
                <div className="text-3xl mb-3">{col.thumbnail}</div>
                <div className="mb-2">
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${CATEGORY_COLORS[col.category] ?? 'bg-slate-100 text-slate-600'}`}>
                    {col.category}
                  </span>
                </div>
                <h3 className="font-bold text-slate-800 group-hover:text-blue-600 transition-colors text-sm leading-snug mb-2 flex-1">
                  {col.title}
                </h3>
                <p className="text-slate-500 text-xs leading-relaxed line-clamp-2 mb-3">{col.description}</p>
                <div className="flex items-center gap-2 text-xs text-slate-400 mt-auto">
                  <span>{col.publishedAt}</span>
                  <span>·</span>
                  <span>{col.readingTime}分</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
