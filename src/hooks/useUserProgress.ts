'use client';

import { useState, useEffect } from 'react';
import {
  UserRoadmapProgress,
  subscribeToUserProgress,
  toggleMilestoneCompletion,
  isMilestoneCompleted,
  getRoadmapCompletionPercentage,
  resetRoadmapProgress
} from '@/lib/user-progress-service';
import { toast } from 'sonner';

export function useUserProgress(userId: string | null, roadmapId: string | null) {
  const [progress, setProgress] = useState<UserRoadmapProgress | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId || !roadmapId) {
      setLoading(false);
      return;
    }

    setLoading(true);

    // 🔥 Listener en tiempo real del progreso
    const unsubscribe = subscribeToUserProgress(userId, roadmapId, (data) => {
      setProgress(data);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [userId, roadmapId]);

  const toggleMilestone = async (milestoneId: string) => {
    if (!userId || !roadmapId) {
      toast.error('Debes iniciar sesión');
      return false;
    }

    const wasCompleted = isMilestoneCompleted(progress, milestoneId);
    const success = await toggleMilestoneCompletion(userId, roadmapId, milestoneId);

    if (success) {
      toast.success(wasCompleted ? 'Hito marcado como pendiente' : 'Hito completado ✓');
      return true;
    } else {
      toast.error('Error al actualizar progreso');
      return false;
    }
  };

  const resetProgress = async () => {
    if (!userId || !roadmapId) {
      toast.error('Debes iniciar sesión');
      return false;
    }

    const success = await resetRoadmapProgress(userId, roadmapId);

    if (success) {
      toast.success('Progreso reiniciado');
      return true;
    } else {
      toast.error('Error al reiniciar progreso');
      return false;
    }
  };

  const isCompleted = (milestoneId: string) => {
    return isMilestoneCompleted(progress, milestoneId);
  };

  const getCompletionPercentage = (totalMilestones: number) => {
    return getRoadmapCompletionPercentage(progress, totalMilestones);
  };

  const getCompletedCount = () => {
    return progress?.completedMilestones.length || 0;
  };

  return {
    progress,
    loading,
    toggleMilestone,
    resetProgress,
    isCompleted,
    getCompletionPercentage,
    getCompletedCount
  };
}
