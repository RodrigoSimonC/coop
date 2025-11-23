'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Trash2 } from 'lucide-react';
import { RoadmapResource, RoadmapMilestone } from '@/types/learning';

interface AddMilestoneDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAddMilestone: (milestone: {
    title: string;
    description: string;
    estimatedHours: number;
    skills: string[];
    resources: RoadmapResource[];
  }) => void;
  existingMilestone?: RoadmapMilestone;
}

export function AddMilestoneDialog({
  open,
  onOpenChange,
  onAddMilestone,
  existingMilestone,
}: AddMilestoneDialogProps) {
  const [formData, setFormData] = useState({
    title: existingMilestone?.title || '',
    description: existingMilestone?.description || '',
    estimatedHours: existingMilestone?.estimatedHours?.toString() || '',
    skills: existingMilestone?.skills?.join(', ') || '',
  });

  const [resources, setResources] = useState<RoadmapResource[]>(existingMilestone?.resources || []);
  const [currentResource, setCurrentResource] = useState({
    title: '',
    url: '',
    type: 'article' as RoadmapResource['type'],
    description: '',
    videoTimestamp: '',
    videoEndTimestamp: '',
  });

  const handleAddResource = () => {
    if (!currentResource.title) return;

    const newResource: RoadmapResource = {
      id: Date.now().toString(),
      title: currentResource.title,
      url: currentResource.url || undefined,
      type: currentResource.type,
      description: currentResource.description || undefined,
      videoTimestamp: currentResource.videoTimestamp || undefined,
      videoEndTimestamp: currentResource.videoEndTimestamp || undefined,
      isVideoSegment: currentResource.type === 'video' && !!currentResource.videoTimestamp,
      parentVideoUrl: currentResource.type === 'video' && currentResource.videoTimestamp ? currentResource.url : undefined,
    };

    setResources([...resources, newResource]);
    setCurrentResource({
      title: '',
      url: '',
      type: 'article',
      description: '',
      videoTimestamp: '',
      videoEndTimestamp: '',
    });
  };

  const handleRemoveResource = (id: string) => {
    setResources(resources.filter(r => r.id !== id));
  };

  const handleSubmit = () => {
    if (!formData.title || !formData.estimatedHours) {
      alert('Por favor completa los campos requeridos');
      return;
    }

    onAddMilestone({
      title: formData.title,
      description: formData.description,
      estimatedHours: parseInt(formData.estimatedHours),
      skills: formData.skills.split(',').map(s => s.trim()).filter(Boolean),
      resources,
    });

    setFormData({
      title: '',
      description: '',
      estimatedHours: '',
      skills: '',
    });
    setResources([]);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{existingMilestone ? 'Editar Hito' : 'Agregar Hito al Roadmap'}</DialogTitle>
          <DialogDescription>
            {existingMilestone 
              ? 'Modifica los detalles del hito'
              : 'Define un hito con recursos de aprendizaje y habilidades a adquirir'
            }
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Información básica del hito */}
          <div className="space-y-4">
            <div>
              <Label htmlFor="m-title">Título del Hito *</Label>
              <Input
                id="m-title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Ej: Fundamentos de HTML y CSS"
              />
            </div>

            <div>
              <Label htmlFor="m-description">Descripción</Label>
              <Textarea
                id="m-description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="¿Qué se aprenderá en este hito?"
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="m-hours">Horas estimadas *</Label>
                <Input
                  id="m-hours"
                  type="number"
                  min="1"
                  value={formData.estimatedHours}
                  onChange={(e) => setFormData({ ...formData, estimatedHours: e.target.value })}
                  placeholder="Ej: 20"
                />
              </div>

              <div>
                <Label htmlFor="m-skills">Habilidades</Label>
                <Input
                  id="m-skills"
                  value={formData.skills}
                  onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
                  placeholder="Separadas por comas"
                />
              </div>
            </div>
          </div>

          {/* Sección de recursos */}
          <div className="border-t pt-4">
            <h3 className="font-semibold mb-3">Recursos de Aprendizaje</h3>
            
            {/* Lista de recursos agregados */}
            {resources.length > 0 && (
              <div className="space-y-2 mb-4">
                {resources.map((resource) => (
                  <div key={resource.id} className="flex items-center gap-2 p-2 border rounded">
                    <div className="flex-1">
                      <p className="font-medium text-sm">{resource.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {resource.type} {resource.url && `• ${resource.url}`}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveResource(resource.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}

            {/* Formulario para agregar nuevo recurso */}
            <div className="space-y-3 p-3 border rounded bg-muted/50">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="r-title">Título del recurso</Label>
                  <Input
                    id="r-title"
                    value={currentResource.title}
                    onChange={(e) => setCurrentResource({ ...currentResource, title: e.target.value })}
                    placeholder="Ej: MDN Web Docs"
                  />
                </div>
                <div>
                  <Label htmlFor="r-type">Tipo</Label>
                  <Select
                    value={currentResource.type}
                    onValueChange={(value: RoadmapResource['type']) => 
                      setCurrentResource({ ...currentResource, type: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="article">Artículo</SelectItem>
                      <SelectItem value="video">Video</SelectItem>
                      <SelectItem value="course">Curso</SelectItem>
                      <SelectItem value="book">Libro</SelectItem>
                      <SelectItem value="documentation">Documentación</SelectItem>
                      <SelectItem value="practice">Práctica</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="r-url">URL (opcional)</Label>
                <Input
                  id="r-url"
                  type="url"
                  value={currentResource.url}
                  onChange={(e) => setCurrentResource({ ...currentResource, url: e.target.value })}
                  placeholder="https://..."
                />
              </div>

              <div>
                <Label htmlFor="r-desc">Descripción breve</Label>
                <Input
                  id="r-desc"
                  value={currentResource.description}
                  onChange={(e) => setCurrentResource({ ...currentResource, description: e.target.value })}
                  placeholder="¿Por qué es útil este recurso?"
                />
              </div>

              {/* Timestamps para videos */}
              {currentResource.type === 'video' && (
                <div className="grid grid-cols-2 gap-3 p-3 bg-primary/5 rounded border border-primary/20">
                  <div>
                    <Label htmlFor="r-timestamp" className="text-xs">
                      Timestamp inicio (opcional)
                    </Label>
                    <Input
                      id="r-timestamp"
                      value={currentResource.videoTimestamp}
                      onChange={(e) => setCurrentResource({ ...currentResource, videoTimestamp: e.target.value })}
                      placeholder="0:00 o 1:30:45"
                      className="h-8 text-sm"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Para dividir un video largo en secciones
                    </p>
                  </div>
                  <div>
                    <Label htmlFor="r-end-timestamp" className="text-xs">
                      Timestamp fin (opcional)
                    </Label>
                    <Input
                      id="r-end-timestamp"
                      value={currentResource.videoEndTimestamp}
                      onChange={(e) => setCurrentResource({ ...currentResource, videoEndTimestamp: e.target.value })}
                      placeholder="5:30 o 1:45:00"
                      className="h-8 text-sm"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Fin de esta sección
                    </p>
                  </div>
                </div>
              )}

              <Button 
                type="button" 
                variant="outline" 
                size="sm" 
                onClick={handleAddResource}
                className="w-full"
              >
                <Plus className="w-4 h-4 mr-2" />
                Agregar Recurso
              </Button>
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t pt-4">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button onClick={handleSubmit}>
              {existingMilestone ? 'Guardar Cambios' : 'Agregar Hito'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
