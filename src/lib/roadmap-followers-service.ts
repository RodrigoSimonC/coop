/**
 * Sistema de seguimiento de roadmaps
 * Permite seguir roadmaps y ver el progreso de otros usuarios
 */

import { db } from './firebase-config';
import { doc, setDoc, deleteDoc, getDoc, collection, query, where, getDocs, onSnapshot, Unsubscribe } from 'firebase/firestore';

export interface RoadmapFollower {
  id: string; // `${userId}_${roadmapId}`
  userId: string;
  username: string;
  roadmapId: string;
  followedAt: string;
}

export interface FollowerWithProgress {
  userId: string;
  username: string;
  completedCount: number;
  totalMilestones: number;
  percentage: number;
  followedAt: string;
}

/**
 * Seguir un roadmap
 */
export async function followRoadmap(
  userId: string,
  username: string,
  roadmapId: string
): Promise<boolean> {
  try {
    const followId = `${userId}_${roadmapId}`;
    const followerData: RoadmapFollower = {
      id: followId,
      userId,
      username,
      roadmapId,
      followedAt: new Date().toISOString()
    };

    await setDoc(doc(db, 'roadmapFollowers', followId), followerData);
    return true;
  } catch (error) {
    console.error('Error following roadmap:', error);
    return false;
  }
}

/**
 * Dejar de seguir un roadmap
 */
export async function unfollowRoadmap(
  userId: string,
  roadmapId: string
): Promise<boolean> {
  try {
    const followId = `${userId}_${roadmapId}`;
    await deleteDoc(doc(db, 'roadmapFollowers', followId));
    return true;
  } catch (error) {
    console.error('Error unfollowing roadmap:', error);
    return false;
  }
}

/**
 * Verificar si un usuario sigue un roadmap
 */
export async function isFollowingRoadmap(
  userId: string,
  roadmapId: string
): Promise<boolean> {
  try {
    const followId = `${userId}_${roadmapId}`;
    const docSnap = await getDoc(doc(db, 'roadmapFollowers', followId));
    return docSnap.exists();
  } catch (error) {
    console.error('Error checking follow status:', error);
    return false;
  }
}

/**
 * Obtener todos los seguidores de un roadmap
 */
export async function getRoadmapFollowers(roadmapId: string): Promise<RoadmapFollower[]> {
  try {
    const q = query(
      collection(db, 'roadmapFollowers'),
      where('roadmapId', '==', roadmapId)
    );
    
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => doc.data() as RoadmapFollower);
  } catch (error) {
    console.error('Error getting followers:', error);
    return [];
  }
}

/**
 * Listener en tiempo real de los seguidores de un roadmap
 */
export function subscribeToRoadmapFollowers(
  roadmapId: string,
  callback: (followers: RoadmapFollower[]) => void
): Unsubscribe {
  const q = query(
    collection(db, 'roadmapFollowers'),
    where('roadmapId', '==', roadmapId)
  );

  return onSnapshot(q, (snapshot) => {
    const followers = snapshot.docs.map(doc => doc.data() as RoadmapFollower);
    callback(followers);
  }, (error) => {
    console.error('Error in followers listener:', error);
    callback([]);
  });
}

/**
 * Obtener roadmaps que sigue un usuario
 */
export async function getUserFollowedRoadmaps(userId: string): Promise<string[]> {
  try {
    const q = query(
      collection(db, 'roadmapFollowers'),
      where('userId', '==', userId)
    );
    
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => (doc.data() as RoadmapFollower).roadmapId);
  } catch (error) {
    console.error('Error getting followed roadmaps:', error);
    return [];
  }
}

/**
 * Obtener el conteo de seguidores de un roadmap
 */
export async function getFollowersCount(roadmapId: string): Promise<number> {
  try {
    const q = query(
      collection(db, 'roadmapFollowers'),
      where('roadmapId', '==', roadmapId)
    );
    
    const snapshot = await getDocs(q);
    return snapshot.size;
  } catch (error) {
    console.error('Error getting followers count:', error);
    return 0;
  }
}
