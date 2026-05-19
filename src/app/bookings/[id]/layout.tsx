import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '予約詳細',
  robots: { index: false, follow: false },
};

export default function BookingDetailLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
