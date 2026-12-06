import { addDoc, collection, getDocs, orderBy, query, serverTimestamp } from 'firebase/firestore';
import { db } from './firebase.ts';

export interface FeedbackItem {
  id: string;
  name: string;
  message: string;
  imageUrl: string;
}

export async function getFeedbacks(): Promise<FeedbackItem[]> {
  const feedbacksQuery = query(collection(db, 'feedbacks'), orderBy('createdAt', 'desc'));
  const snapshot = await getDocs(feedbacksQuery);

  return snapshot.docs.map((doc) => {
    const data = doc.data();
    return {
      id: doc.id,
      name: String(data.name ?? ''),
      message: String(data.message ?? ''),
      imageUrl: String(data.imageUrl ?? ''),
    };
  });
}

export async function addFeedback(
  name: string,
  message: string,
  imageUrl: string
): Promise<FeedbackItem> {
  const docRef = await addDoc(collection(db, 'feedbacks'), {
    name,
    message,
    imageUrl,
    createdAt: serverTimestamp(),
  });

  return {
    id: docRef.id,
    name,
    message,
    imageUrl,
  };
}