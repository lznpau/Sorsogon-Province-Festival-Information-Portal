import { collection, getDocs } from 'firebase/firestore';
import { db } from './firebase.ts';
import type { Festival } from '../types/festival.ts';

export async function getFestivals(): Promise<Festival[]> {
  const snapshot = await getDocs(collection(db, 'festivals'));

  return snapshot.docs.map((doc) => {
    const data = doc.data();
    return {
      id: doc.id,
      title: String(data.title ?? ''),
      municipality: String(data.municipality ?? ''),
      date: String(data.date ?? ''),
      category: String(data.category ?? ''),
      summary: String(data.summary ?? ''),
      description: String(data.description ?? ''),
      history: typeof data.history === 'string' ? data.history : ''
    };
  });
}