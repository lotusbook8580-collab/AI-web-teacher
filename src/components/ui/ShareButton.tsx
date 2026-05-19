'use client';

import { useToast } from '@/components/ui/Toast';

interface Props {
  name: string;
}

export function ShareButton({ name }: Props) {
  const { show, ToastComponent } = useToast();

  const handleShare = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: `${name}さんのAI相談プロフィール`, url });
      } else {
        await navigator.clipboard.writeText(url);
        show('URLをコピーしました', 'success');
      }
    } catch {
      await navigator.clipboard.writeText(url);
      show('URLをコピーしました', 'success');
    }
  };

  return (
    <>
      {ToastComponent}
      <button
        onClick={handleShare}
        className="flex-shrink-0 w-9 h-9 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 flex items-center justify-center text-slate-400 hover:text-slate-600 transition-colors"
        aria-label="プロフィールをシェア"
        title="URLをコピー"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="18" cy="5" r="3" />
          <circle cx="6" cy="12" r="3" />
          <circle cx="18" cy="19" r="3" />
          <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
          <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
        </svg>
      </button>
    </>
  );
}
