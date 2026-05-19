import { cookies } from 'next/headers';

const ADMIN_COOKIE = 'admin_session';
const SESSION_DURATION = 60 * 60 * 24; // 24時間

/** 管理者セッショントークンを生成 */
export function createSessionToken(): string {
  const secret = process.env.ADMIN_SECRET_KEY ?? 'dev-secret-key';
  const timestamp = Date.now().toString();
  // 簡易トークン（本番ではJWTまたは暗号化セッションを推奨）
  return Buffer.from(`${secret}:${timestamp}`).toString('base64');
}

/** セッションが有効か検証 */
export function validateSessionToken(token: string): boolean {
  try {
    const decoded = Buffer.from(token, 'base64').toString('utf8');
    const [secret, timestamp] = decoded.split(':');
    if (secret !== (process.env.ADMIN_SECRET_KEY ?? 'dev-secret-key')) return false;
    const age = (Date.now() - parseInt(timestamp)) / 1000;
    return age < SESSION_DURATION;
  } catch {
    return false;
  }
}

/** パスワード検証 */
export function validateAdminPassword(password: string): boolean {
  const adminPassword = process.env.ADMIN_PASSWORD ?? 'admin2026secure';
  return password === adminPassword;
}

/** サーバーコンポーネントでセッション確認 */
export async function getAdminSession(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE)?.value;
  if (!token) return false;
  return validateSessionToken(token);
}

export { ADMIN_COOKIE, SESSION_DURATION };
