'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

const INTEREST_TAGS = [
  'ChatGPT', 'Claude', 'Gemini', 'プロンプト設計', '業務効率化',
  '画像生成', '動画生成', 'コード生成', 'データ分析', 'RAG',
  'エージェント', 'Notion AI', '英語学習', 'マーケティング', '副業活用',
];

export default function ProfileEditPage() {
  const router = useRouter();
  const [name, setName] = useState('ゲストユーザー');
  const [nickname, setNickname] = useState('');
  const [bio, setBio] = useState('');
  const [level, setLevel] = useState<'beginner' | 'intermediate'>('beginner');
  const [avatar, setAvatar] = useState('👤');
  const [interests, setInterests] = useState<string[]>(['ChatGPT', '業務効率化']);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const toggleInterest = (tag: string) => {
    setInterests((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      setSaved(true);
      setTimeout(() => router.push('/mypage'), 1200);
    }, 600);
  };

  const AVATARS = ['👤', '😀', '😎', '🧑‍💻', '👩‍💼', '👨‍🎓', '🦉', '🐱', '🐼', '🦊'];

  return (
    <div className="min-h-screen">
      <Header />
      <main className="max-w-3xl mx-auto px-4 py-10">
        <nav className="text-sm text-slate-400 mb-6">
          <Link href="/" className="hover:text-blue-600 transition-colors">トップ</Link>
          <span className="mx-2">›</span>
          <Link href="/mypage" className="hover:text-blue-600 transition-colors">マイページ</Link>
          <span className="mx-2">›</span>
          <span className="text-slate-600">プロフィール編集</span>
        </nav>

        <h1 className="text-xl font-bold text-slate-800 mb-6">プロフィール編集</h1>

        {saved && (
          <div className="mb-4 bg-emerald-50 border border-emerald-100 text-emerald-700 text-sm rounded-xl px-4 py-3 flex items-center gap-2">
            <span>✓</span>保存しました。マイページに戻ります…
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-6">
          {/* Avatar */}
          <div className="bg-white rounded-2xl border border-slate-100 p-6">
            <h2 className="font-bold text-slate-800 mb-4">アバター</h2>
            <div className="flex items-center gap-5">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-violet-100 rounded-2xl flex items-center justify-center text-4xl flex-shrink-0">
                {avatar}
              </div>
              <div className="flex flex-wrap gap-2">
                {AVATARS.map((a) => (
                  <button
                    key={a}
                    type="button"
                    onClick={() => setAvatar(a)}
                    className={`w-10 h-10 rounded-xl text-xl flex items-center justify-center transition-all ${
                      avatar === a
                        ? 'bg-blue-100 ring-2 ring-blue-500'
                        : 'bg-slate-50 hover:bg-slate-100'
                    }`}
                  >
                    {a}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Basic info */}
          <div className="bg-white rounded-2xl border border-slate-100 p-6 space-y-4">
            <h2 className="font-bold text-slate-800">基本情報</h2>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">
                お名前 <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">
                ニックネーム（任意）
              </label>
              <input
                type="text"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="相談相手に表示される名前"
                className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">
                自己紹介（任意）
              </label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={4}
                maxLength={300}
                placeholder="どんなAIの使い方に興味があるか、どんな相談をしたいか自由に書いてください"
                className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              />
              <p className="text-xs text-slate-400 mt-1 text-right">{bio.length} / 300</p>
            </div>
          </div>

          {/* Level */}
          <div className="bg-white rounded-2xl border border-slate-100 p-6">
            <h2 className="font-bold text-slate-800 mb-1">AIスキルレベル</h2>
            <p className="text-xs text-slate-500 mb-4">おすすめ相談相手の表示に使われます</p>
            <div className="grid grid-cols-2 gap-3">
              {([
                { value: 'beginner', label: '初心者', desc: 'これから使い始める' },
                { value: 'intermediate', label: '中級者', desc: '業務で活用したい' },
              ] as const).map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setLevel(opt.value)}
                  className={`p-4 rounded-xl border-2 text-left transition-colors ${
                    level === opt.value
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <p className="font-bold text-slate-800 text-sm mb-0.5">{opt.label}</p>
                  <p className="text-xs text-slate-500">{opt.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Interests */}
          <div className="bg-white rounded-2xl border border-slate-100 p-6">
            <h2 className="font-bold text-slate-800 mb-1">興味のあるトピック</h2>
            <p className="text-xs text-slate-500 mb-4">
              選択したトピックに詳しい相談相手をおすすめします（{interests.length}件選択中）
            </p>
            <div className="flex flex-wrap gap-2">
              {INTEREST_TAGS.map((tag) => {
                const selected = interests.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleInterest(tag)}
                    className={`text-xs font-medium px-3 py-1.5 rounded-full border transition-colors ${
                      selected
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : 'bg-white border-slate-200 text-slate-600 hover:border-blue-300'
                    }`}
                  >
                    {selected ? '✓ ' : ''}{tag}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 sticky bottom-4">
            <Link
              href="/mypage"
              className="flex-1 text-center border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 font-semibold px-5 py-3 rounded-xl text-sm transition-colors"
            >
              キャンセル
            </Link>
            <button
              type="submit"
              disabled={saving || !name}
              className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-200 disabled:cursor-not-allowed text-white font-semibold px-5 py-3 rounded-xl text-sm transition-colors"
            >
              {saving ? '保存中…' : '変更を保存'}
            </button>
          </div>
        </form>
      </main>
      <Footer />
    </div>
  );
}
