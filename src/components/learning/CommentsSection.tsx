/**
 * Componente para mostrar y gestionar comentarios de un hito
 */

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { MessageSquare, Send, Trash2 } from 'lucide-react';
import { useMilestoneComments } from '@/hooks/useMilestoneComments';
import { getCurrentUser } from '@/lib/auth-service';

interface CommentsSectionProps {
  roadmapId: string;
  milestoneId: string;
}

export function CommentsSection({ roadmapId, milestoneId }: CommentsSectionProps) {
  const currentUser = getCurrentUser();
  const { comments, loading, submitting, addComment, deleteComment, commentsCount } = 
    useMilestoneComments(roadmapId, milestoneId);
  
  const [newComment, setNewComment] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !newComment.trim()) return;

    const success = await addComment(currentUser.id, currentUser.username, newComment);
    if (success) {
      setNewComment('');
    }
  };

  const handleDelete = async (commentId: string, commentUserId: string) => {
    if (!currentUser) return;
    await deleteComment(commentId, currentUser.id, commentUserId);
  };

  if (loading && comments.length === 0) {
    return (
      <div className="text-sm text-muted-foreground">
        Cargando comentarios...
      </div>
    );
  }

  return (
    <div className="space-y-4 mt-4 pt-4 border-t">
      <div className="flex items-center gap-2 text-sm font-medium">
        <MessageSquare className="w-4 h-4" />
        <span>Comentarios ({commentsCount})</span>
      </div>

      {/* Lista de comentarios */}
      <div className="space-y-3">
        {comments.map((comment) => (
          <div 
            key={comment.id} 
            className={`p-3 rounded-lg ${
              comment.userId === currentUser?.id 
                ? 'bg-primary/5 border border-primary/20' 
                : 'bg-muted/30'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-medium text-sm">{comment.username}</span>
                  <span className="text-xs text-muted-foreground">
                    {new Date(comment.createdAt).toLocaleDateString('es-ES', {
                      day: 'numeric',
                      month: 'short',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </span>
                </div>
                <p className="text-sm whitespace-pre-wrap">{comment.content}</p>
              </div>
              
              {currentUser?.id === comment.userId && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDelete(comment.id, comment.userId)}
                  className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              )}
            </div>
          </div>
        ))}

        {comments.length === 0 && (
          <p className="text-sm text-muted-foreground text-center py-4">
            No hay comentarios aún. ¡Sé el primero en comentar!
          </p>
        )}
      </div>

      {/* Formulario para nuevo comentario */}
      {currentUser ? (
        <form onSubmit={handleSubmit} className="space-y-2">
          <Textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Escribe un comentario..."
            className="min-h-[80px] resize-none"
            disabled={submitting}
          />
          <div className="flex justify-end">
            <Button 
              type="submit" 
              size="sm"
              disabled={!newComment.trim() || submitting}
            >
              <Send className="w-4 h-4 mr-2" />
              {submitting ? 'Enviando...' : 'Comentar'}
            </Button>
          </div>
        </form>
      ) : (
        <p className="text-sm text-muted-foreground text-center py-2">
          Inicia sesión para comentar
        </p>
      )}
    </div>
  );
}
