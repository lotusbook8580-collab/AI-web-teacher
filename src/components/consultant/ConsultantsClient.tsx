'use client';

import { useState, useMemo } from 'react';
import { Consultant } from '@/types';
import { ConsultantCardWithCompare } from './ConsultantCardWithCompare';
import { CompareBar } from '@/components/ui/CompareBar';
import { allCategories } from '@/data/categories';
import { useCompare } from '@/hooks/useCompare';

type SortKey = 'rating' | 'reviews' | 'price-asc' | 'price-desc';
type LevelFilter = '' | 'beginner' | 'intermediate';

interface Props {
  consultants: Consultant[];
  initialLevel?: string;
  initialCategory?: string;
}

export function ConsultantsClient({ consultants, initialLevel = '', initialCategory = '' }: Props) {
  const [query, setQuery] = useState('');
  const [level, setLevel] = useState<LevelFilter>(
    initialLevel === 'beginner' || initialLevel === 'intermediate' ? initialLevel : '',
  );
  const [category, setCategory] = useState(initialCategory);
  const [sort, setSort] = useState<SortKey>('rating');
  const [showAllCategories, setShowAllCategories] = useState(false);

  const { list: compareList, toggle: toggleCompare, clear: clearCompare, isComparing, isFull } = useCompare();

  const filtered = useMemo(() => {
    let result = consultants;
    if (level) result = result.filter((c) => c.level === level);
    if (category) result = result.filter((c) => c.specialties.includes(category));
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      result = result.filter(
        (c) =>
          c.name.includes(q) ||
          c.bio.toLowerCase().includes(q) ||
          c.background.toLowerCase().includes(q) ||
          c.canSolve.some((s) => s.toLowerCase().includes(q)) ||
          c.specialties.some((id) => {
            const cat = allCategories.find((a) => a.id === id);
            return cat?.name.toLowerCase().includes(q);
          }),
      );
    }
    return [...result].sort((a, b) => {
      if (sort === 'rating') return b.rating - a.rating;
      if (sort === 'reviews') return b.reviewCount - a.reviewCount;
      if (sort === 'price-asc')
        return Math.min(...a.menus.map((m) => m.price)) - Math.min(...b.menus.map((m) => m.price));
      if (sort === 'price-desc')
        return Math.min(...b.menus.map((m) => m.price)) - Math.min(...a.menus.map((m) => m.price));
      return 0;
    });
  }, [consultants, level, category, query, sort]);

  const visibleCategories = allCategories.filter((c) => !level || c.level === level);
  const displayedCategories = showAllCategories ? visibleCategories : visibleCategories.slice(0, 6);

  const hasFilter = query || level || category;

  return (
    <div className={compareList.length > 0 ? 'pb-24' : ''}>

      {/* Search */}
      <div className="relative mb-5">
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>
          </svg>
        </span>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="名前・悩み・キーワードで検索…"
          className="w-full bg-white border border-slate-200 rounded-2xl pl-11 pr-10 py-3.5 text-sm text-slate-700 focus:outline-none focus:border-blue-400 shadow-sm placeholder:text-slate-300 transition-colors"
        />
        {query && (
          <button onClick={() => setQuery('')} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-lg leading-none">
            ×
          </button>
        )}
      </div>

      {/* Level filter */}
      <div className="flex gap-2 mb-4">
        {([
          { value: '' as LevelFilter, label: 'すべて' },
          { value: 'beginner' as LevelFilter, label: '🌱 初心者向け' },
          { value: 'intermediate' as LevelFilter, label: '🚀 中級者向け' },
        ] as const).map((opt) => (
          <button
            key={opt.value}
            onClick={() => { setLevel(opt.value); setCategory(''); }}
            className={`text-sm px-4 py-2 rounded-full border-2 font-semibold transition-all whitespace-nowrap ${
              level === opt.value
                ? opt.value === 'beginner'
                  ? 'bg-blue-600 text-white border-blue-600'
                  : opt.value === 'intermediate'
                  ? 'bg-violet-600 text-white border-violet-600'
                  : 'bg-slate-800 text-white border-slate-800'
                : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Category filter */}
      <div className="mb-5">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">カテゴリで絞り込む</span>
          {visibleCategories.length > 6 && (
            <button
              onClick={() => setShowAllCategories(!showAllCategories)}
              className="text-xs text-blue-600 hover:text-blue-700 font-medium transition-colors"
            >
              {showAllCategories ? '折りたたむ ↑' : `すべて表示 (${visibleCategories.length}) ↓`}
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setCategory('')}
            className={`text-xs px-3 py-1.5 rounded-full border font-semibold transition-all ${
              !category
                ? 'bg-slate-700 text-white border-slate-700'
                : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300'
            }`}
          >
            すべて
          </button>

          {displayedCategories.map((cat) => {
            const active = category === cat.id;
            const isBeginner = cat.level === 'beginner';
            return (
              <button
                key={cat.id}
                onClick={() => setCategory(active ? '' : cat.id)}
                className={`text-xs px-3 py-1.5 rounded-full border font-semibold transition-all ${
                  active
                    ? isBeginner
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-violet-600 text-white border-violet-600'
                    : isBeginner
                    ? 'bg-white text-slate-500 border-slate-200 hover:border-blue-200 hover:text-blue-600'
                    : 'bg-white text-slate-500 border-slate-200 hover:border-violet-200 hover:text-violet-600'
                }`}
              >
                {cat.icon} {cat.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Sort + active filter summary */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2 flex-wrap">
          <p className="text-sm text-slate-500">
            <span className="font-bold text-slate-800">{filtered.length}名</span>が見つかりました
          </p>
          {hasFilter && (
            <button
              onClick={() => { setQuery(''); setLevel(''); setCategory(''); }}
              className="text-xs text-slate-400 hover:text-red-500 border border-slate-200 rounded-full px-2.5 py-1 transition-colors"
            >
              ✕ フィルターをリセット
            </button>
          )}
        </div>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as SortKey)}
          className="text-xs border border-slate-200 rounded-xl px-3 py-2 text-slate-600 focus:outline-none focus:border-slate-400 bg-white"
        >
          <option value="rating">評価が高い順</option>
          <option value="reviews">レビュー数順</option>
          <option value="price-asc">価格が安い順</option>
          <option value="price-desc">価格が高い順</option>
        </select>
      </div>

      {/* Compare hint */}
      {compareList.length === 0 && filtered.length >= 2 && (
        <p className="text-xs text-slate-400 mb-4 flex items-center gap-1.5">
          <span>💡</span>
          カードの「比較に追加」で最大3名を並べて比較できます
        </p>
      )}

      {/* Results */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((c) => (
            <ConsultantCardWithCompare
              key={c.id}
              consultant={c}
              isComparing={isComparing(c.id)}
              isFull={isFull}
              onToggle={toggleCompare}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-white rounded-2xl border border-slate-100">
          <div className="text-4xl mb-4">🔍</div>
          <p className="font-semibold text-slate-700 mb-1">条件に合う相談相手が見つかりませんでした</p>
          <p className="text-slate-400 text-sm mb-5">検索キーワードやフィルターを変えてみてください</p>
          <button
            onClick={() => { setQuery(''); setLevel(''); setCategory(''); }}
            className="text-sm text-blue-600 hover:underline"
          >
            すべての相談相手を見る
          </button>
        </div>
      )}

      {/* Compare floating bar */}
      <CompareBar list={compareList} consultants={consultants} onClear={clearCompare} />
    </div>
  );
}
