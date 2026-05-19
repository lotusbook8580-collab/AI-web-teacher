import type { Metadata } from 'next';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

export const metadata: Metadata = {
  title: 'プライバシーポリシー',
  description: 'AI相談マッチングのプライバシーポリシー。個人情報の取り扱いについて説明します。',
};

const SECTIONS = [
  {
    title: '1. 収集する情報',
    items: [
      '氏名・メールアドレス（アカウント登録時）',
      '決済情報（クレジットカード番号は決済代行会社が管理し、当社は保持しません）',
      '相談内容・予約履歴',
      'デバイス情報・IPアドレス・アクセスログ',
      'アプリの利用状況（クラッシュレポートを含む）',
    ],
  },
  {
    title: '2. 情報の利用目的',
    items: [
      'サービスの提供・予約管理・相談相手とのマッチング',
      '本人確認・不正利用の防止',
      'サービス改善・新機能の開発',
      'お問い合わせへの対応',
      '利用規約違反の調査・対応',
    ],
  },
  {
    title: '3. 第三者への提供',
    items: [
      '法令に基づく場合を除き、ユーザーの同意なく第三者に個人情報を提供しません',
      '相談予約が成立した場合、必要な範囲で相談相手に情報を共有します',
      '決済処理のため、決済代行会社に必要な情報を提供します',
    ],
  },
  {
    title: '4. Cookieおよびトラッキング技術',
    items: [
      'サービスの品質向上のためCookieを使用します',
      'ブラウザ設定からCookieを無効にできますが、一部機能が使用できなくなる場合があります',
      '広告目的でのサードパーティトラッキングは行いません',
    ],
  },
  {
    title: '5. データの保存・セキュリティ',
    items: [
      'データはSSL/TLSにより暗号化して送受信されます',
      'パスワードはハッシュ化して保存します',
      'サービス終了または退会から3年後にデータを削除します',
      '法令上の保存義務がある情報については例外となります',
    ],
  },
  {
    title: '6. ユーザーの権利',
    items: [
      '自身の個人情報の開示・訂正・削除を請求できます',
      '退会はアカウント設定から行えます',
      'お問い合わせフォームからデータ削除を依頼できます',
    ],
  },
  {
    title: '7. 未成年者のプライバシー',
    items: [
      '本サービスは13歳以上を対象としています',
      '13歳未満の方の個人情報を意図的に収集しません',
      '13歳未満の方の情報が収集されたと判明した場合は速やかに削除します',
    ],
  },
  {
    title: '8. 本ポリシーの変更',
    items: [
      '本ポリシーを変更する場合、アプリ内またはメールにてお知らせします',
      '重大な変更の場合は、再度の同意を求めることがあります',
    ],
  },
];

export default function PrivacyPage() {
  return (
    <div className="min-h-screen">
      <Header />
      <main className="max-w-2xl mx-auto px-4 py-12">
        <nav className="text-sm text-slate-400 mb-8">
          <Link href="/" className="hover:text-blue-600 transition-colors">トップ</Link>
          <span className="mx-2">›</span>
          <span className="text-slate-600">プライバシーポリシー</span>
        </nav>

        <h1 className="text-2xl font-bold text-slate-800 mb-2">プライバシーポリシー</h1>
        <p className="text-slate-500 text-sm mb-8">最終更新日: 2026年4月28日</p>

        <div className="bg-blue-50 border border-blue-100 rounded-2xl px-5 py-4 mb-8 text-sm text-blue-800">
          <p>
            AI相談マッチング（以下「当サービス」）は、ユーザーの個人情報を適切に保護することを重要な責務と考えています。
            本プライバシーポリシーは、当サービスにおける個人情報の取り扱いについて説明するものです。
          </p>
        </div>

        <div className="space-y-8">
          {SECTIONS.map((section) => (
            <section key={section.title}>
              <h2 className="font-bold text-slate-800 text-base mb-3 pb-2 border-b border-slate-100">
                {section.title}
              </h2>
              <ul className="space-y-2">
                {section.items.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm text-slate-600">
                    <span className="text-blue-400 mt-1 flex-shrink-0">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <div className="mt-10 bg-slate-50 rounded-2xl border border-slate-100 p-6">
          <h2 className="font-bold text-slate-800 text-sm mb-3">お問い合わせ窓口</h2>
          <p className="text-sm text-slate-600 mb-1">個人情報の取り扱いに関するご質問・ご要望はこちら:</p>
          <div className="text-sm text-slate-700 space-y-1">
            <p>サービス名: AI相談マッチング</p>
            <p>メール: privacy@ai-matching.example.com</p>
          </div>
          <div className="mt-4">
            <Link href="/contact" className="text-blue-600 hover:underline text-sm">
              お問い合わせフォームへ →
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
