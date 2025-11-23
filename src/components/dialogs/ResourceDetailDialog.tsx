'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Trash2 } from 'lucide-react';
import { Resource } from '@/types/learning';
import { MentionTextarea } from '@/components/MentionTextarea';
import { MentionText } from '@/components/MentionText';
import { getCurrentUser } from '@/lib/auth-service';

interface ResourceDetailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  resource: Resource | null;
  onAddComment: (content: string) => void;
  onDelete?: () => void;
}

export function ResourceDetailDialog({
  open,
  onOpenChange,
  resource,
  onAddComment,
  onDelete,
}: ResourceDetailDialogProps) {
  const [newComment, setNewComment] = useState('');

  if (!resource) return null;

  const handleAddComment = () => {
    if (!newComment.trim()) return;
    onAddComment(newComment);
    setNewComment('');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{resource.title}</DialogTitle>
          <DialogDescription>{resource.description}</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {resource.tags.map((tag) => (
              <Badge key={tag} variant="outline">{tag}</Badge>
            ))}
          </div>
          {resource.url && (
            <div>
              <Label>URL</Label>
              <a href={resource.url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline block">
                {resource.url}
              </a>
            </div>
          )}
          <div className="border-t pt-4">
            <h4 className="font-semibold mb-3">Comentarios ({resource.comments.length})</h4>
            <div className="space-y-3 mb-4">
              {resource.comments.map((comment) => (
                <div key={comment.id} className="bg-muted p-3 rounded-lg">
                  <MentionText text={comment.content} className="text-sm" />
                  <p className="text-xs text-muted-foreground mt-1">
                    Por {comment.author} • {new Date(comment.createdAt).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <MentionTextarea
                value={newComment}
                onChange={setNewComment}
                placeholder="Agregar un comentario... (usa @ para mencionar)"
                rows={2}
              />
              <Button onClick={handleAddComment} disabled={!newComment.trim()}>
                Comentar
              </Button>
            </div>
          </div>
        </div>
        {onDelete && getCurrentUser()?.username === resource.author && (
          <DialogFooter className="border-t pt-4">
            <Button
              variant="destructive"
              onClick={() => {
                if (confirm('¿Estás seguro de que quieres eliminar este recurso?')) {
                  onDelete();
                  onOpenChange(false);
                }
              }}
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Eliminar Recurso
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
