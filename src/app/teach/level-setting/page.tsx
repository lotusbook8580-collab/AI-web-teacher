'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { createClient } from '@/lib/supabase';

type LevelChoice = 'beginner' | 'intermediate' | 'both' | '';

export default function LevelSettingPage() {
  const router = useRouter();
  const [selectedLevel, setSelectedLevel] = useState<LevelChoice>('');

  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLevel) return;
    setSaving(true);
    setSaveError('');
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login?redirect=/teach/level-setting');
        return;
      }

      const { error } = await supabase
        .from('consultants')
        .update({ level: selectedLevel })
        .eq('user_id', user.id);

      if (error) {
        setSaveError('保存に失敗しました: ' + error.message);
        setSaving(false);
        return;
      }

      router.push('/teach/category-setting');
    } catch {
      setSaveError('通信エラーが発生しました。再度お試しください。');
      setSaving(false);
    }
  };

  const levels = [
    {
      id: 'beginner' as LevelChoice,
      icon: '🌱',
      label: '初心者向け',
      desc: 'AIをはじめたばかりの方・何から始めるかわからない方を対象に',
      color: 'border-blue-300 bg-blue-50',
      badge: 'bg-blue-100 text-blue-700',
    },
    {
      id: 'intermediate' as LevelChoice,
      icon: '🚀',
      label: '中級者向け',
      desc: 'すでにAIを使っていて、精度や効率をさらに上げたい方を対象に',
      color: 'border-violet-300 bg-violet-50',
      badge: 'bg-violet-100 text-violet-700',
    },
    {
      id: 'both' as LevelChoice,
      icon: '✨',
      label: '両方対応できる',
      desc: '初心者・中級者どちらの相談にも対応できる',
      color: 'border-emerald-300 bg-emerald-50',
      badge: 'bg-emerald-100 text-emerald-700',
    },
  ];

  return (
    <div className="min-h-screen">
      <Header />
      <main className="max-w-lg mx-auto px-4 py-12">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-slate-800 mb-2">対応レベルを設定</h1>
          <p className="text-slate-500 text-sm">どのレベルの相談者に対応できますか？</p>
        </div>

        {/* Progress */}
        <div className="flex items-center gap-1 mb-8">
          {['会員登録', 'プロフィール', 'レベル・カテゴリ', 'メニュー', 'カレンダー'].map((label, i) => (
            <div key={label} className="flex items-center gap-1 flex-1">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                i < 2 ? 'bg-emerald-500 text-white' : i === 2 ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-400'
              }`}>
                {i < 2 ? '✓' : i + 1}
              </div>
              {i < 4 && <div className={`h-0.5 flex-1 ${i < 2 ? 'bg-emerald-300' : 'bg-slate-100'}`} />}
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {levels.map((level) => (
            <button
              key={level.id}
              type="button"
              onClick={() => setSelectedLevel(level.id)}
              className={`w-full text-left border-2 rounded-2xl p-5 transition-all ${
                selectedLevel === level.id ? level.color : 'border-slate-100 bg-white hover:border-slate-200'
              }`}
            >
              <div className="flex items-start gap-4">
                <span className="text-2xl">{level.icon}</span>
                <div>
                  <div className={`inline-block text-xs font-bold px-2.5 py-1 rounded-full mb-2 ${level.badge}`}>
                    {level.label}
                  </div>
                  <p className="text-slate-600 text-sm">{level.desc}</p>
                </div>
                <div className={`ml-auto w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                  selectedLevel === level.id ? 'border-slate-800 bg-slate-800' : 'border-slate-200'
                }`}>
                  {selectedLevel === level.id && <div className="w-2 h-2 bg-white rounded-full" />}
                </div>
              </div>
            </button>
          ))}

          {saveError && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-sm text-red-700 flex items-center gap-2">
              <span>⚠️</span>{saveError}
            </div>
          )}

          <button
            type="submit"
            disabled={!selectedLevel || saving}
            className="w-full bg-slate-800 hover:bg-slate-900 disabled:bg-slate-200 disabled:cursor-not-allowed disabled:text-slate-400 text-white font-bold py-3.5 rounded-xl transition-colors mt-4 flex items-center justify-center gap-2"
          >
            {saving
              ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />保存中...</>
              : '次へ：対応カテゴリを設定 →'}
          </button>
        </form>
      </main>
      <Footer />
    </div>
  );
}
