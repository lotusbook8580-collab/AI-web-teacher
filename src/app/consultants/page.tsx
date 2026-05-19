import type { Metadata } from 'next';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { ConsultantsClient } from '@/components/consultant/ConsultantsClient';
import { fetchConsultants } from '@/lib/consultants-db';

export const metadata: Metadata = {
  title: '相談相手を探す',
  description: 'AI活用の悩みを解決する相談相手を探しましょう。初心者から中級者まで対応。',
};

interface Props {
  searchParams: Promise<{ level?: string; category?: string }>;
}

export default async function ConsultantsPage({ searchParams }: Props) {
  const { level, category } = await searchParams;
  const consultants = await fetchConsultants({ level, category });

  return (
    <div className="min-h-screen">
      <Header />
      <main className="max-w-5xl mx-auto px-4 py-10">
        <nav className="text-sm text-slate-400 mb-6">
          <Link href="/" className="hover:text-blue-600 transition-colors">トップ</Link>
          <span className="mx-2">›</span>
          <span className="text-slate-600">相談相手を探す</span>
        </nav>

        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-800 mb-1">相談相手を探す</h1>
          <p className="text-slate-500 text-sm">AI活用の悩みを一緒に解決しましょう</p>
        </div>

        {consultants.length === 0 ? (
          <div className="text-center py-24 bg-white rounded-2xl border border-slate-100">
            <div className="text-5xl mb-4">🔍</div>
            <p className="font-bold text-slate-700 text-lg mb-2">現在、登録中の相談相手がいません</p>
            <p className="text-slate-400 text-sm mb-6">
              相談相手の登録が承認され次第、こちらに表示されます。
            </p>
            <Link href="/teach/register"
              className="inline-block bg-slate-800 text-white font-semibold px-6 py-3 rounded-xl hover:bg-slate-900 transition-colors text-sm">
              相談相手として登録する →
            </Link>
          </div>
        ) : (
          <ConsultantsClient
            consultants={consultants}
            initialLevel={level ?? ''}
            initialCategory={category ?? ''}
          />
        )}
      </main>
      <Footer />
    </div>
  );
}
