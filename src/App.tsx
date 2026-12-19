import { useState, useEffect } from 'react';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { auth } from './firebase';
import { LandingAuth } from './components/LandingAuth';
import { Dashboard } from './components/Dashboard';
import { ExpenseEditor } from './components/ExpenseEditor';
import { NoticeBoard } from './components/NoticeBoard';
import { PaymentCalendar } from './components/PaymentCalendar';
import { ExpenseStorage } from './services/expenseStorage';
import type { ExpenseItem } from './types';

type MenuTab = 'home' | 'edit' | 'notice' | 'calendar';

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<MenuTab>('home');
  const [expenses, setExpenses] = useState<ExpenseItem[]>([]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const list = await ExpenseStorage.fetchAllByUser(currentUser.uid);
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
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        로딩 중...
      </div>
    );
  }

  if (!user) {
    return <LandingAuth />;
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#f8fafc' }}>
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
          <div style={{ padding: '0 12px 20px', borderBottom: '1px solid #f1f5f9' }}>
            <div style={{ fontSize: '26px', fontWeight: 'bold', color: '#0f172a', letterSpacing: '-0.3px' }}>
              SubViews
            </div>
            <div style={{ fontSize: '14px', color: '#64748b', marginTop: '4px', lineHeight: 1.4 }}>
              한눈에 보이는 구독 지출들
            </div>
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
              대시보드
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
              지출 내역 추가/수정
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

            <button
              onClick={() => setActiveTab('calendar')}
              style={{
                textAlign: 'left',
                padding: '12px 14px',
                borderRadius: '8px',
                border: 'none',
                cursor: 'pointer',
                fontWeight: activeTab === 'calendar' ? 700 : 500,
                backgroundColor: activeTab === 'calendar' ? '#eff6ff' : 'transparent',
                color: activeTab === 'calendar' ? '#2563eb' : '#475569',
                fontSize: '15px',
              }}
            >
              결제 캘린더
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
          <Dashboard
            expenses={expenses}
            onNavigateToEdit={() => setActiveTab('edit')}
          />
        )}

        {activeTab === 'edit' && (
          <ExpenseEditor
            userId={user.uid}
            expenses={expenses}
            onExpensesChange={setExpenses}
          />
        )}

        {activeTab === 'notice' && (
          <NoticeBoard userEmail={user.email || ''} />
        )}

        {activeTab === 'calendar' && (
          <PaymentCalendar expenses={expenses} />
        )}
      </main>
    </div>
  );
}

export default App;