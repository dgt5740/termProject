export type ExpenseCategory = 'OTT/음악/도서' | '통신비' | '멤버십' | 'AI/생산성' | '기타';

export interface ExpenseItem {
  id: string;
  ownerId: string;        // 작성자 UID (권한 확인용)
  name: string;           // 서비스명 (예: 넷플릭스, 실비보험)
  amount: number;         // 월 결제 금액 (원)
  billingDay: number;     // 매월 결제일 (1 ~ 31)
  category: ExpenseCategory;
  iconKey: string;        // 아이콘 식별자 (예: 'netflix', 'youtube', 'custom')
  isActive: boolean;      // 이용 중 여부 (해지 시 false)
}

export interface PresetService {
  id: string;
  name: string;
  defaultAmount: number;
  category: ExpenseCategory;
  iconKey: string;
  color: string;          // 브랜드 대표 색상 (로고 뱃지용)
}

export interface NoticeItem {
  id: string;
  title: string;
  content: string;
  authorEmail: string;
  createdAt: string; // ISO 문자열 (예: '2026-11-29')
}