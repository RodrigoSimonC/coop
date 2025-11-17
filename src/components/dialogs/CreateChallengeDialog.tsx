'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { MentionTextarea } from '@/components/MentionTextarea';
import { Code, Github, Target, Clock, Zap, X } from 'lucide-react';
import { ChallengeLevel, ChallengeType, TechnicalChallenge } from '@/types/learning';

interface CreateChallengeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreateChallenge: (data: {
    title: string;
    description: string;
    objective: string;
    level: ChallengeLevel;
    estimatedMinutes: number;
    tags: string[];
    type: ChallengeType;
    githubRepoUrl?: string;
    taskInstructions?: string;
    exampleCode?: string;
    expectedOutput?: string;
  }) => void;
  existingChallenge?: TechnicalChallenge;
}

export function CreateChallengeDialog({
  open,
  onOpenChange,
  onCreateChallenge,
  existingChallenge,
}: CreateChallengeDialogProps) {
  const [formData, setFormData] = useState({
    title: existingChallenge?.title || '',
    description: existingChallenge?.description || '',
    objective: existingChallenge?.objective || '',
    level: (existingChallenge?.level || 'medium') as ChallengeLevel,
    estimatedMinutes: existingChallenge?.estimatedMinutes || 60,
    tags: existingChallenge?.tags || [] as string[],
    tagInput: '',
    type: (existingChallenge?.type || 'github') as ChallengeType,
    githubRepoUrl: existingChallenge?.githubRepoUrl || '',
    taskInstructions: existingChallenge?.taskInstructions || '',
    exampleCode: existingChallenge?.exampleCode || '',
    expectedOutput: existingChallenge?.expectedOutput || '',
  });

  const handleAddTag = () => {
    if (formData.tagInput.trim() && !formData.tags.includes(formData.tagInput.trim())) {
      setFormData({
        ...formData,
        tags: [...formData.tags, formData.tagInput.trim()],
        tagInput: '',
      });
    }
  };

  const handleRemoveTag = (tag: string) => {
    setFormData({
      ...formData,
      tags: formData.tags.filter(t => t !== tag),
    });
  };

  const handleSubmit = () => {
    if (!formData.title || !formData.description || !formData.objective) {
      return;
    }

    if (formData.type === 'github' && !formData.githubRepoUrl) {
      return;
    }

    if (formData.type === 'coding-task' && !formData.taskInstructions) {
      return;
    }

    onCreateChallenge({
      title: formData.title,
      description: formData.description,
      objective: formData.objective,
      level: formData.level,
      estimatedMinutes: formData.estimatedMinutes,
      tags: formData.tags,
      type: formData.type,
      githubRepoUrl: formData.type === 'github' ? formData.githubRepoUrl : undefined,
      taskInstructions: formData.type === 'coding-task' ? formData.taskInstructions : undefined,
      exampleCode: formData.type === 'coding-task' ? formData.exampleCode : undefined,
      expectedOutput: formData.type === 'coding-task' ? formData.expectedOutput : undefined,
    });

    // Reset form
    setFormData({
      title: '',
      description: '',
      objective: '',
      level: 'medium',
      estimatedMinutes: 60,
      tags: [],
      tagInput: '',
      type: 'github',
      githubRepoUrl: '',
      taskInstructions: '',
      exampleCode: '',
      expectedOutput: '',
    });

    onOpenChange(false);
  };

  const getLevelColor = (level: ChallengeLevel) => {
    switch (level) {
      case 'easy': return 'bg-green-500/10 text-green-500 border-green-500/20';
      case 'medium': return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
      case 'hard': return 'bg-red-500/10 text-red-500 border-red-500/20';
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Target className="w-5 h-5" />
            {existingChallenge ? 'Editar Desafío Técnico' : 'Crear Desafío Técnico'}
          </DialogTitle>
          <DialogDescription>
            {existingChallenge 
              ? 'Modifica el desafío técnico del milestone'
              : 'Define un reto técnico para que el equipo practique lo aprendido en este milestone'
            }
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Información básica */}
          <div className="space-y-4">
            <div>
              <Label htmlFor="title">Título del Desafío *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Ej: Construir una API REST de autenticación"
              />
            </div>

            <div>
              <Label htmlFor="description">Descripción *</Label>
              <MentionTextarea
                value={formData.description}
                onChange={(value) => setFormData({ ...formData, description: value })}
                placeholder="Describe el contexto del desafío (usa @ para mencionar)"
                rows={3}
              />
            </div>

            <div>
              <Label htmlFor="objective">Objetivo del Reto *</Label>
              <Input
                id="objective"
                value={formData.objective}
                onChange={(e) => setFormData({ ...formData, objective: e.target.value })}
                placeholder="Ej: Dominar JWT y middleware de autenticación"
              />
            </div>
          </div>

          {/* Configuración */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="level">Nivel de Dificultad</Label>
              <Select
                value={formData.level}
                onValueChange={(value: ChallengeLevel) => setFormData({ ...formData, level: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="easy">
                    <span className="flex items-center gap-2">
                      <Zap className="w-4 h-4 text-green-500" />
                      Fácil
                    </span>
                  </SelectItem>
                  <SelectItem value="medium">
                    <span className="flex items-center gap-2">
                      <Zap className="w-4 h-4 text-yellow-500" />
                      Medio
                    </span>
                  </SelectItem>
                  <SelectItem value="hard">
                    <span className="flex items-center gap-2">
                      <Zap className="w-4 h-4 text-red-500" />
                      Difícil
                    </span>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="time">Tiempo Estimado (minutos)</Label>
              <Input
                id="time"
                type="number"
                value={formData.estimatedMinutes}
                onChange={(e) => setFormData({ ...formData, estimatedMinutes: parseInt(e.target.value) || 0 })}
                min={15}
                step={15}
              />
            </div>
          </div>

          {/* Tags */}
          <div>
            <Label htmlFor="tags">Etiquetas</Label>
            <div className="flex gap-2">
              <Input
                id="tags"
                value={formData.tagInput}
                onChange={(e) => setFormData({ ...formData, tagInput: e.target.value })}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddTag();
                  }
                }}
                placeholder="API, SQL, Java, Vue..."
              />
              <Button type="button" onClick={handleAddTag} variant="outline">
                Agregar
              </Button>
            </div>
            {formData.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {formData.tags.map(tag => (
                  <Badge key={tag} variant="secondary" className="gap-1">
                    {tag}
                    <X
                      className="w-3 h-3 cursor-pointer hover:text-destructive"
                      onClick={() => handleRemoveTag(tag)}
                    />
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Tipo de Challenge */}
          <div className="space-y-4">
            <div>
              <Label>Tipo de Desafío</Label>
              <Select
                value={formData.type}
                onValueChange={(value: ChallengeType) => setFormData({ ...formData, type: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="github">
                    <span className="flex items-center gap-2">
                      <Github className="w-4 h-4" />
                      GitHub Challenge (Repositorio)
                    </span>
                  </SelectItem>
                  <SelectItem value="coding-task">
                    <span className="flex items-center gap-2">
                      <Code className="w-4 h-4" />
                      Coding Task (Tarea de Código)
                    </span>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* GitHub Challenge */}
            {formData.type === 'github' && (
              <div className="space-y-3 p-4 border rounded-lg bg-muted/30">
                <div className="flex items-center gap-2 text-sm font-medium">
                  <Github className="w-4 h-4" />
                  Configuración GitHub
                </div>
                <div>
                  <Label htmlFor="repo-url">URL del Repositorio *</Label>
                  <Input
                    id="repo-url"
                    value={formData.githubRepoUrl}
                    onChange={(e) => setFormData({ ...formData, githubRepoUrl: e.target.value })}
                    placeholder="https://github.com/tu-org/challenge-repo"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Los usuarios clonarán este repo para resolver el desafío
                  </p>
                </div>
              </div>
            )}

            {/* Coding Task */}
            {formData.type === 'coding-task' && (
              <div className="space-y-3 p-4 border rounded-lg bg-muted/30">
                <div className="flex items-center gap-2 text-sm font-medium">
                  <Code className="w-4 h-4" />
                  Configuración Tarea de Código
                </div>
                <div>
                  <Label htmlFor="instructions">Instrucciones *</Label>
                  <MentionTextarea
                    value={formData.taskInstructions}
                    onChange={(value) => setFormData({ ...formData, taskInstructions: value })}
                    placeholder="Escribe el enunciado completo del reto..."
                    rows={4}
                  />
                </div>
                <div>
                  <Label htmlFor="example">Ejemplo de Código (opcional)</Label>
                  <MentionTextarea
                    value={formData.exampleCode}
                    onChange={(value) => setFormData({ ...formData, exampleCode: value })}
                    placeholder="Puedes incluir un ejemplo base o plantilla..."
                    rows={3}
                  />
                </div>
                <div>
                  <Label htmlFor="output">Output Esperado (opcional)</Label>
                  <MentionTextarea
                    value={formData.expectedOutput}
                    onChange={(value) => setFormData({ ...formData, expectedOutput: value })}
                    placeholder="Describe el resultado esperado..."
                    rows={2}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Vista previa del nivel */}
          <div className="p-4 border rounded-lg bg-muted/30">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Badge className={getLevelColor(formData.level)}>
                  {formData.level === 'easy' && 'Fácil'}
                  {formData.level === 'medium' && 'Medio'}
                  {formData.level === 'hard' && 'Difícil'}
                </Badge>
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <Clock className="w-4 h-4" />
                  ~{formData.estimatedMinutes} min
                </div>
              </div>
              <div className="text-sm text-muted-foreground">
                {formData.type === 'github' ? <Github className="w-5 h-5" /> : <Code className="w-5 h-5" />}
              </div>
            </div>
          </div>

          {/* Botones */}
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button onClick={handleSubmit}>
              <Target className="w-4 h-4 mr-2" />
              {existingChallenge ? 'Guardar Cambios' : 'Crear Desafío'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
