import { useState } from 'react';
import { ServiceIcon } from './ServiceIcon';
import { resolveSubscriptionStatus } from '../domain/subscriptionStatus';
import { resolveExpenseOrder, type SortOptionKey } from '../domain/expenseSorter';
import { CsvExpenseExporter, SummaryTextExporter } from '../domain/expenseExporter';
import type { ExpenseCategory, ExpenseItem } from '../types';

interface DashboardProps {
  expenses: ExpenseItem[];
  onNavigateToEdit: () => void;
}

const CATEGORY_COLORS: Record<ExpenseCategory, string> = {
  'OTT/음악/도서': '#3b82f6',
  '통신비': '#10b981',
  '멤버십': '#f59e0b',
  'AI/생산성': '#8b5cf6',
  '기타': '#64748b',
};

const ALL_CATEGORIES: ExpenseCategory[] = [
  'OTT/음악/도서',
  '통신비',
  '멤버십',
  'AI/생산성',
  '기타',
];

export function Dashboard({ expenses, onNavigateToEdit }: DashboardProps) {
  const [sortKey, setSortKey] = useState<SortOptionKey>('billingDay');
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  // State 패턴: 상태 객체별 비용 계산 규칙 위임
  const activeExpenses = expenses.filter((item) => resolveSubscriptionStatus(item.isActive).isActive);
  const totalMonthly = expenses.reduce(
    (sum, item) => sum + resolveSubscriptionStatus(item.isActive).calculateMonthlyCost(item.amount),
    0
  );
  const totalYearly = totalMonthly * 12;

  // Template Method 패턴: 요약 텍스트 복사 & CSV 다운로드
  const handleCopySummary = async () => {
    const exporter = new SummaryTextExporter();
    const summaryText = exporter.export(expenses);
    await navigator.clipboard.writeText(summaryText);
    setExportNotice('월간 지출 요약이 클립보드에 복사되었습니다.');
    setTimeout(() => setExportNotice(null), 2500);
  };

  const handleDownloadCsv = () => {
    const exporter = new CsvExpenseExporter();
    const csvContent = '\uFEFF' + exporter.export(expenses);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `SubViews_고정지출_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    setExportNotice('CSV 파일이 다운로드되었습니다.');
    setTimeout(() => setExportNotice(null), 2500);
  };

  if (expenses.length === 0) {
    return (
      <div style={{ maxWidth: '820px' }}>
        <h2 style={{ margin: '0 0 6px', color: '#0f172a' }}>대시보드</h2>
        <div
          style={{
            backgroundColor: 'white',
            borderRadius: '16px',
            border: '1px solid #e2e8f0',
            padding: '64px 24px',
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: '40px', marginBottom: '12px' }}>📊</div>
          <h3 style={{ margin: '0 0 8px', color: '#0f172a', fontSize: '18px' }}>
            아직 등록된 고정지출이 없습니다
          </h3>
          <p style={{ margin: '0 0 24px', color: '#64748b', fontSize: '14px' }}>
            구독 중인 OTT, 멤버십, 통신비 등을 추가하면 한 달 지출 흐름을 한눈에 분석해 드려요.
          </p>
          <button
            onClick={onNavigateToEdit}
            style={{
              padding: '12px 24px',
              backgroundColor: '#2563eb',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            + 첫 고정지출 등록하러 가기
          </button>
        </div>
      </div>
    );
  }

  const categoryStats = ALL_CATEGORIES.map((category) => {
    const amount = activeExpenses
      .filter((item) => item.category === category)
      .reduce((sum, item) => sum + item.amount, 0);
    const percentage = totalMonthly > 0 ? Math.round((amount / totalMonthly) * 100) : 0;
    return { category, amount, percentage };
  }).sort((a, b) => b.amount - a.amount);

  // Strategy 패턴: 선택된 정렬 전략 적용
  const currentOrder = resolveExpenseOrder(sortKey);
  const sortedActiveExpenses = currentOrder.sort(activeExpenses);

  return (
    <div style={{ maxWidth: '880px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2 style={{ margin: '0 0 6px', color: '#0f172a' }}>대시보드</h2>
          <p style={{ margin: 0, color: '#64748b', fontSize: '14px' }}>
            매월 정기적으로 빠져나가는 고정비 요약입니다.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={handleCopySummary}
            style={{
              padding: '8px 14px',
              backgroundColor: '#ffffff',
              color: '#334155',
              border: '1px solid #cbd5e1',
              borderRadius: '8px',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            요약 복사
          </button>
          <button
            onClick={handleDownloadCsv}
            style={{
              padding: '8px 14px',
              backgroundColor: '#0f172a',
              color: '#ffffff',
              border: 'none',
              borderRadius: '8px',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            CSV 다운로드
          </button>
        </div>
      </div>

      {exportNotice && (
        <div
          style={{
            padding: '10px 14px',
            borderRadius: '8px',
            backgroundColor: '#eff6ff',
            border: '1px solid #bfdbfe',
            color: '#1d4ed8',
            fontSize: '13px',
            fontWeight: 600,
          }}
        >
          {exportNotice}
        </div>
      )}

      {/* 상단 핵심 요약 카드 3종 */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
        <div style={{ backgroundColor: 'white', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
          <div style={{ fontSize: '13px', color: '#64748b', marginBottom: '8px' }}>이번 달 총 고정지출</div>
          <div style={{ fontSize: '28px', fontWeight: 800, color: '#0f172a' }}>
            {totalMonthly.toLocaleString()}원
          </div>
          <div style={{ fontSize: '12px', color: '#2563eb', marginTop: '6px' }}>
            이용 중인 항목 {activeExpenses.length}건 기준
          </div>
        </div>

        <div style={{ backgroundColor: 'white', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
          <div style={{ fontSize: '13px', color: '#64748b', marginBottom: '8px' }}>연간 예상 고정지출</div>
          <div style={{ fontSize: '28px', fontWeight: 800, color: '#0f172a' }}>
            {totalYearly.toLocaleString()}원
          </div>
          <div style={{ fontSize: '12px', color: '#64748b', marginTop: '6px' }}>
            현재 구독 유지 시 12개월 환산
          </div>
        </div>

        <div style={{ backgroundColor: 'white', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
          <div style={{ fontSize: '13px', color: '#64748b', marginBottom: '8px' }}>최다 지출 카테고리</div>
          <div style={{ fontSize: '24px', fontWeight: 800, color: '#0f172a' }}>
            {totalMonthly > 0 ? categoryStats[0].category : '-'}
          </div>
          <div style={{ fontSize: '12px', color: '#64748b', marginTop: '10px' }}>
            {totalMonthly > 0
              ? `월 ${categoryStats[0].amount.toLocaleString()}원 (${categoryStats[0].percentage}%)`
              : '활성 지출 없음'}
          </div>
        </div>
      </div>

      {/* 중단: 카테고리별 지출 비중 그래프 */}
      <section style={{ backgroundColor: 'white', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
        <h3 style={{ margin: '0 0 16px', fontSize: '16px', color: '#0f172a' }}>카테고리별 지출 비중</h3>

        {totalMonthly > 0 && (
          <div style={{ display: 'flex', height: '14px', borderRadius: '99px', overflow: 'hidden', backgroundColor: '#f1f5f9', marginBottom: '20px' }}>
            {categoryStats.map((stat) =>
              stat.amount > 0 ? (
                <div
                  key={stat.category}
                  style={{
                    width: `${(stat.amount / totalMonthly) * 100}%`,
                    backgroundColor: CATEGORY_COLORS[stat.category],
                  }}
                  title={`${stat.category}: ${stat.amount.toLocaleString()}원`}
                />
              ) : null
            )}
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {categoryStats.map((stat) => (
            <div key={stat.category}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', marginBottom: '6px' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600, color: '#334155' }}>
                  <span
                    style={{
                      width: '10px',
                      height: '10px',
                      borderRadius: '50%',
                      backgroundColor: CATEGORY_COLORS[stat.category],
                      display: 'inline-block',
                    }}
                  />
                  {stat.category}
                </span>
                <span style={{ color: '#0f172a', fontWeight: 600 }}>
                  {stat.amount.toLocaleString()}원{' '}
                  <span style={{ color: '#94a3b8', fontWeight: 400, fontSize: '13px' }}>
                    ({stat.percentage}%)
                  </span>
                </span>
              </div>
              <div style={{ height: '8px', backgroundColor: '#f1f5f9', borderRadius: '99px', overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${stat.percentage}%`,
                    height: '100%',
                    backgroundColor: CATEGORY_COLORS[stat.category],
                    borderRadius: '99px',
                    transition: 'width 0.3s ease',
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 하단: 정렬 전략 전환이 가능한 이용 중 고정지출 요약 */}
      <section style={{ backgroundColor: 'white', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
          <h3 style={{ margin: 0, fontSize: '16px', color: '#0f172a' }}>
            이용 중인 구독 목록 ({sortedActiveExpenses.length}건 · {currentOrder.label})
          </h3>
          <select
            value={sortKey}
            onChange={(e) => setSortKey(e.target.value as SortOptionKey)}
            style={{
              padding: '6px 10px',
              borderRadius: '8px',
              border: '1px solid #cbd5e1',
              fontSize: '13px',
              color: '#334155',
              backgroundColor: '#ffffff',
            }}
          >
            <option value="billingDay">결제일순</option>
            <option value="amountDesc">금액 높은순</option>
            <option value="category">카테고리순</option>
          </select>
        </div>

        {sortedActiveExpenses.length === 0 ? (
          <p style={{ color: '#94a3b8', fontSize: '14px', margin: 0 }}>
            현재 이용 중인 고정지출 항목이 없습니다.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {sortedActiveExpenses.map((item) => (
              <div
                key={item.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '12px 14px',
                  borderRadius: '8px',
                  backgroundColor: '#f8fafc',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span
                    style={{
                      padding: '4px 10px',
                      borderRadius: '6px',
                      backgroundColor: '#e2e8f0',
                      color: '#1e293b',
                      fontSize: '12px',
                      fontWeight: 700,
                      minWidth: '48px',
                      textAlign: 'center',
                    }}
                  >
                    {item.billingDay}일
                  </span>
                  <ServiceIcon iconKey={item.iconKey} name={item.name} size={28} />
                  <span style={{ fontWeight: 600, color: '#0f172a', fontSize: '14px' }}>{item.name}</span>
                  <span style={{ fontSize: '12px', color: '#64748b' }}>{item.category}</span>
                </div>
                <span style={{ fontWeight: 700, color: '#0f172a', fontSize: '15px' }}>
                  {item.amount.toLocaleString()}원
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}