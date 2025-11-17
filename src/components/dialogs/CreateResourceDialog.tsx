'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MentionTextarea } from '@/components/MentionTextarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus } from 'lucide-react';
import { Category, SubCategory, Roadmap, RoadmapResource } from '@/types/learning';

interface CreateResourceDialogProps {
  categories: Category[];
  subCategories: SubCategory[];
  roadmaps: Roadmap[];
  onCreateResource: (data: {
    title: string;
    description: string;
    categoryId: string;
    subCategoryId: string;
    type: 'link' | 'document' | 'video' | 'image' | 'code';
    url: string;
    tags: string;
    roadmapId?: string;
    roadmapResourceId?: string;
    milestoneId?: string;
  }) => boolean;
}

export function CreateResourceDialog({
  categories,
  subCategories,
  roadmaps,
  onCreateResource,
}: CreateResourceDialogProps) {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    categoryId: '',
    subCategoryId: '',
    type: 'link' as const,
    url: '',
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
    
    const success = onCreateResource(dataToSubmit);
    if (success) {
      setFormData({
        title: '',
        description: '',
        categoryId: '',
        subCategoryId: '',
        type: 'link',
        url: '',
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
          Nuevo Recurso
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Compartir Nuevo Recurso</DialogTitle>
          <DialogDescription>
            Comparte un recurso útil con la comunidad
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="category">Categoría *</Label>
              <Select
                value={formData.categoryId}
                onValueChange={(value) => setFormData({ 
                  ...formData, 
                  categoryId: value,
                  subCategoryId: '',
                  roadmapId: '',
                  milestoneId: '',
                  roadmapResourceId: '',
                })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecciona" />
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
              <Label htmlFor="subcategory">Subcategoría</Label>
              <Select
                value={formData.subCategoryId}
                onValueChange={(value) => setFormData({ ...formData, subCategoryId: value })}
                disabled={!formData.categoryId}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecciona" />
                </SelectTrigger>
                <SelectContent>
                  {subCategories
                    .filter(sc => sc.categoryId === formData.categoryId)
                    .map(sc => (
                      <SelectItem key={sc.id} value={sc.id}>
                        {sc.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div>
            <Label htmlFor="title">Título *</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Título del recurso"
            />
          </div>
          <div>
            <Label htmlFor="description">Descripción</Label>
            <MentionTextarea
              value={formData.description}
              onChange={(value) => setFormData({ ...formData, description: value })}
              placeholder="Describe el recurso (usa @ para mencionar)"
              rows={3}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="type">Tipo</Label>
              <Select
                value={formData.type}
                onValueChange={(value: any) => setFormData({ ...formData, type: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="link">Enlace</SelectItem>
                  <SelectItem value="document">Documento</SelectItem>
                  <SelectItem value="video">Video</SelectItem>
                  <SelectItem value="image">Imagen</SelectItem>
                  <SelectItem value="code">Código</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="url">URL</Label>
              <Input
                id="url"
                value={formData.url}
                onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                placeholder="https://..."
              />
            </div>
          </div>
          <div>
            <Label htmlFor="tags">Etiquetas (separadas por comas)</Label>
            <Input
              id="tags"
              value={formData.tags}
              onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
              placeholder="javascript, tutorial, principiante"
            />
          </div>

          {/* Sección de Relaciones */}
          <div className="border-t pt-4 space-y-4">
            <div>
              <Label className="text-base font-semibold">Relación (Opcional)</Label>
              <p className="text-sm text-muted-foreground mb-3">
                ¿Este recurso está relacionado con un roadmap o recurso específico?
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
                <Label htmlFor="roadmap-select">Roadmap</Label>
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
                  <Label htmlFor="milestone-select">Milestone</Label>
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
                    <Label htmlFor="resource-select">Recurso del Milestone</Label>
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
              Crear Recurso
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
