import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

export default function NotFound() {
  return (
    <div className="min-h-screen">
      <Header />
      <main className="max-w-lg mx-auto px-4 py-24 text-center">
        <div className="text-6xl mb-6">🤖</div>
        <h1 className="text-4xl font-bold text-slate-800 mb-3">404</h1>
        <p className="text-xl font-semibold text-slate-600 mb-2">ページが見つかりませんでした</p>
        <p className="text-slate-400 text-sm mb-8 leading-relaxed">
          お探しのページは削除されたか、URLが変更された可能性があります。
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/" className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 py-3 rounded-xl transition-colors">
            トップへ戻る
          </Link>
          <Link href="/consultants" className="border-2 border-slate-200 hover:border-slate-300 text-slate-600 font-semibold px-6 py-3 rounded-xl transition-colors">
            相談相手を探す
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
