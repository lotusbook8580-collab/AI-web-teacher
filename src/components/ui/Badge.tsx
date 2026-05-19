import { Level } from '@/types';

interface BadgeProps {
  level: Level;
  size?: 'sm' | 'md';
}

export function LevelBadge({ level, size = 'md' }: BadgeProps) {
  const sizeClass = size === 'sm' ? 'text-xs px-2 py-0.5' : 'text-xs px-2.5 py-1';
  if (level === 'beginner') {
    return (
      <span className={`${sizeClass} bg-blue-100 text-blue-700 font-semibold rounded-full`}>
        初心者向け
      </span>
    );
  }
  if (level === 'both') {
    return (
      <span className={`${sizeClass} bg-emerald-100 text-emerald-700 font-semibold rounded-full`}>
        初心者・中級者向け
      </span>
    );
  }
  return (
    <span className={`${sizeClass} bg-violet-100 text-violet-700 font-semibold rounded-full`}>
      中級者向け
    </span>
  );
}

interface TagBadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'blue' | 'violet' | 'green';
}

export function TagBadge({ children, variant = 'default' }: TagBadgeProps) {
  const variantClass = {
    default: 'bg-slate-100 text-slate-600',
    blue: 'bg-blue-50 text-blue-700',
    violet: 'bg-violet-50 text-violet-700',
    green: 'bg-emerald-50 text-emerald-700',
  }[variant];

  return (
    <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${variantClass}`}>
      {children}
    </span>
  );
}
