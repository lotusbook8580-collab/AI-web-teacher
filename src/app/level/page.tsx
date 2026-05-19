import type { Metadata } from 'next';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { LevelGuide } from '@/components/level/LevelGuide';

export const metadata: Metadata = {
  title: 'レベル選択 — 相談相手を探す',
  description: '初心者・中級者のどちらかを選んで、あなたのAIレベルに合った相談相手を探しましょう。',
};

export default function LevelPage() {
  return (
    <div className="min-h-screen">
      <Header />
      <main className="max-w-3xl mx-auto px-4 py-12">
        <nav className="text-sm text-slate-400 mb-8">
          <Link href="/" className="hover:text-blue-600 transition-colors">トップ</Link>
          <span className="mx-2">›</span>
          <span className="text-slate-600">レベル選択</span>
        </nav>

        <div className="text-center mb-10">
          <h1 className="text-2xl md:text-3xl font-bold text-slate-800 mb-3">
            今のAIレベルを教えてください
          </h1>
          <p className="text-slate-500 leading-relaxed text-sm">
            近い方を選ぶと、あなたに合った相談相手が見つかります
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {/* Beginner */}
          <Link href="/category/beginner" className="group block">
            <div className="bg-white border-2 border-slate-100 hover:border-blue-300 rounded-2xl p-7 transition-all duration-200 hover:shadow-lg group-hover:-translate-y-0.5 h-full flex flex-col">
              <div className="text-4xl mb-4">🌱</div>
              <div className="inline-block bg-blue-100 text-blue-700 text-xs font-bold px-3 py-1 rounded-full mb-3 self-start">
                初心者向け
              </div>
              <h2 className="text-xl font-bold text-slate-800 mb-3">AIをはじめたい</h2>

              <div className="bg-blue-50 rounded-xl p-3 mb-4 text-xs text-blue-800 leading-relaxed">
                AIに興味はあるが、何ができるか・自分にどう使えるかがまだわからない。まず最初の一歩を踏み出したい方。
              </div>

              <ul className="space-y-2 text-slate-500 text-sm mb-6 flex-1">
                {[
                  '何から始めればいいかわからない',
                  '自分に合う使い方を知りたい',
                  'ChatGPTを使ってみたが活用できていない',
                  '仕事・生活を少しでも楽にしたい',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="text-blue-400 mt-0.5 flex-shrink-0">✓</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="border-t border-slate-100 pt-4 mb-4">
                <div className="text-xs text-slate-400 mb-2">料金目安</div>
                <div className="flex gap-3">
                  <div className="flex-1 bg-slate-50 rounded-lg p-2 text-center">
                    <div className="text-xs text-slate-400">30分</div>
                    <div className="text-sm font-bold text-slate-700">¥1,000〜</div>
                  </div>
                  <div className="flex-1 bg-slate-50 rounded-lg p-2 text-center">
                    <div className="text-xs text-slate-400">60分</div>
                    <div className="text-sm font-bold text-slate-700">¥1,500〜</div>
                  </div>
                </div>
              </div>

              <div className="bg-blue-600 group-hover:bg-blue-700 text-white text-center font-semibold py-2.5 rounded-xl transition-colors text-sm">
                初心者向けカテゴリを見る →
              </div>
            </div>
          </Link>

          {/* Intermediate */}
          <Link href="/category/intermediate" className="group block">
            <div className="bg-white border-2 border-slate-100 hover:border-violet-300 rounded-2xl p-7 transition-all duration-200 hover:shadow-lg group-hover:-translate-y-0.5 h-full flex flex-col">
              <div className="text-4xl mb-4">🚀</div>
              <div className="inline-block bg-violet-100 text-violet-700 text-xs font-bold px-3 py-1 rounded-full mb-3 self-start">
                中級者向け
              </div>
              <h2 className="text-xl font-bold text-slate-800 mb-3">AI活用をレベルアップしたい</h2>

              <div className="bg-violet-50 rounded-xl p-3 mb-4 text-xs text-violet-800 leading-relaxed">
                すでにAIを使っているが、精度・スピード・再現性を高めて、より実用的に使いたい方。
              </div>

              <ul className="space-y-2 text-slate-500 text-sm mb-6 flex-1">
                {[
                  '今の使い方をもっと良くしたい',
                  '毎回の作業をもっと速くしたい',
                  'プロンプトや使い分けを改善したい',
                  'AIを実務・ビジネスで本格活用したい',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="text-violet-400 mt-0.5 flex-shrink-0">✓</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="border-t border-slate-100 pt-4 mb-4">
                <div className="text-xs text-slate-400 mb-2">料金目安</div>
                <div className="flex gap-3">
                  <div className="flex-1 bg-slate-50 rounded-lg p-2 text-center">
                    <div className="text-xs text-slate-400">30分</div>
                    <div className="text-sm font-bold text-slate-700">¥1,500〜</div>
                  </div>
                  <div className="flex-1 bg-slate-50 rounded-lg p-2 text-center">
                    <div className="text-xs text-slate-400">60分</div>
                    <div className="text-sm font-bold text-slate-700">¥2,000〜</div>
                  </div>
                </div>
              </div>

              <div className="bg-violet-600 group-hover:bg-violet-700 text-white text-center font-semibold py-2.5 rounded-xl transition-colors text-sm">
                中級者向けカテゴリを見る →
              </div>
            </div>
          </Link>
        </div>

        {/* Interactive level guide */}
        <LevelGuide />

        <div className="text-center mt-6">
          <Link
            href="/consultants"
            className="text-slate-400 hover:text-blue-600 text-sm transition-colors"
          >
            レベルを選ばずすべての相談相手を見る →
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
