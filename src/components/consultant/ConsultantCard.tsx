'use client';

import Link from 'next/link';
import { Consultant } from '@/types';
import { LevelBadge, TagBadge } from '@/components/ui/Badge';
import { StarRating } from '@/components/ui/StarRating';
import { getCategoryById } from '@/data/categories';
import { useFavorites } from '@/hooks/useFavorites';
import { useToast } from '@/components/ui/Toast';

interface ConsultantCardProps {
  consultant: Consultant;
}

export function ConsultantCard({ consultant }: ConsultantCardProps) {
  const { isFavorite, toggle } = useFavorites();
  const { show, ToastComponent } = useToast();
  const favorited = isFavorite(consultant.id);

  const menu30 = consultant.menus.find((m) => m.duration === 30);
  const menu60 = consultant.menus.find((m) => m.duration === 60);
  const previewSolve = consultant.canSolve[0];

  return (
    <div className="relative group">
      {ToastComponent}

      {/* Favorite button */}
      <button
        onClick={(e) => {
          e.preventDefault();
          const next = !favorited;
          toggle(consultant.id);
          show(next ? 'お気に入りに追加しました' : 'お気に入りから削除しました', next ? 'success' : 'info');
        }}
        aria-label={favorited ? 'お気に入りを解除' : 'お気に入りに追加'}
        className={`absolute top-3 right-3 z-10 w-8 h-8 rounded-full flex items-center justify-center text-base transition-all shadow-sm ${
          favorited
            ? 'bg-rose-50 text-rose-500 hover:bg-rose-100'
            : 'bg-white text-slate-300 hover:text-rose-400 hover:bg-rose-50 opacity-0 group-hover:opacity-100'
        }`}
      >
        {favorited ? '♥' : '♡'}
      </button>

      <Link href={`/consultants/${consultant.id}`} className="block h-full">
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all duration-200 p-5 h-full flex flex-col">

          {/* Profile header */}
          <div className="flex items-start gap-3 mb-3">
            <div className={`w-14 h-14 rounded-2xl ${consultant.avatarColor} flex items-center justify-center text-white text-xl font-bold flex-shrink-0`}>
              {consultant.initials}
            </div>
            <div className="flex-1 min-w-0 pr-6">
              <div className="flex items-center gap-1.5 flex-wrap mb-1">
                <LevelBadge level={consultant.level} size="sm" />
                {consultant.isPopular && (
                  <span className="text-xs px-2 py-0.5 bg-amber-50 text-amber-600 font-semibold rounded-full">人気</span>
                )}
                {consultant.isNew && (
                  <span className="text-xs px-2 py-0.5 bg-emerald-50 text-emerald-600 font-semibold rounded-full">NEW</span>
                )}
              </div>
              <h3 className="font-bold text-slate-800 text-base leading-tight group-hover:text-blue-600 transition-colors">
                {consultant.name}
              </h3>
              <StarRating rating={consultant.rating} reviewCount={consultant.reviewCount} size="sm" />
            </div>
          </div>

          {/* Bio */}
          <p className="text-xs text-slate-500 leading-relaxed mb-3 line-clamp-2">
            {consultant.bio}
          </p>

          {/* Solve preview — key differentiator */}
          {previewSolve && (
            <div className="bg-slate-50 rounded-xl px-3 py-2 mb-3 flex items-start gap-2">
              <span className="text-slate-400 text-xs mt-0.5 flex-shrink-0">Q.</span>
              <p className="text-slate-600 text-xs leading-snug line-clamp-2">{previewSolve}</p>
            </div>
          )}

          {/* Category tags */}
          <div className="flex flex-wrap gap-1.5 mb-4 flex-1">
            {consultant.specialties.slice(0, 2).map((categoryId) => {
              const category = getCategoryById(categoryId);
              return category ? (
                <TagBadge key={categoryId} variant={consultant.level === 'beginner' ? 'blue' : 'violet'}>
                  {category.icon} {category.name}
                </TagBadge>
              ) : null;
            })}
          </div>

          {/* Price — clear, prominent display */}
          <div className="pt-3 border-t border-slate-50">
            <div className="flex items-center gap-2">
              {menu30 && (
                <div className="flex-1 bg-slate-50 rounded-xl p-2 text-center">
                  <div className="text-xs text-slate-400">30分</div>
                  <div className={`text-sm font-bold ${consultant.level === 'beginner' ? 'text-blue-600' : 'text-violet-600'}`}>
                    ¥{menu30.price.toLocaleString()}
                  </div>
                </div>
              )}
              {menu60 && (
                <div className="flex-1 bg-slate-50 rounded-xl p-2 text-center">
                  <div className="text-xs text-slate-400">60分</div>
                  <div className={`text-sm font-bold ${consultant.level === 'beginner' ? 'text-blue-600' : 'text-violet-600'}`}>
                    ¥{menu60.price.toLocaleString()}
                  </div>
                </div>
              )}
              <div className={`flex-1 py-2 text-center text-xs font-semibold rounded-xl text-white transition-colors ${
                consultant.level === 'beginner'
                  ? 'bg-blue-600 group-hover:bg-blue-700'
                  : 'bg-violet-600 group-hover:bg-violet-700'
              }`}>
                詳細を見る →
              </div>
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
}
