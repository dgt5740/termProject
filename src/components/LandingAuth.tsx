import { useState } from 'react';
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
    <div style={{ display: 'flex', minHeight: '100vh', fontFamily: 'sans-serif', backgroundColor: '#f8fafc' }}>
      {/* 좌측 서비스 소개 영역 */}
      <aside style={{
        flex: 1,
        backgroundColor: '#1e293b',
        color: 'white',
        padding: '60px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}>
        <div style={{ fontSize: '20px', fontWeight: 'bold', letterSpacing: '-0.5px' }}>
          SubViews · 한눈에 보는 구독 지출 관리 서비스
        </div>

        <div style={{ maxWidth: '440px' }}>
          <h1 style={{ fontSize: '36px', lineHeight: 1.35, marginBottom: '20px', fontWeight: 700 }}>
            매달 빠져나가는 고정비,<br />한눈에 가볍게 정리해요
          </h1>
          <p style={{ fontSize: '16px', color: '#cbd5e1', lineHeight: 1.6, marginBottom: '32px' }}>
            OTT, 음악, 멤버십, AI 구독료부터 통신비까지.<br />
            흩어진 고정지출을 한곳에 모으고 불필요한 지출을 줄여보세요.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '14px', color: '#e2e8f0' }}>
            <div>✓ 대표 구독 서비스 검색 후 원클릭 간편 등록</div>
            <div>✓ 카테고리별 월 지출 비중 시각화 대시보드</div>
            <div>✓ 해지·변경 내역 관리 및 결제일 한눈에 확인</div>
          </div>
        </div>

        <div style={{ fontSize: '13px', color: '#94a3b8' }}>
          개인 맞춤형 고정지출·구독 관리 웹 서비스
        </div>
      </aside>

      {/* 우측 로그인/회원가입 영역 */}
      <section style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px',
      }}>
        <div style={{
          width: '100%',
          maxWidth: '380px',
          backgroundColor: 'white',
          padding: '40px',
          borderRadius: '16px',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.06)',
        }}>
          <h2 style={{ fontSize: '24px', marginBottom: '8px', color: '#0f172a' }}>
            {isSignUp ? '회원가입' : '로그인'}
          </h2>
          <p style={{ fontSize: '14px', color: '#64748b', marginBottom: '24px' }}>
            {isSignUp ? '새 계정을 만들고 고정지출 관리를 시작하세요' : '계정으로 로그인해 내 지출 현황을 확인하세요'}
          </p>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <input
              type="email"
              placeholder="이메일 입력"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={{ padding: '12px', fontSize: '14px', border: '1px solid #cbd5e1', borderRadius: '8px' }}
            />
            <input
              type="password"
              placeholder="비밀번호 (6자 이상)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={{ padding: '12px', fontSize: '14px', border: '1px solid #cbd5e1', borderRadius: '8px' }}
            />
            {errorMsg && <p style={{ color: '#ef4444', fontSize: '13px', margin: 0 }}>{errorMsg}</p>}
            <button
              type="submit"
              style={{
                padding: '12px',
                backgroundColor: '#2563eb',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: 'bold',
                fontSize: '15px',
                marginTop: '4px',
              }}
            >
              {isSignUp ? '가입하기' : '로그인'}
            </button>
          </form>

          <div style={{ marginTop: '20px', textAlign: 'center' }}>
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
                textDecoration: 'underline',
              }}
            >
              {isSignUp ? '이미 계정이 있나요? 로그인' : '계정이 없나요? 회원가입'}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}