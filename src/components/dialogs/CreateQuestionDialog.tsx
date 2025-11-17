'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MentionTextarea } from '@/components/MentionTextarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus } from 'lucide-react';
import { Category, Roadmap } from '@/types/learning';

interface CreateQuestionDialogProps {
  categories: Category[];
  roadmaps: Roadmap[];
  onCreateQuestion: (data: {
    title: string;
    description: string;
    categoryId: string;
    tags: string;
    roadmapId?: string;
    roadmapResourceId?: string;
    milestoneId?: string;
  }) => boolean;
}

export function CreateQuestionDialog({
  categories,
  roadmaps,
  onCreateQuestion,
}: CreateQuestionDialogProps) {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    categoryId: '',
    tags: '',
    relationType: 'general' as 'general' | 'roadmap' | 'resource',
    roadmapId: '',
    milestoneId: '',
    roadmapResourceId: '',
  });

  // Filtrar roadmaps por categoría seleccionada
  const filteredRoadmaps = formData.categoryId 
    ? roadmaps.filter(r => r.categoryId === formData.categoryId)
    : [];

  // Obtener milestones del roadmap seleccionado
  const selectedRoadmap = filteredRoadmaps.find(r => r.id === formData.roadmapId);
  const milestones = selectedRoadmap?.milestones || [];
  
  // Obtener recursos del milestone seleccionado
  const selectedMilestone = milestones.find(m => m.id === formData.milestoneId);
  const roadmapResources = selectedMilestone?.resources || [];

  const handleSubmit = () => {
    const dataToSubmit = {
      ...formData,
      roadmapId: formData.relationType === 'roadmap' || formData.relationType === 'resource' ? formData.roadmapId : undefined,
      roadmapResourceId: formData.relationType === 'resource' ? formData.roadmapResourceId : undefined,
      milestoneId: formData.relationType === 'resource' ? formData.milestoneId : undefined,
    };
    
    const success = onCreateQuestion(dataToSubmit);
    if (success) {
      setFormData({
        title: '',
        description: '',
        categoryId: '',
        tags: '',
        relationType: 'general',
        roadmapId: '',
        milestoneId: '',
        roadmapResourceId: '',
      });
      // Pequeño delay para que el usuario vea el toast de éxito antes de cerrar
      setTimeout(() => {
        setOpen(false);
      }, 300);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Nueva Pregunta
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Hacer una Pregunta</DialogTitle>
          <DialogDescription>
            La comunidad te ayudará a resolver tus dudas
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label htmlFor="q-category">Categoría *</Label>
            <Select
              value={formData.categoryId}
              onValueChange={(value) => setFormData({ 
                ...formData, 
                categoryId: value,
                roadmapId: '',
                milestoneId: '',
                roadmapResourceId: '',
              })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecciona una categoría" />
              </SelectTrigger>
              <SelectContent>
                {categories.map(cat => (
                  <SelectItem key={cat.id} value={cat.id}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="q-title">Título *</Label>
            <Input
              id="q-title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="¿Cuál es tu pregunta?"
            />
          </div>
          <div>
            <Label htmlFor="q-description">Descripción</Label>
            <MentionTextarea
              value={formData.description}
              onChange={(value) => setFormData({ ...formData, description: value })}
              placeholder="Proporciona más detalles sobre tu pregunta (usa @ para mencionar)"
              rows={4}
            />
          </div>
          <div>
            <Label htmlFor="q-tags">Etiquetas (separadas por comas)</Label>
            <Input
              id="q-tags"
              value={formData.tags}
              onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
              placeholder="react, hooks, estado"
            />
          </div>

          {/* Sección de Relaciones */}
          <div className="border-t pt-4 space-y-4">
            <div>
              <Label className="text-base font-semibold">Relación (Opcional)</Label>
              <p className="text-sm text-muted-foreground mb-3">
                ¿Esta pregunta está relacionada con un roadmap o recurso específico?
              </p>
              <Select
                value={formData.relationType}
                onValueChange={(value: any) => setFormData({ 
                  ...formData, 
                  relationType: value,
                  roadmapId: '',
                  milestoneId: '',
                  roadmapResourceId: '',
                })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="general">General (sin relación)</SelectItem>
                  <SelectItem value="roadmap">Relacionado con un Roadmap</SelectItem>
                  <SelectItem value="resource">Relacionado con un Recurso de Roadmap</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {formData.relationType !== 'general' && (
              <div>
                <Label htmlFor="q-roadmap-select">Roadmap</Label>
                {!formData.categoryId && (
                  <p className="text-sm text-muted-foreground mb-2">
                    Selecciona una categoría primero
                  </p>
                )}
                {formData.categoryId && filteredRoadmaps.length === 0 && (
                  <p className="text-sm text-amber-500 mb-2">
                    No hay roadmaps en esta categoría
                  </p>
                )}
                <Select
                  value={formData.roadmapId}
                  onValueChange={(value) => setFormData({ 
                    ...formData, 
                    roadmapId: value,
                    milestoneId: '',
                    roadmapResourceId: '',
                  })}
                  disabled={!formData.categoryId || filteredRoadmaps.length === 0}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecciona un roadmap" />
                  </SelectTrigger>
                  <SelectContent>
                    {filteredRoadmaps.map(roadmap => (
                      <SelectItem key={roadmap.id} value={roadmap.id}>
                        {roadmap.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {formData.relationType === 'resource' && formData.roadmapId && (
              <>
                <div>
                  <Label htmlFor="q-milestone-select">Milestone</Label>
                  <Select
                    value={formData.milestoneId}
                    onValueChange={(value) => setFormData({ 
                      ...formData, 
                      milestoneId: value,
                      roadmapResourceId: '',
                    })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecciona un milestone" />
                    </SelectTrigger>
                    <SelectContent>
                      {milestones.map(milestone => (
                        <SelectItem key={milestone.id} value={milestone.id}>
                          {milestone.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {formData.milestoneId && roadmapResources.length > 0 && (
                  <div>
                    <Label htmlFor="q-resource-select">Recurso del Milestone</Label>
                    <Select
                      value={formData.roadmapResourceId}
                      onValueChange={(value) => setFormData({ ...formData, roadmapResourceId: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecciona un recurso" />
                      </SelectTrigger>
                      <SelectContent>
                        {roadmapResources.map(resource => (
                          <SelectItem key={resource.id} value={resource.id}>
                            {resource.title} ({resource.type})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </>
            )}
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleSubmit}>
              Publicar Pregunta
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
