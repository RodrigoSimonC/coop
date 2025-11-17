'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { MessageSquare } from 'lucide-react';

interface AskMilestoneQuestionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  roadmapTitle: string;
  milestoneTitle: string;
  categoryId: string;
  roadmapId: string;
  milestoneId: string;
  onCreateQuestion: (data: {
    title: string;
    description: string;
    categoryId: string;
    tags: string;
    roadmapId: string;
    milestoneId: string;
  }) => boolean;
  onQuestionCreated?: () => void;
}

export function AskMilestoneQuestionDialog({
  open,
  onOpenChange,
  roadmapTitle,
  milestoneTitle,
  categoryId,
  roadmapId,
  milestoneId,
  onCreateQuestion,
  onQuestionCreated,
}: AskMilestoneQuestionDialogProps) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    tags: '',
  });

  // Reset form when dialog opens
  useEffect(() => {
    if (open) {
      setFormData({
        title: `Pregunta sobre: ${milestoneTitle}`,
        description: '',
        tags: '',
      });
    }
  }, [open, milestoneTitle]);

  const handleSubmit = () => {
    const success = onCreateQuestion({
      ...formData,
      categoryId,
      roadmapId,
      milestoneId,
    });
    
    if (success) {
      setFormData({
        title: '',
        description: '',
        tags: '',
      });
      onOpenChange(false);
      // Llamar callback para navegar a ver las preguntas
      if (onQuestionCreated) {
        onQuestionCreated();
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5" />
            Hacer Pregunta sobre Hito
          </DialogTitle>
          <DialogDescription>
            Tu pregunta será asociada con este hito específico del roadmap
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Context Info */}
          <div className="bg-muted/50 rounded-lg p-4 space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-muted-foreground">Roadmap:</span>
              <Badge variant="outline">{roadmapTitle}</Badge>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-muted-foreground">Hito:</span>
              <Badge variant="secondary">{milestoneTitle}</Badge>
            </div>
          </div>

          <div>
            <Label htmlFor="milestone-q-title">Título de la Pregunta *</Label>
            <Input
              id="milestone-q-title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="¿Cuál es tu pregunta?"
            />
          </div>

          <div>
            <Label htmlFor="milestone-q-description">Descripción</Label>
            <Textarea
              id="milestone-q-description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Proporciona más detalles sobre tu pregunta..."
              rows={5}
            />
          </div>

          <div>
            <Label htmlFor="milestone-q-tags">Etiquetas (separadas por comas)</Label>
            <Input
              id="milestone-q-tags"
              value={formData.tags}
              onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
              placeholder="javascript, async, promises"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={handleSubmit} disabled={!formData.title.trim()}>
            <MessageSquare className="w-4 h-4 mr-2" />
            Publicar Pregunta
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
