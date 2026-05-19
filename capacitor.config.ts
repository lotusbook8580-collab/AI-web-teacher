import type { CapacitorConfig } from '@capacitor/cli';

// 本番URL（Vercel等にデプロイ後に設定）
const PRODUCTION_URL = process.env.CAPACITOR_SERVER_URL ?? 'https://ai-matching.example.com';
const isDev = process.env.NODE_ENV !== 'production';

const config: CapacitorConfig = {
  // App Store登録時のBundle ID（Apple Developer登録名と一致させる）
  appId: 'com.aimatching.app',

  // App Store / ホーム画面に表示されるアプリ名
  appName: 'AI相談マッチング',

  // Next.jsのビルド出力先（静的エクスポート用）
  webDir: 'out',

  server: {
    /**
     * 【重要】サーバーURLモード
     * Next.jsはAPIルート・認証などサーバー機能を使うため、
     * 静的エクスポートではなくデプロイ済みURLを WebView で読み込む方式を採用。
     * Vercel/Renderなどにデプロイ後、PRODUCTION_URLを実際のURLに変更すること。
     */
    url: isDev ? 'http://localhost:3000' : PRODUCTION_URL,
    androidScheme: 'https',
    iosScheme: 'https',
    cleartext: isDev, // HTTP許可（開発時のみ）
  },

  ios: {
    contentInset: 'always',
    backgroundColor: '#f8fafc',
    allowsLinkPreview: false,
    scrollEnabled: true,
    // スキーム（App Storeでの識別子）
    scheme: 'aimatching',
    // WKWebViewの設定
    preferredContentMode: 'mobile',
  },

  plugins: {
    StatusBar: {
      style: 'dark',
      backgroundColor: '#1e293b',
      overlaysWebView: false,
    },
    SplashScreen: {
      launchShowDuration: 2000,
      launchAutoHide: true,
      backgroundColor: '#1e293b',
      iosSpinnerStyle: 'small',
      showSpinner: false,
      splashFullScreen: true,
      splashImmersive: true,
    },
    Keyboard: {
      resize: 'body',
      style: 'dark',
      resizeOnFullScreen: true,
    },
    App: {
      // ディープリンク設定
    },
  },
};

export default config;
