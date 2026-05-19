import { ImageResponse } from 'next/og';

export const runtime = 'edge';
export const alt = 'AI相談マッチング — あなたのAI悩みを解決する相談相手を探そう';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          background: 'linear-gradient(135deg, #eff6ff 0%, #ffffff 50%, #f5f3ff 100%)',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: 'sans-serif',
          padding: '80px',
        }}
      >
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '40px' }}>
          <div style={{
            width: '56px', height: '56px',
            background: '#2563eb',
            borderRadius: '14px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'white', fontSize: '22px', fontWeight: 'bold',
          }}>
            AI
          </div>
          <span style={{ fontSize: '28px', fontWeight: 'bold', color: '#1e293b' }}>
            AI相談マッチング
          </span>
        </div>

        {/* Main headline */}
        <h1 style={{
          fontSize: '56px',
          fontWeight: 'bold',
          color: '#1e293b',
          textAlign: 'center',
          lineHeight: 1.25,
          margin: '0 0 24px',
        }}>
          AI活用の悩み、<br />
          <span style={{ color: '#2563eb' }}>ぴったりの相談相手</span>と<br />
          解決しよう
        </h1>

        {/* Sub */}
        <p style={{ fontSize: '22px', color: '#64748b', textAlign: 'center', margin: '0 0 48px' }}>
          初心者〜中級者対応 · 48名以上の専門家が登録 · 無料で予約
        </p>

        {/* Badges */}
        <div style={{ display: 'flex', gap: '16px' }}>
          {['🌱 初心者向け', '🚀 中級者向け', '🤖 AI相性診断'].map((label) => (
            <div key={label} style={{
              background: 'white',
              border: '2px solid #e2e8f0',
              borderRadius: '100px',
              padding: '10px 24px',
              fontSize: '18px',
              color: '#475569',
              fontWeight: '600',
            }}>
              {label}
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size }
  );
}
