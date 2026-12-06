import {
  fetchUserExpenses,
  addUserExpense,
  updateUserExpense,
  deleteUserExpense,
} from './expenseService';
import type { NewExpenseData } from '../domain/expenseCreator';
import type { ExpenseItem } from '../types';

export class ExpenseStorage {
  public static async fetchAllByUser(ownerId: string): Promise<ExpenseItem[]> {
    return fetchUserExpenses(ownerId);
  }

  public static async insert(data: NewExpenseData): Promise<ExpenseItem> {
    const created = await addUserExpense(data);
    return {
      ...data,
      ...created,
    };
  }

  public static async update(
    id: string,
    updates: Partial<Omit<ExpenseItem, 'id' | 'ownerId'>>
  ): Promise<void> {
    await updateUserExpense(id, updates);
  }

  public static async remove(id: string): Promise<void> {
    await deleteUserExpense(id);
  }
}