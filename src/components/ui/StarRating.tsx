interface StarRatingProps {
  rating: number;
  reviewCount?: number;
  size?: 'sm' | 'md';
}

export function StarRating({ rating, reviewCount, size = 'md' }: StarRatingProps) {
  const starSize = size === 'sm' ? 'text-sm' : 'text-base';
  const textSize = size === 'sm' ? 'text-xs' : 'text-sm';

  return (
    <div className="flex items-center gap-1">
      <span className={`${starSize} text-amber-400`}>★</span>
      <span className={`${textSize} font-semibold text-slate-700`}>{rating.toFixed(1)}</span>
      {reviewCount !== undefined && (
        <span className={`${textSize} text-slate-400`}>({reviewCount}件)</span>
      )}
    </div>
  );
}
