import type { ExpenseItem } from '../types';

export type SortOptionKey = 'billingDay' | 'amountDesc' | 'category';

export interface ExpenseOrder {
  readonly key: SortOptionKey;
  readonly label: string;
  sort(items: ExpenseItem[]): ExpenseItem[];
}

export class BillingDayOrder implements ExpenseOrder {
  public readonly key: SortOptionKey = 'billingDay';
  public readonly label = '결제일순';

  public sort(items: ExpenseItem[]): ExpenseItem[] {
    return [...items].sort((a, b) => a.billingDay - b.billingDay);
  }
}

export class AmountDescOrder implements ExpenseOrder {
  public readonly key: SortOptionKey = 'amountDesc';
  public readonly label = '금액 높은순';

  public sort(items: ExpenseItem[]): ExpenseItem[] {
    return [...items].sort((a, b) => b.amount - a.amount);
  }
}

export class CategoryOrder implements ExpenseOrder {
  public readonly key: SortOptionKey = 'category';
  public readonly label = '카테고리순';

  public sort(items: ExpenseItem[]): ExpenseItem[] {
    return [...items].sort((a, b) => {
      const categoryCompare = a.category.localeCompare(b.category, 'ko');
      return categoryCompare !== 0 ? categoryCompare : b.amount - a.amount;
    });
  }
}

export function resolveExpenseOrder(key: SortOptionKey): ExpenseOrder {
  switch (key) {
    case 'amountDesc':
      return new AmountDescOrder();
    case 'category':
      return new CategoryOrder();
    case 'billingDay':
    default:
      return new BillingDayOrder();
  }
}