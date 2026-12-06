import type { ExpenseItem } from '../types';
import type { ExpenseAction } from './expenseAction';

export class ExpenseSnapshot {
  private readonly items: ExpenseItem[];
  public readonly action: ExpenseAction;
  public readonly timestamp: number;

  constructor(items: ExpenseItem[], action: ExpenseAction) {
    this.items = items.map((item) => ({ ...item }));
    this.action = action;
    this.timestamp = Date.now();
  }

  public getSavedItems(): ExpenseItem[] {
    return this.items.map((item) => ({ ...item }));
  }
}

export class ExpenseHistory {
  private readonly snapshots: ExpenseSnapshot[] = [];
  private readonly maxSize: number;

  constructor(maxSize = 10) {
    this.maxSize = maxSize;
  }

  public record(previousItems: ExpenseItem[], action: ExpenseAction): void {
    if (this.snapshots.length >= this.maxSize) {
      this.snapshots.shift();
    }
    this.snapshots.push(new ExpenseSnapshot(previousItems, action));
  }

  public canUndo(): boolean {
    return this.snapshots.length > 0;
  }

  public peekLastDescription(): string | null {
    if (this.snapshots.length === 0) return null;
    return this.snapshots[this.snapshots.length - 1].action.description;
  }

  public async undoLast(): Promise<ExpenseItem[] | null> {
    const latest = this.snapshots.pop();
    if (!latest) return null;

    await latest.action.undo();
    return latest.getSavedItems();
  }

  public clear(): void {
    this.snapshots.length = 0;
  }
}