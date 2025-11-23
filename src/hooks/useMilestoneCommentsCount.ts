/**
 * Hook para obtener solo el contador de comentarios de un hito
 */

import { useState, useEffect } from 'react';
import { subscribeToMilestoneCommentsCount } from '@/lib/milestone-comments-service';

export function useMilestoneCommentsCount(roadmapId: string, milestoneId: string) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!roadmapId || !milestoneId) {
      setCount(0);
      return;
    }

    const unsubscribe = subscribeToMilestoneCommentsCount(
      roadmapId,
      milestoneId,
      setCount
    );

    return () => unsubscribe();
  }, [roadmapId, milestoneId]);

  return count;
}
