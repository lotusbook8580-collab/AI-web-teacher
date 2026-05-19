'use client';

import { useRouter } from 'next/navigation';
import { useState, useMemo, useEffect, useRef } from 'react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

// 2026年の祝日（一部）
const HOLIDAYS: Record<string, string> = {
  '2026-04-29': '昭和の日',
  '2026-05-03': '憲法記念日',
  '2026-05-04': 'みどりの日',
  '2026-05-05': 'こどもの日',
  '2026-05-06': '振替休日',
  '2026-07-20': '海の日',
  '2026-08-11': '山の日',
  '2026-09-21': '敬老の日',
  '2026-09-23': '秋分の日',
  '2026-10-12': 'スポーツの日',
  '2026-11-03': '文化の日',
  '2026-11-23': '勤労感謝の日',
};

const DAY_LABELS = ['日', '月', '火', '水', '木', '金', '土'] as const;

// 30分刻みの時間スロット（9:00〜20:30）
const TIME_SLOTS: string[] = (() => {
  const slots: string[] = [];
  for (let h = 9; h < 21; h++) {
    slots.push(`${h}:00`);
    slots.push(`${h}:30`);
  }
  return slots;
})();

function formatDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function startOfWeek(d: Date): Date {
  const result = new Date(d);
  result.setHours(0, 0, 0, 0);
  result.setDate(result.getDate() - result.getDay()); // Sunday-start
  return result;
}

function getWeekDays(start: Date): Date[] {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start);
    d.setDate(d.getDate() + i);
    return d;
  });
}

export default function CalendarPage() {
  const router = useRouter();
  const [weekStart, setWeekStart] = useState(() => startOfWeek(new Date()));
  const [availableSlots, setAvailableSlots] = useState<Set<string>>(new Set());
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [loadingSlots, setLoadingSlots] = useState(true);

  // 変更があったかどうか
  const hasChanges = useRef(false);

  // 初期ロード
  useEffect(() => {
    fetch('/api/consultant/availability')
      .then((res) => res.json())
      .then((data) => {
        if (data.availability) {
          const loaded = new Set<string>(
            (data.availability as { date: string; time_slot: string }[]).map(
              (s) => `${s.date}-${s.time_slot}`
            )
          );
          setAvailableSlots(loaded);
        }
      })
      .catch(console.error)
      .finally(() => setLoadingSlots(false));
  }, []);

  const days = useMemo(() => getWeekDays(weekStart), [weekStart]);
  const monthLabel = `${weekStart.getFullYear()}年${weekStart.getMonth() + 1}月`;

  const toggleSlot = (dateKey: string, time: string) => {
    const key = `${dateKey}-${time}`;
    hasChanges.current = true;
    setAvailableSlots((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const toggleDay = (dateKey: string) => {
    const daySlots = TIME_SLOTS.map((t) => `${dateKey}-${t}`);
    const allSelected = daySlots.every((s) => availableSlots.has(s));
    hasChanges.current = true;
    setAvailableSlots((prev) => {
      const next = new Set(prev);
      if (allSelected) daySlots.forEach((s) => next.delete(s));
      else daySlots.forEach((s) => next.add(s));
      return next;
    });
  };

  const toggleTime = (time: string) => {
    const slots = days.map((d) => `${formatDateKey(d)}-${time}`);
    const allSelected = slots.every((s) => availableSlots.has(s));
    hasChanges.current = true;
    setAvailableSlots((prev) => {
      const next = new Set(prev);
      if (allSelected) slots.forEach((s) => next.delete(s));
      else slots.forEach((s) => next.add(s));
      return next;
    });
  };

  const goPrevWeek = () => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() - 7);
    setWeekStart(d);
  };
  const goNextWeek = () => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + 7);
    setWeekStart(d);
  };
  const goToday = () => setWeekStart(startOfWeek(new Date()));

  const handleSave = async (goToDashboard = false) => {
    setSaving(true);
    setSaveError('');
    try {
      // key形式: YYYY-MM-DD-HH:MM → { date: "YYYY-MM-DD", time_slot: "HH:MM" }
      const slots = Array.from(availableSlots).map((key) => {
        const parts = key.split('-');
        return {
          date: parts.slice(0, 3).join('-'),
          time_slot: parts[3],
        };
      });

      const res = await fetch('/api/consultant/availability', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slots, replaceAll: true }),
      });

      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        setSaveError(d.error ?? '保存に失敗しました');
        setSaving(false);
        return;
      }

      hasChanges.current = false;
      if (goToDashboard) {
        router.push('/teach/dashboard');
      }
    } catch {
      setSaveError('通信エラーが発生しました');
    }
    setSaving(false);
  };

  return (
    <div className="min-h-screen">
      <Header />
      <main className="max-w-3xl mx-auto px-4 py-12">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-slate-800 mb-2">対応可能な時間を設定</h1>
          <p className="text-slate-500 text-sm">
            日程ごとに対応可能な時間帯を選んでください（30分刻み）
          </p>
        </div>

        {/* Progress */}
        <div className="flex items-center gap-1 mb-8">
          {['会員登録', 'プロフィール', 'レベル・カテゴリ', 'メニュー', 'カレンダー'].map(
            (label, i) => (
              <div key={label} className="flex items-center gap-1 flex-1">
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                    i < 4 ? 'bg-emerald-500 text-white' : 'bg-slate-800 text-white'
                  }`}
                >
                  {i < 4 ? '✓' : i + 1}
                </div>
                {i < 4 && <div className="h-0.5 flex-1 bg-emerald-300" />}
              </div>
            ),
          )}
        </div>

        {/* Week navigation */}
        <div className="flex items-center justify-between mb-3 px-1">
          <button
            onClick={goPrevWeek}
            className="text-slate-500 hover:text-slate-800 text-sm font-semibold px-3 py-1.5 rounded-lg hover:bg-slate-100 transition-colors"
          >
            ← 前の週
          </button>
          <div className="flex items-center gap-3">
            <span className="font-bold text-slate-800 text-base">{monthLabel}</span>
            <button
              onClick={goToday}
              className="text-xs text-blue-600 hover:underline font-semibold"
            >
              今週
            </button>
          </div>
          <button
            onClick={goNextWeek}
            className="text-slate-500 hover:text-slate-800 text-sm font-semibold px-3 py-1.5 rounded-lg hover:bg-slate-100 transition-colors"
          >
            次の週 →
          </button>
        </div>

        {/* Calendar grid */}
        <div className="relative bg-white rounded-2xl border border-slate-200 overflow-x-auto shadow-sm">
          {loadingSlots && (
            <div className="absolute inset-0 bg-white/80 flex items-center justify-center rounded-2xl z-10">
              <span className="w-5 h-5 border-2 border-slate-200 border-t-slate-600 rounded-full animate-spin mr-2" />
              <span className="text-slate-400 text-sm">読み込み中...</span>
            </div>
          )}
          <table className="w-full text-center min-w-[560px]">
            <thead>
              <tr className="border-b-2 border-slate-100">
                <th className="text-xs font-semibold text-slate-400 py-3 px-2 w-16 text-left bg-slate-50/50">
                  時間
                </th>
                {days.map((d) => {
                  const dateKey = formatDateKey(d);
                  const dow = d.getDay();
                  const holiday = HOLIDAYS[dateKey];
                  const colorClass =
                    dow === 0 || holiday
                      ? 'text-red-500'
                      : dow === 6
                      ? 'text-blue-500'
                      : 'text-slate-700';

                  // この日の選択状態
                  const daySlots = TIME_SLOTS.map((t) => `${dateKey}-${t}`);
                  const allSelected = daySlots.every((s) => availableSlots.has(s));

                  return (
                    <th key={dateKey} className="py-2 px-1 bg-slate-50/50 border-l border-slate-100">
                      <button
                        onClick={() => toggleDay(dateKey)}
                        className={`w-12 mx-auto rounded-lg p-1 transition-colors hover:bg-slate-100 ${
                          allSelected ? 'bg-rose-50' : ''
                        }`}
                        title={`この日を一括切り替え${holiday ? `（${holiday}）` : ''}`}
                      >
                        <div className={`text-base font-bold leading-tight ${colorClass}`}>
                          {d.getDate()}
                        </div>
                        <div className={`text-[10px] font-medium ${colorClass}`}>
                          {holiday ? '祝' : DAY_LABELS[dow]}
                        </div>
                      </button>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {TIME_SLOTS.map((time, idx) => {
                const slotsForTime = days.map((d) => `${formatDateKey(d)}-${time}`);
                const allSelectedRow = slotsForTime.every((s) => availableSlots.has(s));
                return (
                  <tr
                    key={time}
                    className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/30'}
                  >
                    <td className="text-xs font-semibold text-slate-500 py-1.5 px-2 text-left border-r border-slate-100">
                      <button
                        onClick={() => toggleTime(time)}
                        className={`w-full text-left hover:text-slate-800 transition-colors ${
                          allSelectedRow ? 'text-rose-500 font-bold' : ''
                        }`}
                        title="この時間帯を一括切り替え"
                      >
                        {time}
                      </button>
                    </td>
                    {days.map((d) => {
                      const dateKey = formatDateKey(d);
                      const key = `${dateKey}-${time}`;
                      const selected = availableSlots.has(key);
                      return (
                        <td key={dateKey} className="py-1 px-1 border-l border-slate-100">
                          <button
                            onClick={() => toggleSlot(dateKey, time)}
                            className="w-9 h-9 rounded-full flex items-center justify-center transition-all hover:scale-110 mx-auto"
                            aria-label={`${dateKey} ${time}`}
                          >
                            {selected ? (
                              <span className="text-rose-500 text-2xl leading-none font-bold">
                                ◎
                              </span>
                            ) : (
                              <span className="text-slate-300 text-xl leading-none">×</span>
                            )}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Legend & info */}
        <div className="flex flex-wrap items-center justify-between gap-3 mt-4 text-xs text-slate-500">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <span className="text-rose-500 text-lg leading-none">◎</span> 対応可能
            </span>
            <span className="flex items-center gap-1.5">
              <span className="text-slate-300 text-lg leading-none">×</span> 対応不可
            </span>
          </div>
          <span className="font-semibold">{availableSlots.size} スロット選択中</span>
        </div>

        <div className="mt-3 bg-blue-50 border border-blue-100 rounded-xl px-4 py-3 text-xs text-blue-800 leading-relaxed">
          <div className="font-bold mb-1">💡 操作のヒント</div>
          <ul className="space-y-0.5">
            <li>・各セルをクリックすると ◎ / × が切り替わります</li>
            <li>・日付の見出しをクリックすると、その日全体を一括切り替えできます</li>
            <li>・時間の見出しをクリックすると、その時間帯（全日）を一括切り替えできます</li>
          </ul>
        </div>

        {saveError && (
          <div className="mt-4 bg-red-50 border border-red-200 rounded-xl p-3 text-sm text-red-700 flex items-center gap-2">
            <span>⚠️</span>{saveError}
          </div>
        )}

        <div className="mt-6 flex gap-3">
          <button
            onClick={() => handleSave(false)}
            disabled={saving}
            className="flex-1 bg-slate-200 hover:bg-slate-300 disabled:opacity-50 text-slate-700 font-bold py-3.5 rounded-xl transition-colors flex items-center justify-center gap-2"
          >
            {saving && <span className="w-4 h-4 border-2 border-slate-400/30 border-t-slate-600 rounded-full animate-spin" />}
            変更を保存
          </button>
          <button
            onClick={() => handleSave(true)}
            disabled={saving}
            className="flex-1 bg-slate-800 hover:bg-slate-900 disabled:opacity-50 text-white font-bold py-3.5 rounded-xl transition-colors flex items-center justify-center gap-2"
          >
            {saving && <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
            保存してダッシュボードへ →
          </button>
        </div>
        <p className="text-center text-slate-400 text-xs mt-2">
          カレンダーはダッシュボードからいつでも変更できます
        </p>
      </main>
      <Footer />
    </div>
  );
}
