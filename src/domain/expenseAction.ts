import type { ExpenseItem } from '../types';
import type { NewExpenseData } from './expenseCreator';
import { ExpenseStorage } from '../services/expenseStorage';

export interface ExpenseAction {
  readonly description: string;
  execute(currentItems: ExpenseItem[]): Promise<ExpenseItem[]>;
  undo(): Promise<void>;
}

export class AddExpenseAction implements ExpenseAction {
  public readonly description: string;
  private readonly payload: NewExpenseData;
  private createdId: string | null = null;

  constructor(payload: NewExpenseData) {
    this.payload = payload;
    this.description = `'${payload.name}' 추가`;
  }

  public async execute(currentItems: ExpenseItem[]): Promise<ExpenseItem[]> {
    const created = await ExpenseStorage.insert(this.payload);
    this.createdId = created.id;
    return [...currentItems, created];
  }

  public async undo(): Promise<void> {
    if (this.createdId) {
      await ExpenseStorage.remove(this.createdId);
    }
  }
}

export class UpdateExpenseAction implements ExpenseAction {
  public readonly description: string;
  private readonly previousItem: ExpenseItem;
  private readonly changes: Partial<Omit<ExpenseItem, 'id'>>;

  constructor(
    previousItem: ExpenseItem,
    changes: Partial<Omit<ExpenseItem, 'id'>>
  ) {
    this.previousItem = { ...previousItem };
    this.changes = changes;
    this.description = `'${previousItem.name}' 수정`;
  }

  public async execute(currentItems: ExpenseItem[]): Promise<ExpenseItem[]> {
    await ExpenseStorage.update(this.previousItem.id, this.changes);
    return currentItems.map((item) =>
      item.id === this.previousItem.id ? { ...item, ...this.changes } : item
    );
  }

  public async undo(): Promise<void> {
    const { id, ...restoreFields } = this.previousItem;
    await ExpenseStorage.update(id, restoreFields);
  }
}

export class ToggleStatusAction implements ExpenseAction {
  public readonly description: string;
  private readonly targetItem: ExpenseItem;
  private readonly nextActive: boolean;

  constructor(targetItem: ExpenseItem, nextActive: boolean) {
    this.targetItem = { ...targetItem };
    this.nextActive = nextActive;
    this.description = nextActive
      ? `'${targetItem.name}' 재구독`
      : `'${targetItem.name}' 해지`;
  }

  public async execute(currentItems: ExpenseItem[]): Promise<ExpenseItem[]> {
    await ExpenseStorage.update(this.targetItem.id, {
      isActive: this.nextActive,
    });
    return currentItems.map((item) =>
      item.id === this.targetItem.id
        ? { ...item, isActive: this.nextActive }
        : item
    );
  }

  public async undo(): Promise<void> {
    await ExpenseStorage.update(this.targetItem.id, {
      isActive: this.targetItem.isActive,
    });
  }
}