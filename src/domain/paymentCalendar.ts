import type { ExpenseItem } from '../types';

export interface CalendarDayCell {
  date: Date;
  day: number;
  isCurrentMonth: boolean;
  isToday: boolean;
  isWeekend: boolean;
  items: ExpenseItem[];
  totalAmount: number;
}

/** 특정 연·월의 마지막 날짜(28~31) 반환 */
export function getLastDayOfMonth(year: number, monthIndex: number): number {
  return new Date(year, monthIndex + 1, 0).getDate();
}

/** 월 말일보다 큰 billingDay(예: 31일)를 해당 월 말일로 보정 */
export function resolveBillingDayForMonth(
  billingDay: number,
  year: number,
  monthIndex: number
): number {
  const lastDay = getLastDayOfMonth(year, monthIndex);
  return Math.min(Math.max(1, billingDay), lastDay);
}

/** 활성 구독 항목을 보정된 결제일 기준으로 그룹화 */
export function groupExpensesByDay(
  expenses: ExpenseItem[],
  year: number,
  monthIndex: number
): Map<number, ExpenseItem[]> {
  const grouped = new Map<number, ExpenseItem[]>();

  for (const item of expenses) {
    if (!item.isActive) continue;
    const day = resolveBillingDayForMonth(item.billingDay, year, monthIndex);
    const list = grouped.get(day) ?? [];
    list.push(item);
    grouped.set(day, list);
  }

  for (const list of grouped.values()) {
    list.sort((a, b) => b.amount - a.amount);
  }

  return grouped;
}

/** 월간 캘린더 그리드(일~토, 35 또는 42칸) 생성 */
export function buildCalendarGrid(
  expenses: ExpenseItem[],
  year: number,
  monthIndex: number,
  today: Date = new Date()
): CalendarDayCell[] {
  const firstDayOfWeek = new Date(year, monthIndex, 1).getDay();
  const lastDay = getLastDayOfMonth(year, monthIndex);
  const grouped = groupExpensesByDay(expenses, year, monthIndex);

  const totalCells = firstDayOfWeek + lastDay > 35 ? 42 : 35;
  const cells: CalendarDayCell[] = [];

  for (let i = 0; i < totalCells; i += 1) {
    const dayOffset = i - firstDayOfWeek + 1;
    const cellDate = new Date(year, monthIndex, dayOffset);
    const isCurrentMonth =
      cellDate.getFullYear() === year && cellDate.getMonth() === monthIndex;
    const dayNum = cellDate.getDate();
    const items = isCurrentMonth ? (grouped.get(dayNum) ?? []) : [];
    const totalAmount = items.reduce((sum, item) => sum + item.amount, 0);
    const isToday =
      cellDate.getFullYear() === today.getFullYear() &&
      cellDate.getMonth() === today.getMonth() &&
      cellDate.getDate() === today.getDate();
    const dayOfWeek = cellDate.getDay();

    cells.push({
      date: cellDate,
      day: dayNum,
      isCurrentMonth,
      isToday,
      isWeekend: dayOfWeek === 0 || dayOfWeek === 6,
      items,
      totalAmount,
    });
  }

  return cells;
}

/** 해당 월 전체 활성 결제 합계 */
export function calculateMonthlyTotal(expenses: ExpenseItem[]): number {
  return expenses
    .filter((item) => item.isActive)
    .reduce((sum, item) => sum + item.amount, 0);
}