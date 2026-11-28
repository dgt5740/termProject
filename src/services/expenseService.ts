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

const EXPENSES_COLLECTION = 'expenses';

// 1. 내 고정지출 목록 불러오기 (ownerId 기준 필터링)
export async function fetchUserExpenses(ownerId: string): Promise<ExpenseItem[]> {
  const q = query(
    collection(db, EXPENSES_COLLECTION),
    where('ownerId', '==', ownerId)
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((docSnap) => ({
    id: docSnap.id,
    ...(docSnap.data() as Omit<ExpenseItem, 'id'>),
  }));
}

// 2. 새 고정지출 추가하기 (프리셋 추가 및 직접 추가 공용)
export async function addUserExpense(
  item: Omit<ExpenseItem, 'id'>
): Promise<ExpenseItem> {
  const docRef = await addDoc(collection(db, EXPENSES_COLLECTION), item);
  return {
    id: docRef.id,
    ...item,
  };
}

// 3. 고정지출 수정하기 (금액, 결제일, 해지 상태 등)
export async function updateUserExpense(
  id: string,
  updates: Partial<Omit<ExpenseItem, 'id' | 'ownerId'>>
): Promise<void> {
  const docRef = doc(db, EXPENSES_COLLECTION, id);
  await updateDoc(docRef, updates);
}

// 4. 고정지출 삭제하기
export async function deleteUserExpense(id: string): Promise<void> {
  const docRef = doc(db, EXPENSES_COLLECTION, id);
  await deleteDoc(docRef);
}