import { PRESET_SERVICES } from '../presets';

interface ServiceIconProps {
  iconKey: string;
  name: string;
  size?: number;
}

export function ServiceIcon({ iconKey, name, size = 36 }: ServiceIconProps) {
  const preset = PRESET_SERVICES.find((p) => p.iconKey === iconKey);
  const bgColor = preset ? preset.color : '#475569';
  const key = `${iconKey} ${name}`.toLowerCase();
  const iconSize = Math.round(size * 0.56);

  const renderSvg = () => {
    // 1. 유튜브 / YouTube
    if (key.includes('youtube') || key.includes('유튜브')) {
      return (
        <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="white">
          <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z" />
        </svg>
      );
    }

    // 2. 넷플릭스 / Netflix
    if (key.includes('netflix') || key.includes('넷플릭스')) {
      return (
        <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="white">
          <path d="M5.4 2h3.4l6.4 13.7V2h3.4v20h-3.3L8.8 8.2V22H5.4V2z" />
        </svg>
      );
    }

    // 3. 스포티파이 / Spotify
    if (key.includes('spotify') || key.includes('스포티파이')) {
      return (
        <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.3" strokeLinecap="round">
          <path d="M4.5 9.2c4.8-1.4 10.6-1.1 15 1.4" />
          <path d="M5.8 13.3c3.9-1.1 8.6-.8 12.2 1.2" />
          <path d="M7 17.2c3-.8 6.6-.6 9.4.9" />
        </svg>
      );
    }

    // 4. 디즈니+ / Disney+
    if (key.includes('disney') || key.includes('디즈니')) {
      return (
        <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round">
          <path d="M3 11c4-5 14-6 18 0" />
          <path d="M12 7v11M8 13h8" />
        </svg>
      );
    }

    // 5. 티빙 / TVING
    if (key.includes('tving') || key.includes('티빙')) {
      return (
        <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="white">
          <path d="M4 5h16v3.5h-6V19h-4V8.5H4V5z" />
        </svg>
      );
    }

    // 6. 웨이브 / Wavve
    if (key.includes('wavve') || key.includes('웨이브')) {
      return (
        <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 8l3.5 8L10 9l3.5 7L17 9l4 7" />
        </svg>
      );
    }

    // 7. 멜론 / Melon & 음악
    if (key.includes('melon') || key.includes('멜론') || key.includes('music') || key.includes('뮤직')) {
      return (
        <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 18V6l11-2v12" />
          <circle cx="6.5" cy="18" r="2.5" fill="white" />
          <circle cx="17.5" cy="16" r="2.5" fill="white" />
        </svg>
      );
    }

    // 8. 밀리의 서재 / 도서
    if (key.includes('millie') || key.includes('밀리') || key.includes('도서') || key.includes('리디')) {
      return (
        <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
        </svg>
      );
    }

    // 9. ChatGPT / Claude / Gemini / AI
    if (
      key.includes('gpt') ||
      key.includes('openai') ||
      key.includes('claude') ||
      key.includes('gemini') ||
      key.includes('ai')
    ) {
      return (
        <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2l2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4L12 2z" fill="white" />
        </svg>
      );
    }

    // 10. 쿠팡 로켓와우 / Coupang
    if (key.includes('coupang') || key.includes('쿠팡')) {
      return (
        <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
          <path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />
        </svg>
      );
    }

    // 11. 네이버 플러스 / Naver
    if (key.includes('naver') || key.includes('네이버')) {
      return (
        <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="white">
          <path d="M15.4 12.6L8.3 2H3v20h5.6V11.4L15.7 22H21V2h-5.6v10.6z" />
        </svg>
      );
    }

    // 12. 통신사 (SKT, KT, LGU+, 알뜰폰)
    if (
      key.includes('skt') ||
      key.includes('kt') ||
      key.includes('lg') ||
      key.includes('통신') ||
      key.includes('요금제')
    ) {
      return (
        <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round">
          <path d="M5 12.55a11 11 0 0 1 14.08 0" />
          <path d="M8.53 16.11a6 6 0 0 1 6.95 0" />
          <circle cx="12" cy="20" r="1.2" fill="white" />
        </svg>
      );
    }

    // 13. iCloud / 클라우드 / Notion
    if (key.includes('icloud') || key.includes('cloud') || key.includes('클라우드')) {
      return (
        <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="white">
          <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9z" />
        </svg>
      );
    }

    // 14. 기본 / 직접 추가 항목 (지갑/구독 카드 아이콘)
    return (
      <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="5" width="20" height="14" rx="3" />
        <line x1="2" y1="10" x2="22" y2="10" />
      </svg>
    );
  };

  return (
    <div
      style={{
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: `${Math.round(size * 0.28)}px`,
        backgroundColor: bgColor,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        boxShadow: '0 2px 6px rgba(0, 0, 0, 0.08)',
      }}
      aria-label={name}
    >
      {renderSvg()}
    </div>
  );
}