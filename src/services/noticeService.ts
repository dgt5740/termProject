import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  orderBy,
  query,
} from 'firebase/firestore';
import { db } from '../firebase';
import type { NoticeItem } from '../types';

const NOTICES_COLLECTION = 'notices';

// 공지사항 목록 조회 (최신순)
export async function fetchNotices(): Promise<NoticeItem[]> {
  const q = query(
    collection(db, NOTICES_COLLECTION),
    orderBy('createdAt', 'desc')
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((docSnap) => ({
    id: docSnap.id,
    ...(docSnap.data() as Omit<NoticeItem, 'id'>),
  }));
}

// 공지사항 작성 (관리자 전용)
export async function addNotice(
  notice: Omit<NoticeItem, 'id'>
): Promise<NoticeItem> {
  const docRef = await addDoc(collection(db, NOTICES_COLLECTION), notice);
  return {
    id: docRef.id,
    ...notice,
  };
}

// 공지사항 삭제 (관리자 전용)
export async function deleteNotice(id: string): Promise<void> {
  const docRef = doc(db, NOTICES_COLLECTION, id);
  await deleteDoc(docRef);
}