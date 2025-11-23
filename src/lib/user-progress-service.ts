/**
 * Sistema de progreso individual por usuario para roadmaps
 * Cada usuario tiene su propio progreso de hitos completados
 */

import { db } from './firebase-config';
import { doc, setDoc, getDoc, onSnapshot, collection, query, where, Unsubscribe } from 'firebase/firestore';

export interface UserMilestoneProgress {
  userId: string;
  roadmapId: string;
  milestoneId: string;
  completed: boolean;
  completedAt?: string;
}

export interface UserRoadmapProgress {
  id: string; // `${userId}_${roadmapId}`
  userId: string;
  roadmapId: string;
  completedMilestones: string[]; // Array de milestoneIds completados
  lastUpdated: string;
}

/**
 * Obtiene el progreso de un usuario en un roadmap
 */
export async function getUserRoadmapProgress(
  userId: string,
  roadmapId: string
): Promise<UserRoadmapProgress | null> {
  try {
    const progressId = `${userId}_${roadmapId}`;
    const docRef = doc(db, 'userProgress', progressId);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      return docSnap.data() as UserRoadmapProgress;
    }

    return null;
  } catch (error) {
    console.error('Error getting user progress:', error);
    return null;
  }
}

/**
 * Listener en tiempo real del progreso de un usuario en un roadmap
 */
export function subscribeToUserProgress(
  userId: string,
  roadmapId: string,
  callback: (progress: UserRoadmapProgress | null) => void
): Unsubscribe {
  const progressId = `${userId}_${roadmapId}`;
  const docRef = doc(db, 'userProgress', progressId);

  return onSnapshot(docRef, (snapshot) => {
    if (snapshot.exists()) {
      callback(snapshot.data() as UserRoadmapProgress);
    } else {
      callback(null);
    }
  }, (error) => {
    console.error('Error in user progress listener:', error);
    callback(null);
  });
}

/**
 * Marca o desmarca un hito como completado para un usuario
 */
export async function toggleMilestoneCompletion(
  userId: string,
  roadmapId: string,
  milestoneId: string
): Promise<boolean> {
  try {
    const progressId = `${userId}_${roadmapId}`;
    const docRef = doc(db, 'userProgress', progressId);

    // Obtener progreso actual
    const docSnap = await getDoc(docRef);
    let completedMilestones: string[] = [];

    if (docSnap.exists()) {
      const data = docSnap.data() as UserRoadmapProgress;
      completedMilestones = data.completedMilestones || [];
    }

    // Toggle: agregar o quitar el milestone
    const index = completedMilestones.indexOf(milestoneId);
    if (index > -1) {
      // Ya está completado, quitarlo
      completedMilestones.splice(index, 1);
    } else {
      // No está completado, agregarlo
      completedMilestones.push(milestoneId);
    }

    // Guardar
    const progressData: UserRoadmapProgress = {
      id: progressId,
      userId,
      roadmapId,
      completedMilestones,
      lastUpdated: new Date().toISOString()
    };

    await setDoc(docRef, progressData);
    return true;
  } catch (error) {
    console.error('Error toggling milestone completion:', error);
    return false;
  }
}

/**
 * Verifica si un hito está completado para un usuario
 */
export function isMilestoneCompleted(
  progress: UserRoadmapProgress | null,
  milestoneId: string
): boolean {
  if (!progress) return false;
  return progress.completedMilestones.includes(milestoneId);
}

/**
 * Obtiene el porcentaje de completado de un roadmap para un usuario
 */
export function getRoadmapCompletionPercentage(
  progress: UserRoadmapProgress | null,
  totalMilestones: number
): number {
  if (!progress || totalMilestones === 0) return 0;
  return Math.round((progress.completedMilestones.length / totalMilestones) * 100);
}

/**
 * Marca todos los hitos de un roadmap como completados
 */
export async function completeAllMilestones(
  userId: string,
  roadmapId: string,
  milestoneIds: string[]
): Promise<boolean> {
  try {
    const progressId = `${userId}_${roadmapId}`;
    const progressData: UserRoadmapProgress = {
      id: progressId,
      userId,
      roadmapId,
      completedMilestones: milestoneIds,
      lastUpdated: new Date().toISOString()
    };

    await setDoc(doc(db, 'userProgress', progressId), progressData);
    return true;
  } catch (error) {
    console.error('Error completing all milestones:', error);
    return false;
  }
}

/**
 * Resetea el progreso de un usuario en un roadmap
 */
export async function resetRoadmapProgress(
  userId: string,
  roadmapId: string
): Promise<boolean> {
  try {
    const progressId = `${userId}_${roadmapId}`;
    const progressData: UserRoadmapProgress = {
      id: progressId,
      userId,
      roadmapId,
      completedMilestones: [],
      lastUpdated: new Date().toISOString()
    };

    await setDoc(doc(db, 'userProgress', progressId), progressData);
    return true;
  } catch (error) {
    console.error('Error resetting progress:', error);
    return false;
  }
}
