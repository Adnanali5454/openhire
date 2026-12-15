import { ImageResponse } from 'next/og';

export const runtime = 'edge';
export const alt = 'OpenHire — AI-Powered Recruitment Platform';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OGImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #0a0e14 0%, #0d1a24 50%, #0a0e14 100%)',
          fontFamily: 'sans-serif',
        }}
      >
        {/* Accent glow */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: '50%',
            transform: 'translateX(-50%)',
            width: 600,
            height: 300,
            borderRadius: '50%',
            background: 'radial-gradient(ellipse, rgba(0,229,255,0.15), transparent 70%)',
            filter: 'blur(60px)',
          }}
        />

        {/* Logo text */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            marginBottom: 24,
          }}
        >
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 16,
              background: 'linear-gradient(135deg, #00E5FF, #00b8cc)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 36,
              fontWeight: 800,
              color: '#001f24',
            }}
          >
            R
          </div>
          <span
            style={{
              fontSize: 56,
              fontWeight: 800,
              color: '#ffffff',
              letterSpacing: '-1px',
            }}
          >
            OpenHire
          </span>
        </div>

        {/* Tagline */}
        <div
          style={{
            fontSize: 28,
            color: '#00E5FF',
            fontWeight: 600,
            marginBottom: 16,
          }}
        >
          AI-Powered Recruitment Platform
        </div>

        {/* Description */}
        <div
          style={{
            fontSize: 20,
            color: 'rgba(255,255,255,0.5)',
            maxWidth: 700,
            textAlign: 'center',
            lineHeight: 1.5,
          }}
        >
          Smart job matching. AI resume optimization. Career counseling.
        </div>

        {/* Bottom bar */}
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: 4,
            background: 'linear-gradient(90deg, transparent, #00E5FF, transparent)',
          }}
        />
      </div>
    ),
    { ...size }
  );
}
