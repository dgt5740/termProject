import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
} from 'firebase/firestore';
import { db } from '../firebase';
import type { ExpenseItem } from '../types';
import type { NewExpenseData } from '../domain/expenseCreator';

export class ExpenseStorage {
  private static readonly COLLECTION = 'expenses';

  static async fetchAllByUser(userId: string): Promise<ExpenseItem[]> {
    const q = query(
      collection(db, this.COLLECTION),
      where('userId', '==', userId)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((item) => ({
      id: item.id,
      ...(item.data() as Omit<ExpenseItem, 'id'>),
    }));
  }

  static async insert(
    userId: string,
    data: NewExpenseData
  ): Promise<ExpenseItem> {
    const record = { ...data, userId };
    const docRef = await addDoc(collection(db, this.COLLECTION), record);
    return {
      id: docRef.id,
      ...record,
    };
  }

  static async update(
    expenseId: string,
    changes: Partial<Omit<ExpenseItem, 'id'>>
  ): Promise<void> {
    const docRef = doc(db, this.COLLECTION, expenseId);
    await updateDoc(docRef, changes);
  }

  static async remove(expenseId: string): Promise<void> {
    const docRef = doc(db, this.COLLECTION, expenseId);
    await deleteDoc(docRef);
  }
}