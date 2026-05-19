import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'AI相談マッチング | あなたのAI悩みを解決する相談相手を探そう',
    template: '%s | AI相談マッチング',
  },
  description: 'AI活用に困っている人が、自分の悩みに合う相談相手を見つけて予約できるサービスです。初心者から中級者まで対応。',
  metadataBase: new URL('https://ai-matching.example.com'),

  // Apple App Store / PWA
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    title: 'AI相談マッチング',
    statusBarStyle: 'black-translucent',
  },

  openGraph: {
    siteName: 'AI相談マッチング',
    locale: 'ja_JP',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
  },

  // App Store審査に必要
  other: {
    'apple-mobile-web-app-capable': 'yes',
    'apple-mobile-web-app-status-bar-style': 'black-translucent',
    'mobile-web-app-capable': 'yes',
    'format-detection': 'telephone=no',
  },
};

// iOS/Android向けビューポート設定
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover', // iPhone ノッチ対応
  themeColor: '#1e293b',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <head>
        {/* Apple Touch Icons（App Storeアップロード時に必要） */}
        <link rel="apple-touch-icon" sizes="180x180" href="/icons/apple-touch-icon.png" />
        <link rel="apple-touch-icon" sizes="152x152" href="/icons/apple-touch-icon-152.png" />
        <link rel="apple-touch-icon" sizes="120x120" href="/icons/apple-touch-icon-120.png" />
        {/* iOS スプラッシュスクリーン */}
        <link rel="apple-touch-startup-image" href="/icons/splash-2048x2732.png"
          media="(device-width: 1024px) and (device-height: 1366px) and (-webkit-device-pixel-ratio: 2)" />
        <link rel="apple-touch-startup-image" href="/icons/splash-1290x2796.png"
          media="(device-width: 430px) and (device-height: 932px) and (-webkit-device-pixel-ratio: 3)" />
        <link rel="apple-touch-startup-image" href="/icons/splash-1179x2556.png"
          media="(device-width: 393px) and (device-height: 852px) and (-webkit-device-pixel-ratio: 3)" />
      </head>
      <body className="min-h-screen bg-slate-50 antialiased safe-area-inset">
        {children}
      </body>
    </html>
  );
}
