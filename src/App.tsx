import { useState, useEffect } from 'react';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { auth } from './firebase';
import { LandingAuth } from './components/LandingAuth';
import { ExpenseEditor } from './components/ExpenseEditor';
import { fetchUserExpenses } from './services/expenseService';
import type { ExpenseItem } from './types';

type MenuTab = 'home' | 'edit' | 'notice';

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<MenuTab>('edit');
  const [expenses, setExpenses] = useState<ExpenseItem[]>([]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const list = await fetchUserExpenses(currentUser.uid);
        setExpenses(list);
      } else {
        setExpenses([]);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', fontFamily: 'sans-serif' }}>
        로딩 중...
      </div>
    );
  }

  if (!user) {
    return <LandingAuth />;
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', fontFamily: 'sans-serif', backgroundColor: '#f8fafc' }}>
      {/* 왼쪽 고정 사이드바 */}
      <aside style={{
        width: '240px',
        backgroundColor: '#ffffff',
        borderRight: '1px solid #e2e8f0',
        padding: '24px 16px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}>
        <div>
          <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#0f172a', padding: '0 12px 24px', borderBottom: '1px solid #f1f5f9' }}>
            SubTrack
          </div>

          <nav style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '20px' }}>
            <button
              onClick={() => setActiveTab('home')}
              style={{
                textAlign: 'left',
                padding: '12px 14px',
                borderRadius: '8px',
                border: 'none',
                cursor: 'pointer',
                fontWeight: activeTab === 'home' ? 700 : 500,
                backgroundColor: activeTab === 'home' ? '#eff6ff' : 'transparent',
                color: activeTab === 'home' ? '#2563eb' : '#475569',
                fontSize: '15px',
              }}
            >
              홈 (대시보드)
            </button>

            <button
              onClick={() => setActiveTab('edit')}
              style={{
                textAlign: 'left',
                padding: '12px 14px',
                borderRadius: '8px',
                border: 'none',
                cursor: 'pointer',
                fontWeight: activeTab === 'edit' ? 700 : 500,
                backgroundColor: activeTab === 'edit' ? '#eff6ff' : 'transparent',
                color: activeTab === 'edit' ? '#2563eb' : '#475569',
                fontSize: '15px',
              }}
            >
              월 지출 수정
            </button>

            <button
              onClick={() => setActiveTab('notice')}
              style={{
                textAlign: 'left',
                padding: '12px 14px',
                borderRadius: '8px',
                border: 'none',
                cursor: 'pointer',
                fontWeight: activeTab === 'notice' ? 700 : 500,
                backgroundColor: activeTab === 'notice' ? '#eff6ff' : 'transparent',
                color: activeTab === 'notice' ? '#2563eb' : '#475569',
                fontSize: '15px',
              }}
            >
              공지사항
            </button>
          </nav>
        </div>

        {/* 하단 계정 정보 및 로그아웃 */}
        <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '16px', paddingLeft: '8px', paddingRight: '8px' }}>
          <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '10px', wordBreak: 'break-all' }}>
            {user.email}
          </div>
          <button
            onClick={() => signOut(auth)}
            style={{
              width: '100%',
              padding: '8px',
              backgroundColor: '#f1f5f9',
              color: '#475569',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '13px',
              fontWeight: 600,
            }}
          >
            로그아웃
          </button>
        </div>
      </aside>

      {/* 오른쪽 메인 화면 영역 */}
      <main style={{ flex: 1, padding: '40px' }}>
        {activeTab === 'home' && (
          <div>
            <h2 style={{ marginTop: 0, color: '#0f172a' }}>홈 (월 고정지출 대시보드)</h2>
            <p style={{ color: '#64748b' }}>등록된 지출 내역 요약과 그래프가 표시될 영역입니다.</p>
          </div>
        )}

        {activeTab === 'edit' && (
          <ExpenseEditor
            userId={user.uid}
            expenses={expenses}
            onExpensesChange={setExpenses}
          />
        )}

        {activeTab === 'notice' && (
          <div>
            <h2 style={{ marginTop: 0, color: '#0f172a' }}>공지사항</h2>
            <p style={{ color: '#64748b' }}>서비스 안내 및 업데이트 공지사항 영역입니다.</p>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;