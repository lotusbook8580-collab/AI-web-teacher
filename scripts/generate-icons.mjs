/**
 * App Store / PWA 用アイコンを全サイズ生成するスクリプト
 * 使い方: node scripts/generate-icons.mjs
 */
import sharp from 'sharp';
import { writeFileSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const ICONS_DIR = join(ROOT, 'public', 'icons');

mkdirSync(ICONS_DIR, { recursive: true });

// ベースSVG（AI相談マッチング ロゴ）
const createSvg = (size) => `
<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <!-- 背景 -->
  <rect width="${size}" height="${size}" rx="${size * 0.22}" fill="#1e293b"/>

  <!-- グラデーション定義 -->
  <defs>
    <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#3b82f6;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#8b5cf6;stop-opacity:1" />
    </linearGradient>
  </defs>

  <!-- メインサークル -->
  <circle cx="${size * 0.5}" cy="${size * 0.42}" r="${size * 0.22}" fill="url(#grad)"/>

  <!-- AIテキスト -->
  <text
    x="${size * 0.5}"
    y="${size * 0.5}"
    text-anchor="middle"
    dominant-baseline="middle"
    font-family="Arial, sans-serif"
    font-weight="bold"
    font-size="${size * 0.18}"
    fill="white"
  >AI</text>

  <!-- チャットバブル（吹き出し） -->
  <rect x="${size * 0.18}" y="${size * 0.62}" width="${size * 0.64}" height="${size * 0.16}" rx="${size * 0.04}" fill="#3b82f6" opacity="0.8"/>
  <polygon points="${size * 0.35},${size * 0.78} ${size * 0.42},${size * 0.72} ${size * 0.28},${size * 0.72}" fill="#3b82f6" opacity="0.8"/>

  <!-- ドット -->
  <circle cx="${size * 0.36}" cy="${size * 0.70}" r="${size * 0.025}" fill="white"/>
  <circle cx="${size * 0.50}" cy="${size * 0.70}" r="${size * 0.025}" fill="white"/>
  <circle cx="${size * 0.64}" cy="${size * 0.70}" r="${size * 0.025}" fill="white"/>
</svg>
`;

// 生成するサイズ一覧（App Store + PWA + Capacitor iOS必須サイズ）
const SIZES = [
  // PWA
  { size: 72,   name: 'icon-72.png' },
  { size: 96,   name: 'icon-96.png' },
  { size: 128,  name: 'icon-128.png' },
  { size: 144,  name: 'icon-144.png' },
  { size: 152,  name: 'icon-152.png' },
  { size: 180,  name: 'icon-180.png' },
  { size: 192,  name: 'icon-192.png' },
  { size: 512,  name: 'icon-512.png' },
  // Apple Touch Icon
  { size: 120,  name: 'apple-touch-icon-120.png' },
  { size: 152,  name: 'apple-touch-icon-152.png' },
  { size: 167,  name: 'apple-touch-icon-167.png' },
  { size: 180,  name: 'apple-touch-icon.png' },
  // iOS App Store必須サイズ
  { size: 20,   name: 'ios-20.png' },
  { size: 29,   name: 'ios-29.png' },
  { size: 40,   name: 'ios-40.png' },
  { size: 58,   name: 'ios-58.png' },
  { size: 60,   name: 'ios-60.png' },
  { size: 76,   name: 'ios-76.png' },
  { size: 80,   name: 'ios-80.png' },
  { size: 87,   name: 'ios-87.png' },
  { size: 120,  name: 'ios-120.png' },
  { size: 152,  name: 'ios-152.png' },
  { size: 167,  name: 'ios-167.png' },
  { size: 180,  name: 'ios-180.png' },
  { size: 1024, name: 'ios-1024.png' }, // App Store提出用（最重要）
];

async function generate() {
  console.log('🎨 アイコン生成開始...\n');

  for (const { size, name } of SIZES) {
    const svg = Buffer.from(createSvg(size));
    const outputPath = join(ICONS_DIR, name);

    await sharp(svg)
      .png({ quality: 100, compressionLevel: 9 })
      .resize(size, size)
      .toFile(outputPath);

    console.log(`✅ ${name} (${size}x${size}px)`);
  }

  // スプラッシュスクリーン生成（iPhone各サイズ）
  const splashSizes = [
    { w: 1290, h: 2796, name: 'splash-1290x2796.png' }, // iPhone 15 Pro Max
    { w: 1179, h: 2556, name: 'splash-1179x2556.png' }, // iPhone 15
    { w: 1170, h: 2532, name: 'splash-1170x2532.png' }, // iPhone 14
    { w: 1125, h: 2436, name: 'splash-1125x2436.png' }, // iPhone X/XS
    { w: 750,  h: 1334, name: 'splash-750x1334.png' },  // iPhone 8
    { w: 2048, h: 2732, name: 'splash-2048x2732.png' }, // iPad Pro 12.9
  ];

  console.log('\n📱 スプラッシュスクリーン生成中...\n');

  for (const { w, h, name } of splashSizes) {
    const splashSvg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
      <rect width="${w}" height="${h}" fill="#1e293b"/>
      <defs>
        <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#3b82f6"/>
          <stop offset="100%" style="stop-color:#8b5cf6"/>
        </linearGradient>
      </defs>
      <circle cx="${w / 2}" cy="${h / 2 - 60}" r="${Math.min(w, h) * 0.12}" fill="url(#g)"/>
      <text x="${w / 2}" y="${h / 2 - 50}" text-anchor="middle" dominant-baseline="middle"
        font-family="Arial" font-weight="bold" font-size="${Math.min(w, h) * 0.07}" fill="white">AI</text>
      <text x="${w / 2}" y="${h / 2 + 60}" text-anchor="middle"
        font-family="Arial" font-weight="bold" font-size="${Math.min(w, h) * 0.04}" fill="#94a3b8">AI相談マッチング</text>
    </svg>`;

    await sharp(Buffer.from(splashSvg))
      .png()
      .resize(w, h)
      .toFile(join(ICONS_DIR, name));

    console.log(`✅ ${name} (${w}x${h}px)`);
  }

  console.log('\n🎉 完了！すべてのアイコンが public/icons/ に生成されました');
}

generate().catch(console.error);
