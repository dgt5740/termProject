import type { ExpenseItem } from '../types';

export interface PresetExpenseInput {
  name: string;
  price: number;
  billingDay: number;
  category: string;
  iconKey: string;
}

export interface CustomExpenseInput {
  name: string;
  price: number;
  billingDay: number;
  category: string;
}

export type NewExpenseData = Omit<ExpenseItem, 'id'>;

export abstract class ExpenseCreator {
  public abstract create(input: unknown): NewExpenseData;

  protected clampBillingDay(day: number): number {
    return Math.min(31, Math.max(1, Math.floor(day)));
  }
}

export class PresetExpenseCreator extends ExpenseCreator {
  public create(input: PresetExpenseInput): NewExpenseData {
    return {
      name: input.name.trim(),
      price: Math.max(0, Math.floor(input.price)),
      billingDay: this.clampBillingDay(input.billingDay),
      category: input.category || '기타',
      iconKey: input.iconKey || 'default',
      isActive: true,
    };
  }
}

export class CustomExpenseCreator extends ExpenseCreator {
  public create(input: CustomExpenseInput): NewExpenseData {
    return {
      name: input.name.trim(),
      price: Math.max(0, Math.floor(input.price)),
      billingDay: this.clampBillingDay(input.billingDay),
      category: input.category || '기타',
      iconKey: 'custom',
      isActive: true,
    };
  }
}