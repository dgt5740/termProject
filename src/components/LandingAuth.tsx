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
  const initialPos = {
    x: typeof window !== 'undefined' ? window.innerWidth * 0.5 : 500,
    y: typeof window !== 'undefined' ? window.innerHeight * 0.5 : 400,
  };
  const targetPx = useRef({ ...initialPos });
  const currentPx = useRef({ ...initialPos });
  const isHovering = useRef(false);

  // 마우스 좌표 추적 및 미세 시차/커서 글로우 루프
  useEffect(() => {
    let rafId: number;
    const animate = () => {
      const vx = targetPx.current.x - currentPx.current.x;
      const vy = targetPx.current.y - currentPx.current.y;

      currentPx.current.x += vx * 0.15;
      currentPx.current.y += vy * 0.15;

      if (containerRef.current) {
        const w = containerRef.current.clientWidth || window.innerWidth;
        const h = containerRef.current.clientHeight || window.innerHeight;
        const normX = currentPx.current.x / w;
        const normY = currentPx.current.y / h;

        const speed = Math.min(Math.hypot(vx, vy) * 0.0045, 0.24);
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
      className="sv-auth-root"
    >
      <div className="sv-auth-grid-bg" aria-hidden="true" />
      <div className="sv-auth-cursor-glow" aria-hidden="true" />

      <div className="sv-auth-shell">
        {/* 좌측 브랜드 패널 */}
        <aside className="sv-auth-brand">
          <div className="sv-auth-kicker">
            <span className="sv-eyebrow-dot" />
            Subscription Ledger
          </div>
          <h1 className="sv-auth-logo">SubViews</h1>
          <p className="sv-auth-headline">
            매달 나가는 고정비, 한눈에 가볍게 정리해요
          </p>

          <div className="sv-auth-features">
            <div className="sv-auth-feature-item">
              <span className="sv-auth-feature-icon" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 5v14M5 12h14" />
                </svg>
              </span>
              <span>주요 구독 서비스 원클릭 간편 등록</span>
            </div>
            <div className="sv-auth-feature-item">
              <span className="sv-auth-feature-icon" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 3v18h18" />
                  <path d="M18 17V9M13 17V5M8 17v-3" />
                </svg>
              </span>
              <span>카테고리별 월 고정지출 비중 시각화</span>
            </div>
            <div className="sv-auth-feature-item">
              <span className="sv-auth-feature-icon" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
              </span>
              <span>매월 결제 일정 및 구독 상태 한눈에 관리</span>
            </div>
          </div>
        </aside>

        {/* 우측 인증 카드 */}
        <section className="sv-auth-card">
          <h2 className="sv-auth-card-title">
            {isSignUp ? '회원가입' : '로그인'}
          </h2>
          <p className="sv-auth-card-desc">
            {isSignUp
              ? '새 계정을 만들고 고정지출 관리를 시작하세요'
              : '계정으로 로그인해 내 지출 현황을 확인하세요'}
          </p>

          <form onSubmit={handleSubmit} className="sv-auth-form">
            <div>
              <label className="sv-auth-label">이메일</label>
              <input
                type="email"
                placeholder="example@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="sv-auth-input"
              />
            </div>

            <div>
              <label className="sv-auth-label">비밀번호</label>
              <input
                type="password"
                placeholder="6자 이상 입력"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="sv-auth-input"
              />
            </div>

            {errorMsg && (
              <div className="sv-auth-error" role="alert">
                {errorMsg}
              </div>
            )}

            <button type="submit" className="sv-auth-submit">
              {isSignUp ? '가입하기' : '로그인'}
            </button>
          </form>

          <div className="sv-auth-footer">
            <button
              type="button"
              onClick={() => {
                setIsSignUp(!isSignUp);
                setErrorMsg('');
              }}
              className="sv-auth-switch"
            >
              {isSignUp ? '이미 계정이 있나요? 로그인' : '계정이 없나요? 회원가입'}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}