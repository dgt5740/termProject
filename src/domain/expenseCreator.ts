import type { ExpenseCategory, ExpenseItem } from '../types';

export type NewExpenseData = Omit<ExpenseItem, 'id'>;

export interface PresetExpenseInput {
  name: string;
  amount: number;
  billingDay: number;
  category: ExpenseCategory;
  iconKey: string;
}

export interface CustomExpenseInput {
  name: string;
  amount: number;
  billingDay: number;
  category: ExpenseCategory;
}

export abstract class ExpenseCreator {
  public abstract create(ownerId: string, input: unknown): NewExpenseData;

  protected clampBillingDay(day: number): number {
    return Math.min(31, Math.max(1, Math.floor(day)));
  }
}

export class PresetExpenseCreator extends ExpenseCreator {
  public create(ownerId: string, input: PresetExpenseInput): NewExpenseData {
    return {
      ownerId,
      name: input.name.trim(),
      amount: Math.max(0, Math.floor(input.amount)),
      billingDay: this.clampBillingDay(input.billingDay),
      category: input.category,
      iconKey: input.iconKey || 'default',
      isActive: true,
    };
  }
}

export class CustomExpenseCreator extends ExpenseCreator {
  public create(ownerId: string, input: CustomExpenseInput): NewExpenseData {
    return {
      ownerId,
      name: input.name.trim(),
      amount: Math.max(0, Math.floor(input.amount)),
      billingDay: this.clampBillingDay(input.billingDay),
      category: input.category,
      iconKey: 'custom',
      isActive: true,
    };
  }
}