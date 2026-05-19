import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'AI相性診断 — 相談相手を探す',
  description: '3つの質問に答えるだけで、あなたにぴったりのAI相談相手が分かります。無料で試せるAI相性診断。',
};

export default function DiagnoseLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
