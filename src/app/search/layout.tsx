import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'サイト内検索',
  description: '相談相手・コラム・ヘルプ記事をまとめて検索できます。',
};

export default function SearchLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
