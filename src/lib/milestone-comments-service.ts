/**
 * Sistema de comentarios para hitos de roadmaps
 * Permite comentar en hitos específicos y ver comentarios de otros usuarios
 */

import { db } from './firebase-config';
import { 
  collection, 
  doc, 
  addDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  onSnapshot, 
  Unsubscribe,
  Timestamp 
} from 'firebase/firestore';

export interface MilestoneComment {
  id: string;
  roadmapId: string;
  milestoneId: string;
  userId: string;
  username: string;
  content: string;
  createdAt: string;
}

/**
 * Agregar un comentario a un hito
 */
export async function addMilestoneComment(
  roadmapId: string,
  milestoneId: string,
  userId: string,
  username: string,
  content: string
): Promise<string | null> {
  try {
    const commentData = {
      roadmapId,
      milestoneId,
      userId,
      username,
      content: content.trim(),
      createdAt: new Date().toISOString()
    };

    const docRef = await addDoc(collection(db, 'milestoneComments'), commentData);
    return docRef.id;
  } catch (error) {
    console.error('Error adding milestone comment:', error);
    return null;
  }
}

/**
 * Eliminar un comentario
 */
export async function deleteMilestoneComment(commentId: string): Promise<boolean> {
  try {
    await deleteDoc(doc(db, 'milestoneComments', commentId));
    return true;
  } catch (error) {
    console.error('Error deleting milestone comment:', error);
    return false;
  }
}

/**
 * Suscribirse a comentarios de un hito en tiempo real
 */
export function subscribeToMilestoneComments(
  roadmapId: string,
  milestoneId: string,
  callback: (comments: MilestoneComment[]) => void
): Unsubscribe {
  const q = query(
    collection(db, 'milestoneComments'),
    where('roadmapId', '==', roadmapId),
    where('milestoneId', '==', milestoneId),
    orderBy('createdAt', 'asc')
  );

  return onSnapshot(q, (snapshot) => {
    const comments: MilestoneComment[] = [];
    snapshot.forEach((doc) => {
      comments.push({
        id: doc.id,
        ...doc.data()
      } as MilestoneComment);
    });
    callback(comments);
  });
}

/**
 * Contar comentarios de un hito
 */
export function subscribeToMilestoneCommentsCount(
  roadmapId: string,
  milestoneId: string,
  callback: (count: number) => void
): Unsubscribe {
  const q = query(
    collection(db, 'milestoneComments'),
    where('roadmapId', '==', roadmapId),
    where('milestoneId', '==', milestoneId)
  );

  return onSnapshot(q, (snapshot) => {
    callback(snapshot.size);
  });
}
