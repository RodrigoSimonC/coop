'use client';

import { useState, useEffect } from 'react';
import {
  RoadmapFollower,
  followRoadmap,
  unfollowRoadmap,
  isFollowingRoadmap,
  subscribeToRoadmapFollowers
} from '@/lib/roadmap-followers-service';
import { UserRoadmapProgress, getUserRoadmapProgress } from '@/lib/user-progress-service';
import { toast } from 'sonner';

export interface FollowerWithProgress {
  userId: string;
  username: string;
  completedCount: number;
  totalMilestones: number;
  percentage: number;
  followedAt: string;
}

export function useRoadmapFollowers(
  currentUserId: string | null,
  roadmapId: string | null,
  totalMilestones: number
) {
  const [followers, setFollowers] = useState<RoadmapFollower[]>([]);
  const [followersWithProgress, setFollowersWithProgress] = useState<FollowerWithProgress[]>([]);
  const [isFollowing, setIsFollowing] = useState(false);
  const [loading, setLoading] = useState(true);

  // Listener de seguidores en tiempo real
  useEffect(() => {
    if (!roadmapId) {
      setLoading(false);
      return;
    }

    const unsubscribe = subscribeToRoadmapFollowers(roadmapId, (data) => {
      setFollowers(data);
      loadFollowersProgress(data, roadmapId, totalMilestones);
      
      // Verificar si el usuario actual está siguiendo
      if (currentUserId) {
        const following = data.some(f => f.userId === currentUserId);
        setIsFollowing(following);
      }
      
      setLoading(false);
    });

    return () => unsubscribe();
  }, [roadmapId, currentUserId, totalMilestones]);

  // Cargar progreso de cada seguidor
  const loadFollowersProgress = async (
    followers: RoadmapFollower[],
    roadmapId: string,
    totalMilestones: number
  ) => {
    const followersProgress: FollowerWithProgress[] = [];

    for (const follower of followers) {
      const progress = await getUserRoadmapProgress(follower.userId, roadmapId);
      const completedCount = progress?.completedMilestones.length || 0;
      const percentage = totalMilestones > 0 
        ? Math.round((completedCount / totalMilestones) * 100) 
        : 0;

      followersProgress.push({
        userId: follower.userId,
        username: follower.username,
        completedCount,
        totalMilestones,
        percentage,
        followedAt: follower.followedAt
      });
    }

    // Ordenar por porcentaje de completado (mayor a menor)
    followersProgress.sort((a, b) => b.percentage - a.percentage);

    setFollowersWithProgress(followersProgress);
  };

  const toggleFollow = async (username: string) => {
    if (!currentUserId || !roadmapId) {
      toast.error('Debes iniciar sesión');
      return false;
    }

    if (isFollowing) {
      // Dejar de seguir
      const success = await unfollowRoadmap(currentUserId, roadmapId);
      if (success) {
        toast.success('Dejaste de seguir este roadmap');
        return true;
      } else {
        toast.error('Error al dejar de seguir');
        return false;
      }
    } else {
      // Seguir
      const success = await followRoadmap(currentUserId, username, roadmapId);
      if (success) {
        toast.success('Ahora sigues este roadmap');
        return true;
      } else {
        toast.error('Error al seguir roadmap');
        return false;
      }
    }
  };

  return {
    followers,
    followersWithProgress,
    isFollowing,
    loading,
    toggleFollow,
    followersCount: followers.length
  };
}
