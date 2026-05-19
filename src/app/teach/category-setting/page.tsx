'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { allCategories } from '@/data/categories';
import { createClient } from '@/lib/supabase';

export default function CategorySettingPage() {
  const router = useRouter();
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  const toggleCategory = (id: string) => {
    setSelectedCategories((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  };

  const beginnerCats = allCategories.filter((c) => c.level === 'beginner');
  const intermediateCats = allCategories.filter((c) => c.level === 'intermediate');

  const handleNext = async () => {
    if (selectedCategories.length === 0) return;
    setSaving(true);
    setSaveError('');
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login?redirect=/teach/category-setting');
        return;
      }

      // コンサルタントのUUIDを取得
      const { data: consultant, error: fetchError } = await supabase
        .from('consultants')
        .select('id')
        .eq('user_id', user.id)
        .single();

      if (fetchError || !consultant) {
        setSaveError('コンサルタント情報が見つかりません。プロフィールから登録し直してください。');
        setSaving(false);
        return;
      }

      // 既存のspecialtiesを削除してから新規挿入
      await supabase
        .from('consultant_specialties')
        .delete()
        .eq('consultant_id', consultant.id);

      const inserts = selectedCategories.map((categoryId) => ({
        consultant_id: consultant.id,
        category_id: categoryId,
      }));

      const { error: insertError } = await supabase
        .from('consultant_specialties')
        .insert(inserts);

      if (insertError) {
        setSaveError('保存に失敗しました: ' + insertError.message);
        setSaving(false);
        return;
      }

      router.push('/teach/menu');
    } catch {
      setSaveError('通信エラーが発生しました。再度お試しください。');
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen">
      <Header />
      <main className="max-w-lg mx-auto px-4 py-12">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-slate-800 mb-2">対応カテゴリを設定</h1>
          <p className="text-slate-500 text-sm">得意な相談カテゴリを選んでください（複数選択可）</p>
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

        <div className="space-y-6">
          <div>
            <h2 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
              <span className="bg-blue-100 text-blue-700 text-xs px-2 py-0.5 rounded-full">初心者向け</span>
              カテゴリ
            </h2>
            <div className="grid grid-cols-1 gap-2">
              {beginnerCats.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => toggleCategory(cat.id)}
                  className={`flex items-center gap-3 p-3.5 rounded-xl border-2 text-left transition-all ${
                    selectedCategories.includes(cat.id)
                      ? 'border-blue-300 bg-blue-50'
                      : 'border-slate-100 hover:border-slate-200'
                  }`}
                >
                  <span className="text-xl">{cat.icon}</span>
                  <span className="text-sm font-medium text-slate-700 flex-1">{cat.name}</span>
                  <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center ${
                    selectedCategories.includes(cat.id) ? 'border-blue-500 bg-blue-500' : 'border-slate-200'
                  }`}>
                    {selectedCategories.includes(cat.id) && <span className="text-white text-xs">✓</span>}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
              <span className="bg-violet-100 text-violet-700 text-xs px-2 py-0.5 rounded-full">中級者向け</span>
              カテゴリ
            </h2>
            <div className="grid grid-cols-1 gap-2">
              {intermediateCats.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => toggleCategory(cat.id)}
                  className={`flex items-center gap-3 p-3.5 rounded-xl border-2 text-left transition-all ${
                    selectedCategories.includes(cat.id)
                      ? 'border-violet-300 bg-violet-50'
                      : 'border-slate-100 hover:border-slate-200'
                  }`}
                >
                  <span className="text-xl">{cat.icon}</span>
                  <span className="text-sm font-medium text-slate-700 flex-1">{cat.name}</span>
                  <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center ${
                    selectedCategories.includes(cat.id) ? 'border-violet-500 bg-violet-500' : 'border-slate-200'
                  }`}>
                    {selectedCategories.includes(cat.id) && <span className="text-white text-xs">✓</span>}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {selectedCategories.length > 0 && (
            <p className="text-sm text-emerald-600 font-medium">
              ✓ {selectedCategories.length}カテゴリを選択中
            </p>
          )}

          {saveError && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-sm text-red-700 flex items-center gap-2">
              <span>⚠️</span>{saveError}
            </div>
          )}

          <button
            onClick={handleNext}
            disabled={selectedCategories.length === 0 || saving}
            className="w-full bg-slate-800 hover:bg-slate-900 disabled:bg-slate-200 disabled:cursor-not-allowed disabled:text-slate-400 text-white font-bold py-3.5 rounded-xl transition-colors flex items-center justify-center gap-2"
          >
            {saving
              ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />保存中...</>
              : '次へ：相談メニューを作成 →'}
          </button>
        </div>
      </main>
      <Footer />
    </div>
  );
}
