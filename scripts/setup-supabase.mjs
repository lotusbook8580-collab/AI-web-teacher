/**
 * Supabase セットアップ自動化スクリプト
 * 使い方: node scripts/setup-supabase.mjs <ACCESS_TOKEN>
 *
 * ACCESS_TOKENの取得: https://supabase.com/dashboard/account/tokens
 */

import { execSync } from 'child_process';
import { readFileSync, writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const ENV_PATH = join(ROOT, '.env.local');
const SCHEMA_PATH = join(ROOT, 'supabase', 'schema.sql');

const token = process.argv[2];
if (!token) {
  console.error('\n❌ アクセストークンが必要です\n');
  console.log('📌 手順:');
  console.log('  1. https://supabase.com/dashboard/account/tokens を開く');
  console.log('  2. 「Generate new token」→ 名前を入力 → コピー');
  console.log('  3. node scripts/setup-supabase.mjs <コピーしたトークン>\n');
  process.exit(1);
}

async function run() {
  console.log('\n🚀 Supabase セットアップ開始...\n');

  // 1. ログイン
  console.log('1️⃣  ログイン中...');
  execSync(`npx supabase login --token ${token}`, { stdio: 'inherit' });

  // 2. プロジェクト作成
  console.log('\n2️⃣  プロジェクトを作成中...');
  const orgResult = execSync('npx supabase orgs list --output json', { encoding: 'utf8' });
  const orgs = JSON.parse(orgResult);
  const orgId = orgs[0]?.id;

  if (!orgId) {
    console.error('❌ 組織が見つかりません。https://supabase.com でアカウントを作成してください。');
    process.exit(1);
  }

  // DBパスワード生成
  const dbPassword = `AiMatch${Date.now()}!`;

  const createResult = execSync(
    `npx supabase projects create ai-matching-app --org-id ${orgId} --db-password "${dbPassword}" --region ap-northeast-1 --output json`,
    { encoding: 'utf8', timeout: 60000 }
  );
  const project = JSON.parse(createResult);
  const projectRef = project.id;

  console.log(`✅ プロジェクト作成完了: ${project.name} (${projectRef})`);
  console.log('⏳ DBが起動するまで30秒待機中...');
  await new Promise(r => setTimeout(r, 30000));

  // 3. API キーを取得
  console.log('\n3️⃣  APIキー取得中...');
  const keysResult = execSync(
    `npx supabase projects api-keys --project-ref ${projectRef} --output json`,
    { encoding: 'utf8' }
  );
  const keys = JSON.parse(keysResult);
  const anonKey = keys.find(k => k.name === 'anon')?.api_key;
  const serviceKey = keys.find(k => k.name === 'service_role')?.api_key;
  const supabaseUrl = `https://${projectRef}.supabase.co`;

  // 4. スキーマを適用
  console.log('\n4️⃣  データベーススキーマを適用中...');
  const schema = readFileSync(SCHEMA_PATH, 'utf8');

  // SQL実行
  execSync(
    `npx supabase db execute --project-ref ${projectRef} --sql "${schema.replace(/"/g, '\\"').replace(/\n/g, ' ')}"`,
    { stdio: 'inherit', timeout: 60000 }
  );

  // 5. .env.local を更新
  console.log('\n5️⃣  .env.local を更新中...');
  const envContent = `# =============================================
# Supabase（自動設定済み）
# =============================================
NEXT_PUBLIC_SUPABASE_URL=${supabaseUrl}
NEXT_PUBLIC_SUPABASE_ANON_KEY=${anonKey}
SUPABASE_SERVICE_ROLE_KEY=${serviceKey}

# サイトURL
NEXT_PUBLIC_SITE_URL=https://ai-matching-app-six.vercel.app

# =============================================
# 管理者認証
# =============================================
ADMIN_PASSWORD=admin2026secure
ADMIN_SECRET_KEY=ai-matching-secret-key-2026
SESSION_SECRET=${crypto.randomUUID()}
`;
  writeFileSync(ENV_PATH, envContent);
  console.log('✅ .env.local 更新完了');

  // 6. Vercel 環境変数を更新
  console.log('\n6️⃣  Vercel の環境変数を更新中...');
  const setEnv = (key, val) => {
    try {
      execSync(`echo "${val}" | npx vercel env rm ${key} production -y 2>/dev/null`, { stdio: 'ignore' });
    } catch {}
    execSync(`echo "${val}" | npx vercel env add ${key} production`, { stdio: 'ignore' });
  };

  setEnv('NEXT_PUBLIC_SUPABASE_URL', supabaseUrl);
  setEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', anonKey);
  setEnv('SUPABASE_SERVICE_ROLE_KEY', serviceKey);
  console.log('✅ Vercel 環境変数更新完了');

  // 7. 再デプロイ
  console.log('\n7️⃣  本番に再デプロイ中...');
  execSync('npx vercel --prod --yes', { stdio: 'inherit', cwd: ROOT });

  console.log(`
🎉 セットアップ完了！

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🌐 サイトURL:   https://ai-matching-app-six.vercel.app
📊 Supabase:   ${supabaseUrl}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

次のステップ:
1. Supabase Dashboard > Authentication > URL Configuration
   に https://ai-matching-app-six.vercel.app を追加

2. Supabase Dashboard > Authentication > Providers
   でメール認証の設定を確認
`);
}

run().catch(err => {
  console.error('\n❌ エラーが発生しました:', err.message);
  process.exit(1);
});
