'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Trash2, Reply } from 'lucide-react';
import { Question, Answer } from '@/types/learning';
import { MentionTextarea } from '@/components/MentionTextarea';
import { MentionText } from '@/components/MentionText';
import { getCurrentUser } from '@/lib/auth-service';

interface QuestionDetailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  question: Question | null;
  onAddAnswer: (content: string, parentAnswerId?: string) => void;
  onDelete?: () => void;
}

// Componente recursivo fuera del componente principal para evitar re-creaciones
function RenderAnswer({ 
  answer, 
  depth = 0,
  replyingTo,
  replyContent,
  setReplyingTo,
  setReplyContent,
  handleAddReply
}: { 
  answer: Answer; 
  depth?: number;
  replyingTo: string | null;
  replyContent: string;
  setReplyingTo: (id: string | null) => void;
  setReplyContent: (content: string) => void;
  handleAddReply: (parentAnswerId: string) => void;
}) {
  const maxDepth = 5;
  const shouldIndent = depth < maxDepth;
  
  return (
    <div className={shouldIndent ? 'ml-6 mt-2' : 'mt-2'}>
      <div className={`${depth === 0 ? 'bg-muted' : 'bg-muted/50'} p-3 rounded-lg`}>
        <MentionText text={answer.content} className="text-sm" />
        <div className="flex items-center justify-between mt-2">
          <p className="text-xs text-muted-foreground">
            Por {answer.author} • {new Date(answer.createdAt).toLocaleDateString()}
          </p>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 text-xs"
            onClick={() => setReplyingTo(answer.id)}
          >
            <Reply className="w-3 h-3 mr-1" />
            Responder
          </Button>
        </div>
      </div>

      {/* Formulario para responder a esta respuesta */}
      {replyingTo === answer.id && (
        <div className="ml-6 mt-2 flex gap-2">
          <MentionTextarea
            value={replyContent}
            onChange={setReplyContent}
            placeholder={`Responder a ${answer.author}... (usa @${answer.author})`}
            rows={2}
            className="text-sm"
          />
          <div className="flex flex-col gap-1">
            <Button
              size="sm"
              onClick={() => handleAddReply(answer.id)}
              disabled={!replyContent.trim()}
            >
              Enviar
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setReplyingTo(null);
                setReplyContent('');
              }}
            >
              Cancelar
            </Button>
          </div>
        </div>
      )}

      {/* Renderizar respuestas anidadas recursivamente */}
      {answer.replies && answer.replies.length > 0 && (
        <div className={shouldIndent ? 'border-l-2 border-muted pl-3' : ''}>
          {answer.replies.map((reply) => (
            <RenderAnswer 
              key={reply.id} 
              answer={reply} 
              depth={depth + 1}
              replyingTo={replyingTo}
              replyContent={replyContent}
              setReplyingTo={setReplyingTo}
              setReplyContent={setReplyContent}
              handleAddReply={handleAddReply}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function QuestionDetailDialog({
  open,
  onOpenChange,
  question,
  onAddAnswer,
  onDelete,
}: QuestionDetailDialogProps) {
  const [newAnswer, setNewAnswer] = useState('');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState('');

  if (!question) return null;

  const handleAddAnswer = () => {
    if (!newAnswer.trim()) return;
    onAddAnswer(newAnswer);
    setNewAnswer('');
  };

  const handleAddReply = (parentAnswerId: string) => {
    if (!replyContent.trim()) return;
    onAddAnswer(replyContent, parentAnswerId);
    setReplyContent('');
    setReplyingTo(null);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {question.title}
            {question.solved && <Badge variant="default">Resuelta</Badge>}
          </DialogTitle>
          <DialogDescription>{question.description}</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {question.tags.map((tag) => (
              <Badge key={tag} variant="outline">{tag}</Badge>
            ))}
          </div>
          <div className="border-t pt-4">
            <h4 className="font-semibold mb-3">Respuestas ({question.answers.length})</h4>
            <div className="space-y-3 mb-4">
              {question.answers.map((answer) => (
                <RenderAnswer 
                  key={answer.id} 
                  answer={answer} 
                  depth={0}
                  replyingTo={replyingTo}
                  replyContent={replyContent}
                  setReplyingTo={setReplyingTo}
                  setReplyContent={setReplyContent}
                  handleAddReply={handleAddReply}
                />
              ))}
            </div>
            <div className="flex gap-2">
              <MentionTextarea
                value={newAnswer}
                onChange={setNewAnswer}
                placeholder="Escribe tu respuesta... (usa @ para mencionar)"
                rows={3}
              />
              <Button onClick={handleAddAnswer} disabled={!newAnswer.trim()}>
                Responder
              </Button>
            </div>
          </div>
        </div>
        {onDelete && getCurrentUser()?.username === question.author && (
          <DialogFooter className="border-t pt-4">
            <Button
              variant="destructive"
              onClick={() => {
                if (confirm('¿Estás seguro de que quieres eliminar esta pregunta?')) {
                  onDelete();
                  onOpenChange(false);
                }
              }}
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Eliminar Pregunta
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
