import { useState, useRef, useEffect } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from 'firebase/auth';
import { auth } from '../firebase';

function getKoreanAuthErrorMessage(err: unknown): string {
  if (!(err instanceof Error)) {
    return '인증 중 알 수 없는 오류가 발생했습니다.';
  }

  const msg = err.message;
  if (msg.includes('auth/email-already-in-use')) {
    return '이미 가입된 이메일입니다. 아래 버튼을 눌러 로그인해 주세요.';
  }
  if (
    msg.includes('auth/invalid-credential') ||
    msg.includes('auth/wrong-password') ||
    msg.includes('auth/user-not-found')
  ) {
    return '이메일 또는 비밀번호가 올바르지 않습니다.';
  }
  if (msg.includes('auth/weak-password')) {
    return '비밀번호는 최소 6자 이상 입력해 주세요.';
  }
  if (msg.includes('auth/invalid-email')) {
    return '올바른 이메일 형식이 아닙니다.';
  }
  if (msg.includes('auth/too-many-requests')) {
    return '로그인 시도가 너무 많습니다. 잠시 후 다시 시도해 주세요.';
  }
  return '인증 처리 중 오류가 발생했습니다. 다시 시도해 주세요.';
}

export function LandingAuth() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const containerRef = useRef<HTMLDivElement>(null);
  const targetPos = useRef({ x: 0.5, y: 0.5 });
  const currentPos = useRef({ x: 0.5, y: 0.5 });

  // 마우스 좌표 부드러운 보간(Lerp) 애니메이션 루프
  useEffect(() => {
    let rafId: number;
    const animate = () => {
      currentPos.current.x += (targetPos.current.x - currentPos.current.x) * 0.08;
      currentPos.current.y += (targetPos.current.y - currentPos.current.y) * 0.08;

      if (containerRef.current) {
        const cx = currentPos.current.x;
        const cy = currentPos.current.y;
        containerRef.current.style.setProperty('--mx', `${(cx * 100).toFixed(2)}%`);
        containerRef.current.style.setProperty('--my', `${(cy * 100).toFixed(2)}%`);
        containerRef.current.style.setProperty('--dx', `${((cx - 0.5) * 2).toFixed(3)}`);
        containerRef.current.style.setProperty('--dy', `${((cy - 0.5) * 2).toFixed(3)}`);
      }
      rafId = requestAnimationFrame(animate);
    };
    rafId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    targetPos.current = {
      x: (e.clientX - rect.left) / rect.width,
      y: (e.clientY - rect.top) / rect.height,
    };
  };

  const handleMouseLeave = () => {
    targetPos.current = { x: 0.5, y: 0.5 };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      if (isSignUp) {
        await createUserWithEmailAndPassword(auth, email, password);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
      setEmail('');
      setPassword('');
    } catch (err: unknown) {
      setErrorMsg(getKoreanAuthErrorMessage(err));
    }
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="liquid-auth-root"
    >
      <style>{`
        @import url("https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css");

        .liquid-auth-root {
          --mx: 50%;
          --my: 50%;
          --dx: 0;
          --dy: 0;
          position: relative;
          min-height: 100vh;
          width: 100%;
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 32px;
          box-sizing: border-box;
          font-family: "Pretendard Variable", Pretendard, -apple-system, BlinkMacSystemFont, system-ui, sans-serif;
          background:
            radial-gradient(circle at 15% 20%, rgba(186, 230, 253, 0.85) 0%, transparent 48%),
            radial-gradient(circle at 85% 18%, rgba(221, 214, 254, 0.75) 0%, transparent 45%),
            radial-gradient(circle at 75% 85%, rgba(167, 243, 208, 0.7) 0%, transparent 50%),
            radial-gradient(circle at 22% 82%, rgba(224, 242, 254, 0.9) 0%, transparent 52%),
            linear-gradient(135deg, #f8fbff 0%, #eef6ff 50%, #f3f7ff 100%);
        }

        /* 마우스를 따라다니는 유리 굴절 빛 스포트라이트 */
        .liquid-cursor-glow {
          position: absolute;
          inset: 0;
          pointer-events: none;
          background: radial-gradient(
            520px circle at var(--mx) var(--my),
            rgba(255, 255, 255, 0.92),
            rgba(125, 211, 252, 0.28) 35%,
            rgba(196, 181, 253, 0.12) 60%,
            transparent 75%
          );
          mix-blend-mode: screen;
          z-index: 1;
        }

        /* 액체 유리 물방울 공통 스타일 */
        .liquid-droplet {
          position: absolute;
          pointer-events: none;
          background: linear-gradient(
            135deg,
            rgba(255, 255, 255, 0.72) 0%,
            rgba(255, 255, 255, 0.18) 45%,
            rgba(186, 230, 253, 0.25) 100%
          );
          backdrop-filter: blur(16px) saturate(180%);
          -webkit-backdrop-filter: blur(16px) saturate(180%);
          border: 1.5px solid rgba(255, 255, 255, 0.85);
          box-shadow:
            inset 6px 8px 18px rgba(255, 255, 255, 0.95),
            inset -6px -8px 18px rgba(148, 163, 184, 0.18),
            0 20px 45px rgba(15, 23, 42, 0.06);
          z-index: 2;
          will-change: transform;
        }

        .droplet-1 {
          width: 260px;
          height: 240px;
          top: 8%;
          left: 6%;
          border-radius: 58% 42% 48% 52% / 46% 54% 46% 54%;
          transform: translate3d(calc(var(--dx) * -28px), calc(var(--dy) * -24px), 0);
        }

        .droplet-2 {
          width: 320px;
          height: 300px;
          bottom: 5%;
          right: 6%;
          border-radius: 44% 56% 52% 48% / 55% 42% 58% 45%;
          transform: translate3d(calc(var(--dx) * 34px), calc(var(--dy) * 28px), 0);
        }

        .droplet-3 {
          width: 140px;
          height: 140px;
          top: 16%;
          right: 36%;
          border-radius: 52% 48% 42% 58% / 48% 55% 45% 52%;
          transform: translate3d(calc(var(--dx) * -45px), calc(var(--dy) * 36px), 0);
        }

        .droplet-4 {
          width: 110px;
          height: 105px;
          bottom: 18%;
          left: 38%;
          border-radius: 46% 54% 58% 42% / 52% 46% 54% 48%;
          transform: translate3d(calc(var(--dx) * 42px), calc(var(--dy) * -32px), 0);
        }

        /* 메인 컨텐츠 컨테이너 */
        .liquid-shell {
          position: relative;
          z-index: 3;
          width: 100%;
          max-width: 1060px;
          display: grid;
          grid-template-columns: 1.15fr 0.85fr;
          gap: 36px;
          align-items: center;
        }

        @media (max-width: 860px) {
          .liquid-shell {
            grid-template-columns: 1fr;
            max-width: 440px;
          }
        }

        /* 좌측 브랜드 유리 패널 */
        .liquid-brand-panel {
          padding: 44px;
          border-radius: 32px;
          background: rgba(255, 255, 255, 0.42);
          backdrop-filter: blur(22px) saturate(160%);
          -webkit-backdrop-filter: blur(22px) saturate(160%);
          border: 1.5px solid rgba(255, 255, 255, 0.78);
          box-shadow:
            inset 0 1px 1px rgba(255, 255, 255, 0.9),
            0 20px 50px rgba(15, 23, 42, 0.05);
          transform: translate3d(calc(var(--dx) * -6px), calc(var(--dy) * -6px), 0);
        }

        /* 우측 로그인 리퀴드 글래스 카드 */
        .liquid-login-card {
          position: relative;
          padding: 44px 40px;
          border-radius: 32px;
          background: linear-gradient(
            145deg,
            rgba(255, 255, 255, 0.72) 0%,
            rgba(255, 255, 255, 0.48) 100%
          );
          backdrop-filter: blur(28px) saturate(190%);
          -webkit-backdrop-filter: blur(28px) saturate(190%);
          border: 1.5px solid rgba(255, 255, 255, 0.92);
          box-shadow:
            inset 0 2px 4px rgba(255, 255, 255, 0.95),
            inset 0 -2px 6px rgba(148, 163, 184, 0.12),
            0 28px 60px rgba(15, 23, 42, 0.08);
          transform: perspective(1000px)
            rotateY(calc(var(--dx) * 3.5deg))
            rotateX(calc(var(--dy) * -3.5deg));
          transition: box-shadow 0.3s ease;
        }

        .liquid-login-card:hover {
          box-shadow:
            inset 0 2px 6px rgba(255, 255, 255, 1),
            0 32px 70px rgba(37, 99, 235, 0.12);
        }

        .liquid-input {
          width: 100%;
          box-sizing: border-box;
          padding: 14px 18px;
          font-size: 15px;
          font-family: inherit;
          color: #0f172a;
          background: rgba(255, 255, 255, 0.65);
          border: 1.5px solid rgba(255, 255, 255, 0.9);
          border-radius: 999px;
          outline: none;
          box-shadow: inset 0 2px 5px rgba(15, 23, 42, 0.04);
          transition: all 0.2s ease;
        }

        .liquid-input::placeholder {
          color: #94a3b8;
        }

        .liquid-input:focus {
          background: rgba(255, 255, 255, 0.92);
          border-color: #60a5fa;
          box-shadow:
            0 0 0 4px rgba(59, 130, 246, 0.14),
            inset 0 1px 2px rgba(15, 23, 42, 0.03);
        }

        .liquid-submit-btn {
          width: 100%;
          padding: 14px;
          margin-top: 6px;
          border: none;
          border-radius: 999px;
          font-family: inherit;
          font-size: 16px;
          font-weight: 700;
          color: #ffffff;
          cursor: pointer;
          background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
          box-shadow:
            inset 0 1.5px 1px rgba(255, 255, 255, 0.55),
            0 10px 24px rgba(37, 99, 235, 0.32);
          transition: transform 0.18s ease, box-shadow 0.18s ease, filter 0.18s ease;
        }

        .liquid-submit-btn:hover {
          transform: translateY(-1.5px);
          filter: brightness(1.05);
          box-shadow:
            inset 0 1.5px 1px rgba(255, 255, 255, 0.65),
            0 14px 28px rgba(37, 99, 235, 0.4);
        }

        .liquid-submit-btn:active {
          transform: translateY(0px);
        }
      `}</style>

      {/* 커서 추적 스포트라이트 */}
      <div className="liquid-cursor-glow" />

      {/* 시차 이동 액체 유리 물방울 */}
      <div className="liquid-droplet droplet-1" />
      <div className="liquid-droplet droplet-2" />
      <div className="liquid-droplet droplet-3" />
      <div className="liquid-droplet droplet-4" />

      <div className="liquid-shell">
        {/* 좌측 서비스 소개 유리 패널 */}
        <aside className="liquid-brand-panel">
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '6px 14px', borderRadius: '999px', background: 'rgba(255, 255, 255, 0.72)', border: '1px solid rgba(255, 255, 255, 0.95)', fontSize: '13px', fontWeight: 700, color: '#2563eb', marginBottom: '22px' }}>
            SubViews · 한눈에 보는 구독 지출 관리 서비스
          </div>

          <h1 style={{ fontSize: '36px', lineHeight: 1.32, margin: '0 0 16px', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.8px' }}>
            매달 빠져나가는 고정비,<br />
            한눈에 가볍게 정리해요
          </h1>

          <p style={{ fontSize: '15px', color: '#475569', lineHeight: 1.65, margin: '0 0 28px', fontWeight: 500 }}>
            OTT, 음악, 멤버십, AI 구독료부터 통신비까지.<br />
            흩어진 고정지출을 한곳에 모으고 불필요한 지출을 줄여보세요.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '14px', color: '#334155', fontWeight: 500 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ width: '22px', height: '22px', borderRadius: '50%', background: 'rgba(37, 99, 235, 0.12)', color: '#2563eb', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 800 }}>✓</span>
              대표 구독 서비스 검색 후 원클릭 간편 등록
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ width: '22px', height: '22px', borderRadius: '50%', background: 'rgba(37, 99, 235, 0.12)', color: '#2563eb', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 800 }}>✓</span>
              카테고리별 월 지출 비중 시각화 대시보드
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ width: '22px', height: '22px', borderRadius: '50%', background: 'rgba(37, 99, 235, 0.12)', color: '#2563eb', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 800 }}>✓</span>
              해지·변경 내역 관리 및 결제일 한눈에 확인
            </div>
          </div>
        </aside>

        {/* 우측 리퀴드 글래스 로그인 카드 */}
        <section className="liquid-login-card">
          <h2 style={{ fontSize: '26px', margin: '0 0 6px', color: '#0f172a', fontWeight: 800, letterSpacing: '-0.5px' }}>
            {isSignUp ? '회원가입' : '로그인'}
          </h2>
          <p style={{ fontSize: '14px', color: '#64748b', margin: '0 0 26px', fontWeight: 500 }}>
            {isSignUp
              ? '새 계정을 만들고 고정지출 관리를 시작하세요'
              : '계정으로 로그인해 내 지출 현황을 확인하세요'}
          </p>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '6px', paddingLeft: '6px' }}>
                이메일
              </label>
              <input
                type="email"
                placeholder="example@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="liquid-input"
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '6px', paddingLeft: '6px' }}>
                비밀번호
              </label>
              <input
                type="password"
                placeholder="6자 이상 입력"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="liquid-input"
              />
            </div>

            {errorMsg && (
              <div style={{ padding: '10px 14px', borderRadius: '14px', background: 'rgba(254, 226, 226, 0.78)', border: '1px solid rgba(252, 165, 165, 0.8)', color: '#dc2626', fontSize: '13px', fontWeight: 500 }}>
                {errorMsg}
              </div>
            )}

            <button type="submit" className="liquid-submit-btn">
              {isSignUp ? '가입하기' : '로그인'}
            </button>
          </form>

          <div style={{ marginTop: '22px', textAlign: 'center' }}>
            <button
              type="button"
              onClick={() => {
                setIsSignUp(!isSignUp);
                setErrorMsg('');
              }}
              style={{
                background: 'none',
                border: 'none',
                color: '#2563eb',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: 600,
                fontFamily: 'inherit',
              }}
            >
              {isSignUp ? '이미 계정이 있나요? 로그인' : '계정이 없나요? 회원가입'}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}