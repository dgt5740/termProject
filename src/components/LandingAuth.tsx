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
  const targetPx = useRef({ x: typeof window !== 'undefined' ? window.innerWidth * 0.5 : 500, y: typeof window !== 'undefined' ? window.innerHeight * 0.5 : 400 });
  const currentPx = useRef({ x: targetPx.current.x, y: targetPx.current.y });
  const isHovering = useRef(false);

  // 마우스 좌표 추적 및 물방울 관성 이동 루프
  useEffect(() => {
    let rafId: number;
    const animate = () => {
      const vx = targetPx.current.x - currentPx.current.x;
      const vy = targetPx.current.y - currentPx.current.y;

      currentPx.current.x += vx * 0.14;
      currentPx.current.y += vy * 0.14;

      if (containerRef.current) {
        const w = containerRef.current.clientWidth || window.innerWidth;
        const h = containerRef.current.clientHeight || window.innerHeight;
        const normX = currentPx.current.x / w;
        const normY = currentPx.current.y / h;

        // 이동 속도에 따라 물방울이 미세하게 늘어나는 탄성 비율 계산
        const speed = Math.min(Math.hypot(vx, vy) * 0.004, 0.22);
        const angle = Math.atan2(vy, vx) * (180 / Math.PI);

        containerRef.current.style.setProperty('--cx', `${currentPx.current.x.toFixed(1)}px`);
        containerRef.current.style.setProperty('--cy', `${currentPx.current.y.toFixed(1)}px`);
        containerRef.current.style.setProperty('--dx', `${((normX - 0.5) * 2).toFixed(3)}`);
        containerRef.current.style.setProperty('--dy', `${((normY - 0.5) * 2).toFixed(3)}`);
        containerRef.current.style.setProperty('--stretch-x', `${(1 + speed).toFixed(3)}`);
        containerRef.current.style.setProperty('--stretch-y', `${(1 - speed * 0.45).toFixed(3)}`);
        containerRef.current.style.setProperty('--angle', `${angle.toFixed(1)}deg`);
        containerRef.current.style.setProperty('--drop-opacity', isHovering.current ? '1' : '0');
      }
      rafId = requestAnimationFrame(animate);
    };
    rafId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    isHovering.current = true;
    targetPx.current = {
      x: e.clientX,
      y: e.clientY,
    };
  };

  const handleMouseLeave = () => {
    isHovering.current = false;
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

        /* Vite 기본 #root 가운데 박스 여백 제거 및 전체 화면 확장 */
        html, body, #root {
          margin: 0;
          padding: 0;
          width: 100%;
          max-width: none;
          min-height: 100vh;
        }

        .liquid-auth-root {
          --cx: 50vw;
          --cy: 50vh;
          --dx: 0;
          --dy: 0;
          --stretch-x: 1;
          --stretch-y: 1;
          --angle: 0deg;
          --drop-opacity: 0;

          position: relative;
          min-height: 100vh;
          width: 100%;
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 40px;
          box-sizing: border-box;
          font-family: "Pretendard Variable", Pretendard, -apple-system, BlinkMacSystemFont, system-ui, sans-serif;
          background:
            radial-gradient(circle at 12% 18%, rgba(186, 230, 253, 0.9) 0%, transparent 46%),
            radial-gradient(circle at 88% 15%, rgba(221, 214, 254, 0.8) 0%, transparent 44%),
            radial-gradient(circle at 80% 88%, rgba(167, 243, 208, 0.78) 0%, transparent 48%),
            radial-gradient(circle at 18% 85%, rgba(191, 219, 254, 0.85) 0%, transparent 50%),
            linear-gradient(135deg, #f6faff 0%, #ebf4ff 50%, #f2f7ff 100%);
        }

        @keyframes dropletMorph {
          0%, 100% {
            border-radius: 54% 46% 48% 52% / 48% 54% 46% 52%;
          }
          33% {
            border-radius: 46% 54% 53% 47% / 53% 46% 54% 47%;
          }
          66% {
            border-radius: 51% 49% 45% 55% / 46% 52% 48% 54%;
          }
        }

        /* 마우스 커서가 들고 다니는 입체 리퀴드 글래스 물방울 */
        .cursor-liquid-droplet {
          position: fixed;
          top: 0;
          left: 0;
          width: 136px;
          height: 136px;
          pointer-events: none;
          z-index: 20;
          opacity: var(--drop-opacity);
          transform:
            translate3d(calc(var(--cx) - 68px), calc(var(--cy) - 68px), 0)
            rotate(var(--angle))
            scale(var(--stretch-x), var(--stretch-y));
          transition: opacity 0.25s ease;
          animation: dropletMorph 6s ease-in-out infinite;
          background: radial-gradient(
            circle at 32% 28%,
            rgba(255, 255, 255, 0.68) 0%,
            rgba(255, 255, 255, 0.14) 36%,
            rgba(186, 230, 253, 0.22) 72%,
            rgba(255, 255, 255, 0.45) 100%
          );
          backdrop-filter: blur(6px) saturate(210%) brightness(1.04);
          -webkit-backdrop-filter: blur(6px) saturate(210%) brightness(1.04);
          border: 1.5px solid rgba(255, 255, 255, 0.92);
          box-shadow:
            inset 8px 10px 18px rgba(255, 255, 255, 0.95),
            inset -8px -10px 20px rgba(56, 189, 248, 0.22),
            0 14px 32px rgba(15, 23, 42, 0.1);
          will-change: transform;
        }

        /* 물방울 상단 왼쪽 유리 반사광 점 */
        .cursor-liquid-droplet::after {
          content: '';
          position: absolute;
          top: 20px;
          left: 24px;
          width: 30px;
          height: 16px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.92);
          transform: rotate(-32deg);
          filter: blur(0.5px);
        }

        /* 배경 장식용 고정 물방울 */
        .bg-droplet {
          position: absolute;
          pointer-events: none;
          background: linear-gradient(
            135deg,
            rgba(255, 255, 255, 0.72) 0%,
            rgba(255, 255, 255, 0.16) 45%,
            rgba(186, 230, 253, 0.25) 100%
          );
          backdrop-filter: blur(16px) saturate(180%);
          -webkit-backdrop-filter: blur(16px) saturate(180%);
          border: 1.5px solid rgba(255, 255, 255, 0.85);
          box-shadow:
            inset 6px 8px 18px rgba(255, 255, 255, 0.95),
            inset -6px -8px 18px rgba(148, 163, 184, 0.16),
            0 20px 45px rgba(15, 23, 42, 0.05);
          z-index: 1;
          will-change: transform;
        }

        .bg-droplet-1 {
          width: 280px;
          height: 260px;
          top: 6%;
          left: 5%;
          border-radius: 58% 42% 48% 52% / 46% 54% 46% 54%;
          transform: translate3d(calc(var(--dx) * -22px), calc(var(--dy) * -18px), 0);
        }

        .bg-droplet-2 {
          width: 340px;
          height: 310px;
          bottom: 4%;
          right: 5%;
          border-radius: 44% 56% 52% 48% / 55% 42% 58% 45%;
          transform: translate3d(calc(var(--dx) * 26px), calc(var(--dy) * 22px), 0);
        }

        /* 메인 컨텐츠 컨테이너 */
        .liquid-shell {
          position: relative;
          z-index: 5;
          width: 100%;
          max-width: 1020px;
          display: grid;
          grid-template-columns: 1.1fr 0.9fr;
          gap: 44px;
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
          padding: 48px 44px;
          border-radius: 32px;
          background: rgba(255, 255, 255, 0.44);
          backdrop-filter: blur(22px) saturate(160%);
          -webkit-backdrop-filter: blur(22px) saturate(160%);
          border: 1.5px solid rgba(255, 255, 255, 0.82);
          box-shadow:
            inset 0 1px 1px rgba(255, 255, 255, 0.92),
            0 20px 50px rgba(15, 23, 42, 0.05);
        }

        /* 우측 로그인 리퀴드 글래스 카드 */
        .liquid-login-card {
          position: relative;
          padding: 44px 40px;
          border-radius: 32px;
          background: linear-gradient(
            145deg,
            rgba(255, 255, 255, 0.74) 0%,
            rgba(255, 255, 255, 0.5) 100%
          );
          backdrop-filter: blur(28px) saturate(190%);
          -webkit-backdrop-filter: blur(28px) saturate(190%);
          border: 1.5px solid rgba(255, 255, 255, 0.92);
          box-shadow:
            inset 0 2px 4px rgba(255, 255, 255, 0.95),
            inset 0 -2px 6px rgba(148, 163, 184, 0.12),
            0 28px 60px rgba(15, 23, 42, 0.08);
          transform: perspective(1000px)
            rotateY(calc(var(--dx) * 3deg))
            rotateX(calc(var(--dy) * -3deg));
        }

        .liquid-input {
          width: 100%;
          box-sizing: border-box;
          padding: 14px 18px;
          font-size: 15px;
          font-family: inherit;
          color: #0f172a;
          background: rgba(255, 255, 255, 0.68);
          border: 1.5px solid rgba(255, 255, 255, 0.92);
          border-radius: 999px;
          outline: none;
          box-shadow: inset 0 2px 5px rgba(15, 23, 42, 0.04);
          transition: all 0.2s ease;
        }

        .liquid-input::placeholder {
          color: #94a3b8;
        }

        .liquid-input:focus {
          background: rgba(255, 255, 255, 0.94);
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

      {/* 마우스 커서가 들고 다니는 입체 물방울 */}
      <div className="cursor-liquid-droplet" />

      {/* 배경 장식 물방울 */}
      <div className="bg-droplet bg-droplet-1" />
      <div className="bg-droplet bg-droplet-2" />

      <div className="liquid-shell">
        {/* 좌측 브랜드 유리 패널 (요청하신 3가지 문구만 유지) */}
        <aside className="liquid-brand-panel">
          <div style={{ fontSize: '42px', fontWeight: 800, color: '#0f172a', letterSpacing: '-1px', lineHeight: 1.15 }}>
            SubViews
          </div>
          <div style={{ fontSize: '18px', fontWeight: 600, color: '#2563eb', marginTop: '10px', letterSpacing: '-0.3px' }}>
            한눈에 보이는 구독 지출
          </div>
          <p style={{ fontSize: '17px', fontWeight: 500, color: '#475569', margin: '28px 0 0', lineHeight: 1.6, wordBreak: 'keep-all' }}>
            매달 빠져나가는 고정 지출, 한눈에 가볍게 정리해요
          </p>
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