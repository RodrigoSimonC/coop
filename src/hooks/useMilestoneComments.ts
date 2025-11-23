/**
 * Hook para gestionar comentarios de un hito
 */

import { useState, useEffect } from 'react';
import { 
  MilestoneComment, 
  subscribeToMilestoneComments,
  addMilestoneComment,
  deleteMilestoneComment
} from '@/lib/milestone-comments-service';
import { toast } from 'sonner';

export function useMilestoneComments(roadmapId: string | null, milestoneId: string | null) {
  const [comments, setComments] = useState<MilestoneComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!roadmapId || !milestoneId) {
      setComments([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const unsubscribe = subscribeToMilestoneComments(
      roadmapId,
      milestoneId,
      (data) => {
        setComments(data);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [roadmapId, milestoneId]);

  const addComment = async (userId: string, username: string, content: string): Promise<boolean> => {
    if (!roadmapId || !milestoneId) {
      toast.error('Error: datos incompletos');
      return false;
    }

    if (!content.trim()) {
      toast.error('El comentario no puede estar vacío');
      return false;
    }

    setSubmitting(true);
    const commentId = await addMilestoneComment(roadmapId, milestoneId, userId, username, content);
    setSubmitting(false);

    if (commentId) {
      toast.success('Comentario agregado');
      return true;
    } else {
      toast.error('Error al agregar comentario');
      return false;
    }
  };

  const deleteComment = async (commentId: string, userId: string, commentUserId: string): Promise<boolean> => {
    if (userId !== commentUserId) {
      toast.error('Solo puedes eliminar tus propios comentarios');
      return false;
    }

    const success = await deleteMilestoneComment(commentId);
    if (success) {
      toast.success('Comentario eliminado');
      return true;
    } else {
      toast.error('Error al eliminar comentario');
      return false;
    }
  };

  return {
    comments,
    loading,
    submitting,
    addComment,
    deleteComment,
    commentsCount: comments.length
  };
}
