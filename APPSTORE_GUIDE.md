# Apple App Store 提出ガイド

## 現在の状況

| 項目 | 状態 | 備考 |
|---|---|---|
| セキュリティヘッダー | ✅ 完了 | next.config.js設定済み |
| アプリアイコン | ✅ 完了 | public/icons/に全サイズ生成済み |
| スプラッシュスクリーン | ✅ 完了 | 全iPhoneサイズ生成済み |
| PWAマニフェスト | ✅ 完了 | manifest.ts設定済み |
| Capacitor設定 | ✅ 完了 | capacitor.config.ts設定済み |
| プライバシーポリシー | ✅ 完了 | /privacyページ |
| CI/CD設定 | ✅ 完了 | codemagic.yaml設定済み |
| Apple Developer登録 | ❌ 要対応 | 年間$99（約15,000円） |
| Webアプリデプロイ | ❌ 要対応 | Vercelに無料デプロイ可能 |
| iOSプロジェクト生成 | ❌ 要対応 | Mac or Codemagicで実行 |
| App Store Connect登録 | ❌ 要対応 | Apple Developer登録後 |

---

## Step 1: Apple Developer登録（必須・有料）

1. https://developer.apple.com/programs/enroll/ にアクセス
2. Apple IDでログイン
3. 「Enroll」→ 個人 or 組織を選択
4. 年間 **$99（約15,000円）** を支払い
5. 登録完了（通常1〜2日）

---

## Step 2: Webアプリをデプロイ（Vercel推奨・無料）

```bash
# 1. GitHubリポジトリ作成してプッシュ
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/ai-matching.git
git push -u origin main

# 2. vercel.com でGitHubアカウントでログイン
# 3. 「New Project」→ GitHubリポジトリを選択
# 4. 環境変数を設定:
#    ADMIN_PASSWORD = (強固なパスワード)
#    ADMIN_SECRET_KEY = (ランダムな文字列)
# 5. Deployをクリック → URLが発行される（例: https://ai-matching-xxx.vercel.app）
```

---

## Step 3: Capacitor設定にデプロイURLを設定

`capacitor.config.ts` を編集：
```typescript
const PRODUCTION_URL = 'https://ai-matching-xxx.vercel.app'; // ← 実際のURL
```

---

## Step 4: App Store Connect でアプリ登録

1. https://appstoreconnect.apple.com にログイン
2. 「マイApp」→「+」→「新規App」
3. 以下を入力：
   - プラットフォーム: iOS
   - 名前: AI相談マッチング
   - プライマリ言語: 日本語
   - バンドルID: com.aimatching.app
   - SKU: ai-matching-001
4. プライバシーポリシーURL: https://YOUR_URL/privacy

---

## Step 5: iOSプロジェクト生成（Codemagicを使う場合）

### Codemagicを使う方法（Mac不要！）

1. https://codemagic.io でサインアップ（GitHub連携）
2. 「Add application」→ GitHubリポジトリを選択
3. ワークフロー選択: 「Capacitor」
4. 環境変数を設定（codemagic.yaml参照）：
   - `APP_STORE_CONNECT_PRIVATE_KEY`（App Store Connect APIキー）
   - `APP_STORE_CONNECT_KEY_IDENTIFIER`
   - `APP_STORE_CONNECT_ISSUER_ID`
   - `CM_CERTIFICATE`（iOS配布証明書）
   - `CM_PROVISIONING_PROFILE`（プロビジョニングプロファイル）
5. 「Start build」→ 自動でビルド・App Store提出

### Macがある場合

```bash
# ターミナルで実行
npx cap add ios
npx cap sync ios

# Xcodeで開く
npx cap open ios

# Xcode内:
# 1. チームIDを設定（Apple Developer）
# 2. Bundle IDが com.aimatching.app であることを確認
# 3. Product → Archive
# 4. Organizer → Distribute App → App Store Connect
```

---

## Step 6: App Store審査に必要な準備

### スクリーンショット（最低限必要）
- iPhone 6.7インチ（1290×2796px）: 3〜10枚
- iPhone 6.5インチ（1284×2778px）: 3〜10枚
- iPad Pro（2048×2732px）: 任意

### アプリ説明文（日本語）
```
AI活用の悩みを、プロの相談相手とすぐ解決！

初心者から中級者まで、あなたのレベルに合った相談相手が見つかるサービスです。

【こんな方に】
・ChatGPTを使い始めたけど何をすれば良いかわからない
・AIをもっと業務に活かしたい
・プロンプトの書き方を改善したい

【特徴】
✓ 30分からの短時間相談
✓ 価格は¥1,000〜とリーズナブル
✓ AIの専門家が丁寧にサポート
✓ オンライン完結でどこからでも相談可能
```

### 審査注意点
- ✅ プライバシーポリシーURL必須（設定済み）
- ✅ 決済がある場合はApp内課金APIを使用すること（現状は外部決済のため要確認）
- ✅ コンテンツが日本語のみの場合、対象地域を日本に設定
- ✅ 年齢制限: 4+ または 12+（相談サービスのため）

---

## よくある審査リジェクト理由と対策

| リジェクト理由 | 対策 |
|---|---|
| プライバシーポリシー未設定 | ✅ 設定済み（/privacy） |
| App内課金なしの外部決済 | Stripeなどは審査で問題になる可能性あり |
| ログインが必須 | ゲストモードまたはデモアカウントを用意 |
| クラッシュ | 十分なテスト実施 |
| コンテンツガイドライン違反 | 相談内容の健全性を確保 |

---

## 費用まとめ

| 項目 | 費用 |
|---|---|
| Apple Developer Program | $99/年（約15,000円） |
| Vercelデプロイ | 無料（Hobbyプラン） |
| Codemagic CI/CD | 無料枠: 500分/月（App Store提出に十分） |
| **合計** | **約15,000円/年** |
