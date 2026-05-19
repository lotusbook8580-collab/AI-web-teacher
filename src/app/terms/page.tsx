import type { Metadata } from 'next';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

export const metadata: Metadata = {
  title: '利用規約',
  description: 'AI相談マッチングの利用規約です。サービスをご利用になる前に必ずお読みください。',
};

const SECTIONS = [
  {
    title: '第1条（適用）',
    body: '本規約は、AI相談マッチング（以下「当サービス」）が提供するサービスの利用条件を定めるものです。ユーザーは本規約に同意した上でサービスを利用するものとします。',
  },
  {
    title: '第2条（利用登録）',
    body: '本サービスの利用を希望する方は、当社の定める方法により利用登録を申請するものとします。当社は、利用登録の申請者が以下のいずれかに該当する場合、利用登録を拒否することがあります。\n\n・虚偽の事項を届け出た場合\n・未成年者の場合（保護者の同意がない場合）\n・本規約に違反したことがある者からの申請の場合\n・その他当社が不適切と判断した場合',
  },
  {
    title: '第3条（禁止事項）',
    body: 'ユーザーは、本サービスの利用にあたり、以下の行為を行ってはなりません。\n\n・法令または公序良俗に違反する行為\n・犯罪行為に関連する行為\n・当社または第三者の知的財産権、肖像権、プライバシー等を侵害する行為\n・当社または第三者を誹謗中傷する行為\n・本サービスの運営を妨害するおそれのある行為\n・相談相手への嫌がらせや不適切なコンタクト\n・無断キャンセルや予約の悪用\n・その他当社が不適切と判断した行為',
  },
  {
    title: '第4条（サービスの提供の停止等）',
    body: '当社は、以下のいずれかの事由があると判断した場合、ユーザーへの事前通知なく、本サービスの全部または一部の提供を停止または中断することができます。\n\n・本サービスにかかるコンピュータシステムの保守点検または更新を行う場合\n・地震、落雷、火災、停電または天災などの不可抗力により本サービスの提供が困難となった場合\n・その他当社が本サービスの提供が困難と判断した場合',
  },
  {
    title: '第5条（相談の品質）',
    body: '当社は、相談相手の資質・能力について審査を行いますが、相談の成果を保証するものではありません。相談の内容はあくまで参考情報であり、最終的な判断はユーザー自身が行うものとします。',
  },
  {
    title: '第6条（料金・決済）',
    body: '相談料金は各相談相手のプロフィールに記載の通りとします。決済は相談完了後に行われます。キャンセルポリシーは各相談相手のページをご確認ください。当社所定の手数料が別途発生する場合があります。',
  },
  {
    title: '第7条（免責事項）',
    body: '当社は、本サービスに関してユーザーに生じたあらゆる損害について、当社の故意または重大な過失による場合を除き、責任を負いません。また、ユーザーと相談相手との間のトラブルについて、当社は原則として責任を負いません。',
  },
  {
    title: '第8条（規約の変更）',
    body: '当社は、必要と判断した場合には、ユーザーへの通知なく、本規約を変更することができます。変更後の規約は本サービス上に掲示した時点から効力を生じるものとします。',
  },
  {
    title: '第9条（準拠法・裁判管轄）',
    body: '本規約の解釈にあたっては、日本法を準拠法とします。本サービスに関して紛争が生じた場合には、東京地方裁判所を第一審の専属的合意管轄裁判所とします。',
  },
];

export default function TermsPage() {
  return (
    <div className="min-h-screen">
      <Header />
      <main className="max-w-2xl mx-auto px-4 py-10">
        <nav className="text-sm text-slate-400 mb-8">
          <Link href="/" className="hover:text-blue-600 transition-colors">トップ</Link>
          <span className="mx-2">›</span>
          <span className="text-slate-600">利用規約</span>
        </nav>

        <h1 className="text-2xl font-bold text-slate-800 mb-2">利用規約</h1>
        <p className="text-slate-500 text-sm mb-8">最終更新日：2026年1月1日</p>

        <p className="text-slate-600 text-sm leading-relaxed mb-8">
          この利用規約（以下「本規約」）は、AI相談マッチング（以下「当社」）が提供するサービスの利用条件を定めるものです。ユーザーの皆さまには、本規約に従って当サービスをご利用いただきます。
        </p>

        <div className="space-y-8">
          {SECTIONS.map((section) => (
            <section key={section.title}>
              <h2 className="font-bold text-slate-800 mb-3">{section.title}</h2>
              <div className="text-slate-600 text-sm leading-relaxed whitespace-pre-line">{section.body}</div>
            </section>
          ))}
        </div>

        <div className="mt-12 pt-8 border-t border-slate-100 flex gap-4">
          <Link href="/privacy" className="text-blue-600 hover:underline text-sm font-medium">プライバシーポリシー</Link>
          <Link href="/contact" className="text-blue-600 hover:underline text-sm font-medium">お問い合わせ</Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
