import type { ExpenseItem } from '../types';

export type SortOptionKey = 'billingDay' | 'amountDesc' | 'name';

export interface ExpenseSortStrategy {
  readonly key: SortOptionKey;
  readonly label: string;
  sort(items: ExpenseItem[]): ExpenseItem[];
}

// 결제일순 (1일 -> 31일)
class BillingDayOrder implements ExpenseSortStrategy {
  public readonly key = 'billingDay' as const;
  public readonly label = '결제일순';

  public sort(items: ExpenseItem[]): ExpenseItem[] {
    return [...items].sort((a, b) => a.billingDay - b.billingDay);
  }
}

// 금액 높은순
class AmountDescOrder implements ExpenseSortStrategy {
  public readonly key = 'amountDesc' as const;
  public readonly label = '금액 높은순';

  public sort(items: ExpenseItem[]): ExpenseItem[] {
    return [...items].sort((a, b) => b.amount - a.amount);
  }
}

// 이름순 (한글 가나다순 -> 영어 ABC순)
class NameOrder implements ExpenseSortStrategy {
  public readonly key = 'name' as const;
  public readonly label = '이름순';

  private isKoreanStart(text: string): boolean {
    return /^[가-힣ㄱ-ㅎㅏ-ㅣ]/.test(text.trim());
  }

  public sort(items: ExpenseItem[]): ExpenseItem[] {
    return [...items].sort((a, b) => {
      const aKor = this.isKoreanStart(a.name);
      const bKor = this.isKoreanStart(b.name);

      if (aKor && !bKor) return -1;
      if (!aKor && bKor) return 1;

      return aKor
        ? a.name.localeCompare(b.name, 'ko')
        : a.name.localeCompare(b.name, 'en', { sensitivity: 'base' });
    });
  }
}

const STRATEGIES: Record<SortOptionKey, ExpenseSortStrategy> = {
  billingDay: new BillingDayOrder(),
  amountDesc: new AmountDescOrder(),
  name: new NameOrder(),
};

export function resolveExpenseOrder(key: SortOptionKey): ExpenseSortStrategy {
  return STRATEGIES[key];
}