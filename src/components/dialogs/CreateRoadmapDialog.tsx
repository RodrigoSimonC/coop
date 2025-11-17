'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus } from 'lucide-react';
import { Category, SubCategory, Roadmap } from '@/types/learning';

interface CreateRoadmapDialogProps {
  categories: Category[];
  subCategories: SubCategory[];
  onCreateRoadmap: (data: {
    title: string;
    description: string;
    categoryId: string;
    subCategoryId?: string;
    estimatedWeeks?: number;
    prerequisites: string;
    goals: string;
    tags: string;
    isPublic: boolean;
  }) => boolean;
  existingRoadmap?: Roadmap;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function CreateRoadmapDialog({
  categories,
  subCategories,
  onCreateRoadmap,
  existingRoadmap,
  open: controlledOpen,
  onOpenChange: controlledOnOpenChange,
}: CreateRoadmapDialogProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  
  // Usar props controladas si existen, sino usar estado interno
  const open = controlledOpen !== undefined ? controlledOpen : internalOpen;
  const setOpen = controlledOnOpenChange || setInternalOpen;
  const [formData, setFormData] = useState({
    title: existingRoadmap?.title || '',
    description: existingRoadmap?.description || '',
    categoryId: existingRoadmap?.categoryId || '',
    subCategoryId: existingRoadmap?.subCategoryId || '',
    estimatedWeeks: existingRoadmap?.estimatedWeeks?.toString() || '',
    prerequisites: Array.isArray(existingRoadmap?.prerequisites) 
      ? existingRoadmap.prerequisites.join(', ') 
      : (existingRoadmap?.prerequisites || ''),
    goals: Array.isArray(existingRoadmap?.goals)
      ? existingRoadmap.goals.join(', ')
      : (existingRoadmap?.goals || ''),
    tags: Array.isArray(existingRoadmap?.tags)
      ? existingRoadmap.tags.join(', ')
      : (existingRoadmap?.tags || ''),
    isPublic: existingRoadmap?.isPublic ?? true,
  });

  const filteredSubCategories = subCategories.filter(
    sc => sc.categoryId === formData.categoryId
  );

  const handleSubmit = () => {
    const success = onCreateRoadmap({
      ...formData,
      estimatedWeeks: formData.estimatedWeeks ? parseInt(formData.estimatedWeeks) : undefined,
    });
    if (success) {
      if (!existingRoadmap) {
        setFormData({
          title: '',
          description: '',
          categoryId: '',
          subCategoryId: '',
          estimatedWeeks: '',
          prerequisites: '',
          goals: '',
          tags: '',
          isPublic: true,
        });
      }
      setOpen(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {!existingRoadmap && (
        <DialogTrigger asChild>
          <Button className="flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Nuevo Roadmap
          </Button>
        </DialogTrigger>
      )}
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{existingRoadmap ? 'Editar Roadmap' : 'Crear Roadmap de Aprendizaje'}</DialogTitle>
          <DialogDescription>
            {existingRoadmap 
              ? 'Modifica los detalles del roadmap'
              : 'Define una ruta de aprendizaje estructurada con objetivos, prerequisitos y tiempo estimado'
            }
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label htmlFor="r-title">Título *</Label>
            <Input
              id="r-title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Nombre del roadmap"
            />
          </div>
          <div>
            <Label htmlFor="r-description">Descripción</Label>
            <Textarea
              id="r-description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Describe el objetivo de este roadmap"
              rows={3}
            />
          </div>
          <div>
            <Label htmlFor="r-category">Categoría *</Label>
            <Select
              value={formData.categoryId}
              onValueChange={(value) => setFormData({ ...formData, categoryId: value, subCategoryId: '' })}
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
          {filteredSubCategories.length > 0 && (
            <div>
              <Label htmlFor="r-subcategory">Subcategoría</Label>
              <Select
                value={formData.subCategoryId}
                onValueChange={(value) => setFormData({ ...formData, subCategoryId: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecciona una subcategoría (opcional)" />
                </SelectTrigger>
                <SelectContent>
                  {filteredSubCategories.map(subCat => (
                    <SelectItem key={subCat.id} value={subCat.id}>
                      {subCat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div>
            <Label htmlFor="r-weeks">Duración estimada (semanas)</Label>
            <Input
              id="r-weeks"
              type="number"
              min="1"
              value={formData.estimatedWeeks}
              onChange={(e) => setFormData({ ...formData, estimatedWeeks: e.target.value })}
              placeholder="Ej: 12"
            />
          </div>

          <div>
            <Label htmlFor="r-prerequisites">Prerequisitos</Label>
            <Textarea
              id="r-prerequisites"
              value={formData.prerequisites}
              onChange={(e) => setFormData({ ...formData, prerequisites: e.target.value })}
              placeholder="Conocimientos previos necesarios (separados por comas)"
              rows={2}
            />
            <p className="text-xs text-muted-foreground mt-1">
              Ejemplo: HTML básico, CSS, JavaScript
            </p>
          </div>

          <div>
            <Label htmlFor="r-goals">Objetivos de Aprendizaje</Label>
            <Textarea
              id="r-goals"
              value={formData.goals}
              onChange={(e) => setFormData({ ...formData, goals: e.target.value })}
              placeholder="¿Qué aprenderás al completar este roadmap? (separados por comas)"
              rows={3}
            />
            <p className="text-xs text-muted-foreground mt-1">
              Ejemplo: Crear aplicaciones web, Manejar bases de datos, Deploy en producción
            </p>
          </div>

          <div>
            <Label htmlFor="r-tags">Etiquetas</Label>
            <Input
              id="r-tags"
              value={formData.tags}
              onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
              placeholder="Palabras clave (separadas por comas)"
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="r-public"
              checked={formData.isPublic}
              onChange={(e) => setFormData({ ...formData, isPublic: e.target.checked })}
              className="w-4 h-4"
            />
            <Label htmlFor="r-public" className="cursor-pointer">
              Hacer público (otros usuarios podrán seguirlo)
            </Label>
          </div>

          <div className="border-t pt-4">
            <p className="text-sm text-muted-foreground mb-2">
              💡 Después de crear el roadmap, podrás agregar hitos detallados con recursos y tiempos estimados
            </p>
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleSubmit}>
              {existingRoadmap ? 'Guardar Cambios' : 'Crear Roadmap'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
