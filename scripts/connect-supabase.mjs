/**
 * Supabase接続スクリプト（URLとキーを直接入力する方式）
 * 使い方:
 *   node scripts/connect-supabase.mjs <SUPABASE_URL> <ANON_KEY>
 *
 * 取得場所: Supabase Dashboard > Project Settings > API
 */

import { execSync } from 'child_process';
import { writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');

const url = process.argv[2];
const anonKey = process.argv[3];

if (!url || !anonKey) {
  console.log(`
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
❌ 引数が不足しています

使い方:
  node scripts/connect-supabase.mjs <URL> <ANON_KEY>

取得手順（2分でできます）:
  1. https://supabase.com/dashboard を開く
  2. 「New project」→プロジェクト名「ai-matching」→Tokyoリージョン→パスワード設定→Create
  3. 作成後、左メニュー「Project Settings」→「API」を開く
  4. 「Project URL」と「anon public」をコピー
  5. 以下のコマンドを実行:
     node scripts/connect-supabase.mjs https://xxxx.supabase.co eyJhbGc...
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
`);
  process.exit(1);
}

async function main() {
  console.log('\n🔗 Supabase に接続中...\n');

  // 1. .env.local 更新
  const envContent = `# =============================================
# Supabase（設定済み）
# =============================================
NEXT_PUBLIC_SUPABASE_URL=${url}
NEXT_PUBLIC_SUPABASE_ANON_KEY=${anonKey}

# サイトURL
NEXT_PUBLIC_SITE_URL=https://ai-matching-app-six.vercel.app

# =============================================
# 管理者認証
# =============================================
ADMIN_PASSWORD=admin2026secure
ADMIN_SECRET_KEY=ai-matching-secret-key-2026
SESSION_SECRET=${Math.random().toString(36).slice(2)}${Math.random().toString(36).slice(2)}
`;
  writeFileSync(join(ROOT, '.env.local'), envContent);
  console.log('✅ .env.local を更新しました');

  // 2. Vercel 環境変数を更新
  console.log('📡 Vercel 環境変数を更新中...');

  const setVercelEnv = (key, val) => {
    try { execSync(`npx vercel env rm ${key} production --yes 2>/dev/null`, { stdio: 'ignore', cwd: ROOT }); } catch {}
    const result = execSync(`echo "${val}" | npx vercel env add ${key} production`, { encoding: 'utf8', cwd: ROOT });
    console.log(`  ✓ ${key}`);
  };

  setVercelEnv('NEXT_PUBLIC_SUPABASE_URL', url);
  setVercelEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', anonKey);

  // 3. SQLスキーマの実行方法を表示
  const { readFileSync } = await import('fs');
  const schema = readFileSync(join(ROOT, 'supabase', 'schema.sql'), 'utf8');

  // schemaをファイルに保存（コピペ用）
  writeFileSync(join(ROOT, 'supabase', 'schema_to_run.sql'), schema);

  // 4. 再デプロイ
  console.log('\n🚀 Vercel に本番デプロイ中...');
  execSync('npx vercel --prod --yes', { stdio: 'inherit', cwd: ROOT });

  console.log(`
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎉 接続完了！あと1ステップだけあります:

📌 SQLスキーマを実行（1回だけ）:
  1. ${url.replace('https://', 'https://app.supabase.com/project/').split('.')[0].replace('https://app.supabase.com/project/', 'https://supabase.com/dashboard/project/')}
     を開く（Supabase Dashboardのあなたのプロジェクト）
  2. 左メニュー「SQL Editor」をクリック
  3. 「New query」→ 下のファイルの中身を貼り付けて「Run」
     📄 ファイル: supabase/schema_to_run.sql

  4. Authentication > URL Configuration に追加:
     https://ai-matching-app-six.vercel.app

完了後、登録できるようになります！
🌐 https://ai-matching-app-six.vercel.app
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
`);
}

main().catch(err => {
  console.error('❌ エラー:', err.message);
  process.exit(1);
});
