'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { createClient } from '@/lib/supabase';

interface MenuForm {
  duration: 30 | 60;
  price: string;
  description: string;
  enabled: boolean;
}

export default function MenuPage() {
  const router = useRouter();
  const [menus, setMenus] = useState<MenuForm[]>([
    { duration: 30, price: '', description: '', enabled: true },
    { duration: 60, price: '', description: '', enabled: false },
  ]);

  const updateMenu = (index: number, field: keyof MenuForm, value: string | boolean) => {
    setMenus((prev) => prev.map((m, i) => (i === index ? { ...m, [field]: value } : m)));
  };

  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  const priceRanges = {
    30: { beginner: '¥1,000〜¥1,500', intermediate: '¥1,500〜¥2,500' },
    60: { beginner: '¥1,500〜¥2,500', intermediate: '¥2,000〜¥4,000' },
  };

  const hasAnyEnabled = menus.some((m) => m.enabled);

  const handleNext = async () => {
    const enabledMenus = menus.filter((m) => m.enabled);
    if (enabledMenus.length === 0) return;

    // 有効なメニューで料金が未入力のものがあれば弾く
    const hasInvalidPrice = enabledMenus.some((m) => !m.price || parseInt(m.price) <= 0);
    if (hasInvalidPrice) {
      setSaveError('有効なメニューの料金を入力してください。');
      return;
    }

    setSaving(true);
    setSaveError('');
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login?redirect=/teach/menu');
        return;
      }

      // コンサルタントのUUID取得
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

      // 無効化されたメニューを削除
      const disabledDurations = menus.filter((m) => !m.enabled).map((m) => m.duration);
      if (disabledDurations.length > 0) {
        await supabase
          .from('consultation_menus')
          .delete()
          .eq('consultant_id', consultant.id)
          .in('duration', disabledDurations);
      }

      // 有効なメニューをupsert
      const upsertData = enabledMenus.map((m) => ({
        consultant_id: consultant.id,
        duration: m.duration,
        price: parseInt(m.price),
        description: m.description.trim() || null,
      }));

      const { error: upsertError } = await supabase
        .from('consultation_menus')
        .upsert(upsertData, { onConflict: 'consultant_id,duration' });

      if (upsertError) {
        setSaveError('保存に失敗しました: ' + upsertError.message);
        setSaving(false);
        return;
      }

      router.push('/teach/calendar');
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
          <h1 className="text-2xl font-bold text-slate-800 mb-2">相談メニューを作成</h1>
          <p className="text-slate-500 text-sm">料金と相談内容の説明を設定してください</p>
        </div>

        {/* Progress */}
        <div className="flex items-center gap-1 mb-8">
          {['会員登録', 'プロフィール', 'レベル・カテゴリ', 'メニュー', 'カレンダー'].map((label, i) => (
            <div key={label} className="flex items-center gap-1 flex-1">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                i < 3 ? 'bg-emerald-500 text-white' : i === 3 ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-400'
              }`}>
                {i < 3 ? '✓' : i + 1}
              </div>
              {i < 4 && <div className={`h-0.5 flex-1 ${i < 3 ? 'bg-emerald-300' : 'bg-slate-100'}`} />}
            </div>
          ))}
        </div>

        <div className="space-y-4">
          {menus.map((menu, index) => (
            <div key={menu.duration} className={`bg-white rounded-2xl border-2 transition-all ${menu.enabled ? 'border-slate-200' : 'border-slate-100 opacity-60'}`}>
              <div className="flex items-center justify-between p-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center text-sm font-bold text-slate-700">
                    {menu.duration}分
                  </div>
                  <div>
                    <div className="font-semibold text-slate-800 text-sm">{menu.duration}分コース</div>
                    <div className="text-xs text-slate-400">相場: {priceRanges[menu.duration].beginner}</div>
                  </div>
                </div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <span className="text-xs text-slate-500">{menu.enabled ? '有効' : '無効'}</span>
                  <div
                    onClick={() => updateMenu(index, 'enabled', !menu.enabled)}
                    className={`w-10 h-6 rounded-full transition-colors cursor-pointer ${menu.enabled ? 'bg-emerald-400' : 'bg-slate-200'}`}
                  >
                    <div className={`w-4 h-4 bg-white rounded-full mt-1 transition-transform ${menu.enabled ? 'translate-x-5' : 'translate-x-1'}`} />
                  </div>
                </label>
              </div>
              {menu.enabled && (
                <div className="p-4 space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                      料金（円）*
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">¥</span>
                      <input
                        type="number"
                        value={menu.price}
                        onChange={(e) => updateMenu(index, 'price', e.target.value)}
                        placeholder={menu.duration === 30 ? '1000' : '1500'}
                        className="w-full border border-slate-200 rounded-xl pl-7 pr-4 py-2.5 text-sm focus:outline-none focus:border-slate-400"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                      メニュー説明 *
                    </label>
                    <textarea
                      value={menu.description}
                      onChange={(e) => updateMenu(index, 'description', e.target.value)}
                      rows={2}
                      placeholder="例：ChatGPTの基本操作から始め、あなたの悩みに合わせた具体的な活用法をお伝えします。"
                      className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-slate-400 resize-none placeholder:text-slate-300"
                    />
                  </div>
                </div>
              )}
            </div>
          ))}

          {saveError && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-sm text-red-700 flex items-center gap-2">
              <span>⚠️</span>{saveError}
            </div>
          )}

          <button
            onClick={handleNext}
            disabled={!hasAnyEnabled || saving}
            className="w-full bg-slate-800 hover:bg-slate-900 disabled:bg-slate-200 disabled:cursor-not-allowed disabled:text-slate-400 text-white font-bold py-3.5 rounded-xl transition-colors mt-4 flex items-center justify-center gap-2"
          >
            {saving
              ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />保存中...</>
              : '次へ：カレンダーを設定 →'}
          </button>
        </div>
      </main>
      <Footer />
    </div>
  );
}
