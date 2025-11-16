'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Trash2 } from 'lucide-react';
import { Question } from '@/types/learning';

interface QuestionDetailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  question: Question | null;
  onAddAnswer: (content: string) => void;
  onDelete?: () => void;
}

export function QuestionDetailDialog({
  open,
  onOpenChange,
  question,
  onAddAnswer,
  onDelete,
}: QuestionDetailDialogProps) {
  const [newAnswer, setNewAnswer] = useState('');

  if (!question) return null;

  const handleAddAnswer = () => {
    if (!newAnswer.trim()) return;
    onAddAnswer(newAnswer);
    setNewAnswer('');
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
                <div key={answer.id} className="bg-muted p-3 rounded-lg">
                  <p className="text-sm">{answer.content}</p>
                  <div className="flex items-center gap-3 mt-2">
                    <Button variant="ghost" size="sm" className="h-6 text-xs">
                      👍 {answer.upvotes}
                    </Button>
                    <p className="text-xs text-muted-foreground">
                      Por {answer.author} • {new Date(answer.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <Textarea
                placeholder="Escribe tu respuesta..."
                value={newAnswer}
                onChange={(e) => setNewAnswer(e.target.value)}
                rows={3}
              />
              <Button onClick={handleAddAnswer} disabled={!newAnswer.trim()}>
                Responder
              </Button>
            </div>
          </div>
        </div>
        {onDelete && (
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
