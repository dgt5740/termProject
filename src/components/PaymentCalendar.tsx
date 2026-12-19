import { useMemo, useState } from 'react';
import { ServiceIcon } from './ServiceIcon';
import {
  buildCalendarGrid,
  calculateMonthlyTotal,
} from '../domain/paymentCalendar';
import type { ExpenseItem } from '../types';

interface PaymentCalendarProps {
  expenses: ExpenseItem[];
}

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

export function PaymentCalendar({ expenses }: PaymentCalendarProps) {
  const now = useMemo(() => new Date(), []);
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [selectedDay, setSelectedDay] = useState<number>(now.getDate());

  const cells = useMemo(
    () => buildCalendarGrid(expenses, viewYear, viewMonth, now),
    [expenses, viewYear, viewMonth, now]
  );

  const monthlyTotal = useMemo(
    () => calculateMonthlyTotal(expenses),
    [expenses]
  );

  const selectedCell = useMemo(
    () => cells.find((c) => c.isCurrentMonth && c.day === selectedDay) ?? null,
    [cells, selectedDay]
  );

  const activeDaysCount = useMemo(
    () => cells.filter((c) => c.isCurrentMonth && c.items.length > 0).length,
    [cells]
  );

  const peakDay = useMemo(() => {
    const withExpenses = cells.filter((c) => c.isCurrentMonth && c.totalAmount > 0);
    if (withExpenses.length === 0) return null;
    return withExpenses.reduce((max, cur) =>
      cur.totalAmount > max.totalAmount ? cur : max
    );
  }, [cells]);

  const moveMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
    setSelectedDay(1);
  };

  const goToday = () => {
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
    setSelectedDay(now.getDate());
  };

  return (
    <div className="sv-page">
      <header className="sv-page-header">
        <div>
          <div className="sv-eyebrow">
            <span className="sv-eyebrow-dot" />
            Billing Calendar
          </div>
          <h2 className="sv-page-title">결제 캘린더</h2>
          <p className="sv-page-subtitle">
            매월 결제일별로 예정된 활성 구독 지출을 달력에서 한눈에 확인하세요.
          </p>
        </div>

        <div className="sv-cal-toolbar">
          <button
            type="button"
            className="sv-btn sv-btn-secondary sv-btn-sm"
            onClick={() => moveMonth(-1)}
          >
            ◀ 이전 달
          </button>
          <span className="sv-cal-current-label">
            {viewYear}년 {viewMonth + 1}월
          </span>
          <button
            type="button"
            className="sv-btn sv-btn-secondary sv-btn-sm"
            onClick={() => moveMonth(1)}
          >
            다음 달 ▶
          </button>
          <button
            type="button"
            className="sv-btn sv-btn-soft sv-btn-sm"
            onClick={goToday}
          >
            오늘
          </button>
        </div>
      </header>

      <div className="sv-cal-summary-row">
        <div className="sv-card sv-cal-summary-card">
          <span className="sv-cal-summary-label">이번 달 예정 총액</span>
          <strong className="sv-cal-summary-value">
            {monthlyTotal.toLocaleString()}원
          </strong>
        </div>
        <div className="sv-card sv-cal-summary-card">
          <span className="sv-cal-summary-label">결제 예정 일수</span>
          <strong className="sv-cal-summary-value">{activeDaysCount}일</strong>
        </div>
        <div className="sv-card sv-cal-summary-card">
          <span className="sv-cal-summary-label">최대 지출일</span>
          <strong className="sv-cal-summary-value">
            {peakDay
              ? `${peakDay.day}일 (${peakDay.totalAmount.toLocaleString()}원)`
              : '-'}
          </strong>
        </div>
      </div>

      <div className="sv-cal-layout">
        <section className="sv-card sv-cal-board">
          <div className="sv-cal-weekdays">
            {WEEKDAYS.map((label, idx) => (
              <div
                key={label}
                className={`sv-cal-weekday${idx === 0 ? ' is-sun' : idx === 6 ? ' is-sat' : ''}`}
              >
                {label}
              </div>
            ))}
          </div>

          <div className="sv-cal-grid">
            {cells.map((cell) => {
              const isSelected = cell.isCurrentMonth && cell.day === selectedDay;
              const cls = [
                'sv-cal-cell',
                cell.isCurrentMonth ? '' : 'is-outside',
                cell.isToday ? 'is-today' : '',
                isSelected ? 'is-selected' : '',
                cell.isWeekend ? 'is-weekend' : '',
              ]
                .filter(Boolean)
                .join(' ');

              return (
                <button
                  key={cell.date.toISOString()}
                  type="button"
                  disabled={!cell.isCurrentMonth}
                  onClick={() => setSelectedDay(cell.day)}
                  className={cls}
                >
                  <span className="sv-cal-day-num">{cell.day}</span>
                  {cell.items.length > 0 && (
                    <div className="sv-cal-cell-body">
                      <div className="sv-cal-icons">
                        {cell.items.slice(0, 3).map((item) => (
                          <ServiceIcon
                            key={item.id}
                            iconKey={item.iconKey}
                            name={item.name}
                            size={18}
                          />
                        ))}
                        {cell.items.length > 3 && (
                          <span className="sv-cal-more">
                            +{cell.items.length - 3}
                          </span>
                        )}
                      </div>
                      <span className="sv-cal-day-total">
                        {cell.totalAmount.toLocaleString()}원
                      </span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        <aside className="sv-card sv-cal-detail">
          <div className="sv-card-header">
            <h3 className="sv-card-title">
              {viewMonth + 1}월 {selectedDay}일 결제 내역
            </h3>
            {selectedCell && selectedCell.items.length > 0 && (
              <span className="sv-tag">
                {selectedCell.items.length}건 · {selectedCell.totalAmount.toLocaleString()}원
              </span>
            )}
          </div>

          {!selectedCell || selectedCell.items.length === 0 ? (
            <p className="sv-cal-empty">이 날짜에는 예정된 결제가 없습니다.</p>
          ) : (
            <div className="sv-cal-detail-list">
              {selectedCell.items.map((item) => (
                <div key={item.id} className="sv-cal-detail-item">
                  <div className="sv-cal-detail-meta">
                    <ServiceIcon
                      iconKey={item.iconKey}
                      name={item.name}
                      size={32}
                    />
                    <div>
                      <div className="sv-expense-name">{item.name}</div>
                      <div className="sv-expense-billing">{item.category}</div>
                    </div>
                  </div>
                  <strong className="sv-expense-amount">
                    {item.amount.toLocaleString()}원
                  </strong>
                </div>
              ))}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}