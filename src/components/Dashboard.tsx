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
  'AI/생산성': '#6366f1',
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
      <div className="sv-page">
        <div className="sv-page-header">
          <div>
            <div className="sv-eyebrow">
              <span className="sv-eyebrow-dot" />
              Monthly Overview
            </div>
            <h2 className="sv-page-title">대시보드</h2>
          </div>
        </div>

        <div className="sv-empty-card">
          <div className="sv-empty-icon" aria-hidden="true">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 3v18h18" />
              <path d="M18 17V9M13 17V5M8 17v-3" />
            </svg>
          </div>
          <h3 className="sv-empty-title">아직 등록된 고정지출이 없습니다</h3>
          <p className="sv-empty-desc">
            구독 중인 OTT, 멤버십, 통신비 등을 추가하면 한 달 지출 흐름을 한눈에 분석해 드려요.
          </p>
          <button
            onClick={onNavigateToEdit}
            className="sv-btn sv-btn-primary sv-btn-lg"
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
    <div className="sv-page">
      <header className="sv-page-header">
        <div>
          <div className="sv-eyebrow">
            <span className="sv-eyebrow-dot" />
            Monthly Overview
          </div>
          <h2 className="sv-page-title">대시보드</h2>
          <p className="sv-page-subtitle">
            매월 정기적으로 빠져나가는 고정비 요약입니다.
          </p>
        </div>

        <div className="sv-toolbar">
          <button
            onClick={handleCopySummary}
            className="sv-btn sv-btn-secondary"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
            </svg>
            요약 복사
          </button>
          <button
            onClick={handleDownloadCsv}
            className="sv-btn sv-btn-dark"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            CSV 다운로드
          </button>
        </div>
      </header>

      {exportNotice && (
        <div className="sv-toast" role="status">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <polyline points="20 6 9 17 4 12" />
          </svg>
          <span>{exportNotice}</span>
        </div>
      )}

      {/* 상단 핵심 요약 카드 3종 (Asymmetric Fintech KPI Grid) */}
      <div className="sv-kpi-grid">
        <div className="sv-kpi-card sv-kpi-card--featured">
          <div className="sv-kpi-top">
            <span className="sv-kpi-label">이번 달 총 고정지출</span>
            <span className="sv-kpi-pill">{activeExpenses.length}건 활성</span>
          </div>
          <div className="sv-kpi-value">
            {totalMonthly.toLocaleString()}원
          </div>
          <div className="sv-kpi-meta">
            이용 중인 항목 {activeExpenses.length}건 기준
          </div>
        </div>

        <div className="sv-kpi-card">
          <div className="sv-kpi-top">
            <span className="sv-kpi-label">연간 예상 고정지출</span>
            <span className="sv-kpi-pill">12개월</span>
          </div>
          <div className="sv-kpi-value">
            {totalYearly.toLocaleString()}원
          </div>
          <div className="sv-kpi-meta">
            현재 구독 유지 시 12개월 환산
          </div>
        </div>

        <div className="sv-kpi-card">
          <div className="sv-kpi-top">
            <span className="sv-kpi-label">최다 지출 카테고리</span>
            <span className="sv-kpi-pill">Top 1</span>
          </div>
          <div className="sv-kpi-value sv-kpi-value--category">
            {totalMonthly > 0 ? categoryStats[0].category : '-'}
          </div>
          <div className="sv-kpi-meta">
            {totalMonthly > 0
              ? `월 ${categoryStats[0].amount.toLocaleString()}원 (${categoryStats[0].percentage}%)`
              : '활성 지출 없음'}
          </div>
        </div>
      </div>

      {/* 중단: 카테고리별 지출 비중 그래프 */}
      <section className="sv-card">
        <div className="sv-card-header">
          <h3 className="sv-card-title">카테고리별 지출 비중</h3>
          {totalMonthly > 0 && (
            <span className="sv-card-count">총 {totalMonthly.toLocaleString()}원</span>
          )}
        </div>

        {totalMonthly > 0 && (
          <div className="sv-stacked-bar">
            {categoryStats.map((stat) =>
              stat.amount > 0 ? (
                <div
                  key={stat.category}
                  className="sv-stacked-segment"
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

        <div className="sv-category-list">
          {categoryStats.map((stat) => (
            <div key={stat.category} className="sv-category-row">
              <div className="sv-category-head">
                <span className="sv-category-name">
                  <span
                    className="sv-category-dot"
                    style={{ backgroundColor: CATEGORY_COLORS[stat.category] }}
                  />
                  {stat.category}
                </span>
                <span className="sv-category-amount">
                  {stat.amount.toLocaleString()}원
                  <span className="sv-category-pct">({stat.percentage}%)</span>
                </span>
              </div>
              <div className="sv-progress-track">
                <div
                  className="sv-progress-fill"
                  style={{
                    width: `${stat.percentage}%`,
                    backgroundColor: CATEGORY_COLORS[stat.category],
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 하단: 정렬 전략 전환이 가능한 이용 중 고정지출 요약 */}
      <section className="sv-card">
        <div className="sv-card-header">
          <h3 className="sv-card-title">
            이용 중인 구독 목록 ({sortedActiveExpenses.length}건 · {currentOrder.label})
          </h3>
          <select
            value={sortKey}
            onChange={(e) => setSortKey(e.target.value as SortOptionKey)}
            className="sv-select sv-select-sm"
            aria-label="구독 목록 정렬 기준"
          >
            <option value="billingDay">결제일순</option>
            <option value="amountDesc">금액 높은순</option>
            <option value="name">이름순</option>
          </select>
        </div>

        {sortedActiveExpenses.length === 0 ? (
          <p className="sv-page-subtitle" style={{ margin: 0 }}>
            현재 이용 중인 고정지출 항목이 없습니다.
          </p>
        ) : (
          <div className="sv-ledger-list">
            {sortedActiveExpenses.map((item) => (
              <div key={item.id} className="sv-ledger-row">
                <div className="sv-ledger-left">
                  <span className="sv-day-badge">{item.billingDay}일</span>
                  <ServiceIcon iconKey={item.iconKey} name={item.name} size={28} />
                  <span className="sv-ledger-name">{item.name}</span>
                  <span className="sv-ledger-cat">{item.category}</span>
                </div>
                <span className="sv-ledger-amount">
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
