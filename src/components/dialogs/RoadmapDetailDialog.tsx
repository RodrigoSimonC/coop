'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Trash2, Plus, Clock, Target, BookOpen, ExternalLink } from 'lucide-react';
import { Roadmap, RoadmapResource } from '@/types/learning';
import { AddMilestoneDialog } from './AddMilestoneDialog';

interface RoadmapDetailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  roadmap: Roadmap | null;
  onToggleMilestone: (milestoneId: string) => void;
  onAddMilestone?: (milestone: {
    title: string;
    description: string;
    estimatedHours: number;
    skills: string[];
    resources: RoadmapResource[];
  }) => void;
  onDelete?: () => void;
}

export function RoadmapDetailDialog({
  open,
  onOpenChange,
  roadmap,
  onToggleMilestone,
  onAddMilestone,
  onDelete,
}: RoadmapDetailDialogProps) {
  const [showAddMilestone, setShowAddMilestone] = useState(false);

  if (!roadmap) return null;

  // Valores por defecto para roadmaps antiguos
  const milestones = roadmap.milestones || [];
  const prerequisites = roadmap.prerequisites || [];
  const goals = roadmap.goals || [];
  const tags = roadmap.tags || [];

  const completedMilestones = milestones.filter(m => m.completed).length;
  const totalHours = milestones.reduce((sum, m) => sum + (m.estimatedHours || 0), 0);
  const completedHours = milestones.filter(m => m.completed).reduce((sum, m) => sum + (m.estimatedHours || 0), 0);

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-[90vw] max-h-[95vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl">{roadmap.title}</DialogTitle>
            <DialogDescription className="mt-2">{roadmap.description}</DialogDescription>
          </DialogHeader>

          <div className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <div className="p-3 border rounded-lg">
                <div className="flex items-center gap-2 text-muted-foreground mb-1">
                  <Target className="w-4 h-4" />
                  <span className="text-xs">Progreso</span>
                </div>
                <p className="text-2xl font-bold">{completedMilestones}/{milestones.length}</p>
              </div>
              
              <div className="p-3 border rounded-lg">
                <div className="flex items-center gap-2 text-muted-foreground mb-1">
                  <Clock className="w-4 h-4" />
                  <span className="text-xs">Horas</span>
                </div>
                <p className="text-2xl font-bold">{completedHours}/{totalHours}h</p>
              </div>

              {roadmap.estimatedWeeks && (
                <div className="p-3 border rounded-lg">
                  <div className="flex items-center gap-2 text-muted-foreground mb-1">
                    <BookOpen className="w-4 h-4" />
                    <span className="text-xs">Duración</span>
                  </div>
                  <p className="text-2xl font-bold">{roadmap.estimatedWeeks} sem</p>
                </div>
              )}
            </div>

            {/* Prerequisites */}
            {prerequisites.length > 0 && (
              <div>
                <h4 className="font-semibold mb-2 flex items-center gap-2">
                  <BookOpen className="w-4 h-4" />
                  Prerequisitos
                </h4>
                <div className="flex flex-wrap gap-2">
                  {prerequisites.map((prereq, i) => (
                    <Badge key={i} variant="outline">{prereq}</Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Goals */}
            {goals.length > 0 && (
              <div>
                <h4 className="font-semibold mb-2 flex items-center gap-2">
                  <Target className="w-4 h-4" />
                  Objetivos de Aprendizaje
                </h4>
                <ul className="space-y-1">
                  {goals.map((goal, i) => (
                    <li key={i} className="text-sm flex items-start gap-2">
                      <span className="text-primary mt-0.5">✓</span>
                      <span>{goal}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Tags */}
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {tags.map((tag, i) => (
                  <Badge key={i} variant="secondary">#{tag}</Badge>
                ))}
              </div>
            )}

            {/* Milestones */}
            <div className="border-t pt-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-semibold">Hitos ({milestones.length})</h4>
                {onAddMilestone && (
                  <Button size="sm" variant="outline" onClick={() => setShowAddMilestone(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Agregar Hito
                  </Button>
                )}
              </div>
              
              <div className="space-y-3">
                {milestones.sort((a, b) => (a.order || 0) - (b.order || 0)).map((milestone, index) => (
                  <div key={milestone.id} className="border rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <input
                        type="checkbox"
                        checked={milestone.completed}
                        onChange={() => onToggleMilestone(milestone.id)}
                        className="mt-1"
                      />
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="font-medium">
                            {index + 1}. {milestone.title}
                          </span>
                          {milestone.completed && <Badge variant="secondary" className="text-xs">✓</Badge>}
                          {milestone.estimatedHours && (
                            <Badge variant="outline" className="text-xs">
                              <Clock className="w-3 h-3 mr-1" />
                              {milestone.estimatedHours}h
                            </Badge>
                          )}
                        </div>
                        
                        {milestone.description && (
                          <p className="text-sm text-muted-foreground mb-2">{milestone.description}</p>
                        )}

                        {milestone.skills && milestone.skills.length > 0 && (
                          <div className="flex flex-wrap gap-1 mb-2">
                            {milestone.skills.map((skill, i) => (
                              <Badge key={i} variant="secondary" className="text-xs">{skill}</Badge>
                            ))}
                          </div>
                        )}

                        {milestone.resources && milestone.resources.length > 0 && (
                          <div className="mt-2 space-y-1">
                            <p className="text-xs font-medium text-muted-foreground">Recursos:</p>
                            {milestone.resources.map((resource) => (
                              <div key={resource.id} className="flex items-center gap-2 text-sm">
                                <Badge variant="outline" className="text-xs">{resource.type}</Badge>
                                {resource.url ? (
                                  <a 
                                    href={resource.url} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="text-primary hover:underline flex items-center gap-1"
                                  >
                                    {resource.title}
                                    <ExternalLink className="w-3 h-3" />
                                  </a>
                                ) : (
                                  <span>{resource.title}</span>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer */}
            <div className="text-sm text-muted-foreground border-t pt-4">
              Por {roadmap.author} • {new Date(roadmap.createdAt).toLocaleDateString()}
            </div>
          </div>

          {onDelete && (
            <DialogFooter className="border-t pt-4">
              <Button
                variant="destructive"
                onClick={() => {
                  if (confirm('¿Estás seguro de que quieres eliminar este roadmap?')) {
                    onDelete();
                    onOpenChange(false);
                  }
                }}
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Eliminar Roadmap
              </Button>
            </DialogFooter>
          )}
        </DialogContent>
      </Dialog>

      {onAddMilestone && (
        <AddMilestoneDialog
          open={showAddMilestone}
          onOpenChange={setShowAddMilestone}
          onAddMilestone={onAddMilestone}
        />
      )}
    </>
  );
}
