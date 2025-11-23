'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Trash2, Plus, Clock, Target, BookOpen, ExternalLink, MessageSquare, Eye, Trophy, Zap, Edit, Edit2, Play, MessageCircle } from 'lucide-react';
import { Roadmap, RoadmapResource, TechnicalChallenge } from '@/types/learning';
import { AddMilestoneDialog } from './AddMilestoneDialog';
import { CreateChallengeDialog } from './CreateChallengeDialog';
import { ChallengeDetailDialog } from './ChallengeDetailDialog';
import { getCurrentUser } from '@/lib/auth-service';
import { addTimestampToYouTubeUrl, formatVideoDuration, isYouTubeUrl } from '@/lib/video-utils';
import { useUserProgress } from '@/hooks/useUserProgress';
import { useRoadmapFollowers } from '@/hooks/useRoadmapFollowers';
import { Users } from 'lucide-react';
import { CommentsSection } from '@/components/learning/CommentsSection';
import { CommentsButton } from '@/components/learning/CommentsButton';

interface RoadmapDetailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  roadmap: Roadmap | null;
  onToggleMilestone?: (milestoneId: string) => void; // Ahora es opcional, se usa el hook
  onAddMilestone?: (milestone: {
    title: string;
    description: string;
    estimatedHours: number;
    skills: string[];
    resources: RoadmapResource[];
  }) => void;
  onAskQuestion?: (milestoneId: string, milestoneTitle: string) => void;
  onViewQuestions?: (milestoneId: string) => void;
  onDelete?: () => void;
  onCreateChallenge?: (milestoneId: string, challengeData: any) => void;
  onUpdateChallenge?: (milestoneId: string, challengeData: any) => void;
  onDeleteChallenge?: (milestoneId: string) => void;
  onSubmitSolution?: (milestoneId: string, challengeId: string, solutionData: any) => void;
  onRateSolution?: (milestoneId: string, challengeId: string, solutionId: string, rating: number) => void;
  onReviewSolution?: (milestoneId: string, challengeId: string, solutionId: string, comments: string) => void;
  onEditRoadmap?: () => void;
  onEditMilestone?: (milestoneId: string) => void;
  onDeleteMilestone?: (milestoneId: string) => void;
}

export function RoadmapDetailDialog({
  open,
  onOpenChange,
  roadmap,
  onToggleMilestone,
  onAddMilestone,
  onAskQuestion,
  onViewQuestions,
  onDelete,
  onCreateChallenge,
  onUpdateChallenge,
  onDeleteChallenge,
  onSubmitSolution,
  onRateSolution,
  onReviewSolution,
  onEditRoadmap,
  onEditMilestone,
  onDeleteMilestone,
}: RoadmapDetailDialogProps) {
  const [showAddMilestone, setShowAddMilestone] = useState(false);
  const [showCreateChallenge, setShowCreateChallenge] = useState(false);
  const [selectedMilestoneForChallenge, setSelectedMilestoneForChallenge] = useState<string | null>(null);
  const [selectedChallenge, setSelectedChallenge] = useState<{milestoneId: string, challenge: TechnicalChallenge} | null>(null);
  const [editingChallenge, setEditingChallenge] = useState<{milestoneId: string, challenge: TechnicalChallenge} | null>(null);
  const [openComments, setOpenComments] = useState<{[key: string]: boolean}>({});

  // 🔥 Hook de progreso individual del usuario
  const currentUser = getCurrentUser();
  const totalMilestones = (roadmap?.milestones || []).length;
  
  const userProgress = useUserProgress(
    currentUser?.id || null,
    roadmap?.id || null
  );

  // 🔥 Hook de seguidores con progreso
  const roadmapFollowers = useRoadmapFollowers(
    currentUser?.id || null,
    roadmap?.id || null,
    totalMilestones
  );

  if (!roadmap) return null;

  const handleToggleFollow = async () => {
    if (!currentUser) {
      console.log('❌ No hay usuario logueado');
      return;
    }
    console.log('🔄 Toggle follow:', { userId: currentUser.id, username: currentUser.username, roadmapId: roadmap.id, isCurrentlyFollowing: roadmapFollowers.isFollowing });
    await roadmapFollowers.toggleFollow(currentUser.username);
  };

  // Valores por defecto para roadmaps antiguos
  const milestones = roadmap.milestones || [];
  const prerequisites: string[] = Array.isArray(roadmap.prerequisites) 
    ? roadmap.prerequisites 
    : (typeof roadmap.prerequisites === 'string' 
      ? (roadmap.prerequisites as string).split(',').map((p: string) => p.trim()).filter(Boolean)
      : []);
  const goals: string[] = Array.isArray(roadmap.goals)
    ? roadmap.goals
    : (typeof roadmap.goals === 'string'
      ? (roadmap.goals as string).split(',').map((g: string) => g.trim()).filter(Boolean)
      : []);
  const tags: string[] = Array.isArray(roadmap.tags)
    ? roadmap.tags
    : (typeof roadmap.tags === 'string'
      ? (roadmap.tags as string).split(',').map((t: string) => t.trim()).filter(Boolean)
      : []);

  // 🔥 Usar progreso del usuario en lugar de roadmap.milestones[].completed
  const completedMilestones = userProgress.getCompletedCount();
  const totalHours = milestones.reduce((sum, m) => sum + (m.estimatedHours || 0), 0);
  const completedHours = milestones
    .filter(m => userProgress.isCompleted(m.id))
    .reduce((sum, m) => sum + (m.estimatedHours || 0), 0);

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-[90vw] max-h-[95vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <DialogTitle className="text-2xl">{roadmap.title}</DialogTitle>
                <DialogDescription className="mt-2">{roadmap.description}</DialogDescription>
              </div>
              {onEditRoadmap && getCurrentUser()?.username === roadmap.author && (
                <Button variant="outline" size="sm" onClick={onEditRoadmap}>
                  <Edit className="w-4 h-4 mr-2" />
                  Editar Roadmap
                </Button>
              )}
            </div>
          </DialogHeader>

          <div className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <div className="p-3 border rounded-lg">
                <div className="flex items-center gap-2 text-muted-foreground mb-1">
                  <Target className="w-4 h-4" />
                  <span className="text-xs">Tu Progreso</span>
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

            {/* Botón de Seguir/Dejar de Seguir */}
            <div className="flex justify-end">
              <Button
                variant={roadmapFollowers.isFollowing ? "outline" : "default"}
                onClick={handleToggleFollow}
                disabled={!currentUser}
              >
                {roadmapFollowers.isFollowing ? 'Dejar de Seguir' : 'Seguir Roadmap'}
              </Button>
            </div>

            {/* Seguidores con Progreso */}
            {roadmapFollowers.followersWithProgress.length > 0 && (
              <div className="border rounded-lg p-4 bg-muted/30">
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  Seguidores ({roadmapFollowers.followersCount})
                </h4>
                <div className="space-y-2">
                  {roadmapFollowers.followersWithProgress.map((follower) => (
                    <div
                      key={follower.userId}
                      className={`flex items-center justify-between p-2 rounded-md ${
                        follower.userId === currentUser?.id
                          ? 'bg-primary/10 border border-primary/30'
                          : 'bg-background/50'
                      }`}
                    >
                      <div className="flex items-center gap-3 flex-1">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white font-bold text-sm">
                          {follower.username[0].toUpperCase()}
                        </div>
                        <div className="flex-1">
                          <p className="font-medium text-sm">{follower.username}</p>
                          <p className="text-xs text-muted-foreground">
                            {follower.completedCount}/{follower.totalMilestones} completados ({follower.percentage}%)
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge 
                          variant={follower.percentage === 100 ? "default" : "outline"}
                          className={
                            follower.percentage === 100 
                              ? "bg-green-500" 
                              : follower.percentage >= 50 
                              ? "border-blue-500 text-blue-600"
                              : "border-gray-400"
                          }
                        >
                          {follower.percentage}%
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Prerequisites */}
            {prerequisites.length > 0 && (
              <div>
                <h4 className="font-semibold mb-2 flex items-center gap-2">
                  <BookOpen className="w-4 h-4" />
                  Prerequisitos
                </h4>
                <div className="flex flex-wrap gap-2">
                  {prerequisites.map((prereq: string, i: number) => (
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
                  {goals.map((goal: string, i: number) => (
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
                {tags.map((tag: string, i: number) => (
                  <Badge key={i} variant="secondary">#{tag}</Badge>
                ))}
              </div>
            )}

            {/* Milestones - Visualización Gráfica */}
            <div className="border-t pt-4">
              <div className="flex items-center justify-between mb-6">
                <h4 className="font-semibold text-lg">Ruta de Aprendizaje ({milestones.length} Hitos)</h4>
                {onAddMilestone && getCurrentUser()?.username === roadmap.author && (
                  <Button size="sm" variant="outline" onClick={() => setShowAddMilestone(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Agregar Hito
                  </Button>
                )}
              </div>
              
              {/* Timeline gráfica vertical */}
              <div className="relative">
                {milestones.sort((a, b) => (a.order || 0) - (b.order || 0)).map((milestone, index) => (
                  <div key={milestone.id} className="relative flex gap-6 pb-8 last:pb-0">
                    {/* Línea vertical conectora */}
                    {index < milestones.length - 1 && (
                      <div className="absolute left-6 top-12 bottom-0 w-0.5 bg-border" />
                    )}
                    
                    {/* Nodo circular con número */}
                    <div className="relative flex flex-col items-center gap-2 z-10">
                      <div className={`
                        w-12 h-12 rounded-full border-4 flex items-center justify-center font-bold text-lg
                        transition-all duration-300
                        ${userProgress.isCompleted(milestone.id)
                          ? 'bg-primary text-primary-foreground border-primary shadow-lg scale-110' 
                          : 'bg-background border-border hover:border-primary/50'
                        }
                      `}>
                        {userProgress.isCompleted(milestone.id) ? '✓' : index + 1}
                      </div>
                      <input
                        type="checkbox"
                        checked={userProgress.isCompleted(milestone.id)}
                        onChange={() => userProgress.toggleMilestone(milestone.id)}
                        className="cursor-pointer w-5 h-5"
                        title={userProgress.isCompleted(milestone.id) ? 'Marcar como pendiente' : 'Marcar como completado'}
                      />
                    </div>

                    {/* Contenido del milestone */}
                    <div className={`
                      flex-1 border rounded-xl p-5 transition-all duration-300
                      ${userProgress.isCompleted(milestone.id)
                        ? 'bg-primary/5 border-primary/30 shadow-md' 
                        : 'bg-card hover:shadow-lg hover:border-primary/20'
                      }
                    `}>
                      <div className="flex items-start justify-between gap-4 mb-3">
                        <div className="flex-1">
                          <h5 className="font-semibold text-lg mb-2">{milestone.title}</h5>
                          <div className="flex flex-wrap gap-2">
                            {onAskQuestion && (
                              <Button
                                size="sm"
                                variant="outline"
                                className="gap-2"
                                onClick={() => onAskQuestion(milestone.id, milestone.title)}
                              >
                                <MessageSquare className="w-3.5 h-3.5" />
                                Hacer Pregunta
                              </Button>
                            )}
                            {onViewQuestions && (
                              <Button
                                size="sm"
                                variant="outline"
                                className="gap-2"
                                onClick={() => onViewQuestions(milestone.id)}
                              >
                                <Eye className="w-3.5 h-3.5" />
                                Ver Preguntas
                              </Button>
                            )}
                            {milestone.challenge ? (
                              <Button
                                size="sm"
                                variant="default"
                                className="gap-2 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
                                onClick={() => setSelectedChallenge({ milestoneId: milestone.id, challenge: milestone.challenge! })}
                              >
                                <Trophy className="w-3.5 h-3.5" />
                                Ver Desafío
                                {milestone.challenge.solutions.length > 0 && (
                                  <Badge variant="secondary" className="ml-1 px-1.5 py-0 text-xs">
                                    {milestone.challenge.solutions.length}
                                  </Badge>
                                )}
                              </Button>
                            ) : (
                              onCreateChallenge && getCurrentUser()?.username === roadmap.author && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="gap-2 border-dashed"
                                  onClick={() => {
                                    setSelectedMilestoneForChallenge(milestone.id);
                                    setShowCreateChallenge(true);
                                  }}
                                >
                                  <Zap className="w-3.5 h-3.5" />
                                  Crear Desafío
                                </Button>
                              )
                            )}
                            <CommentsButton
                              roadmapId={roadmap.id}
                              milestoneId={milestone.id}
                              isOpen={openComments[milestone.id] || false}
                              onClick={() => setOpenComments(prev => ({
                                ...prev,
                                [milestone.id]: !prev[milestone.id]
                              }))}
                            />
                          </div>
                        </div>
                        <div className="flex gap-2 flex-shrink-0 items-start">
                          {userProgress.isCompleted(milestone.id) && (
                            <Badge className="bg-green-500/10 text-green-600 border-green-500/20">
                              Completado
                            </Badge>
                          )}
                          {milestone.estimatedHours && (
                            <Badge variant="outline" className="gap-1">
                              <Clock className="w-3 h-3" />
                              {milestone.estimatedHours}h
                            </Badge>
                          )}
                          {onEditMilestone && getCurrentUser()?.username === roadmap.author && (
                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-7 w-7"
                              onClick={() => onEditMilestone(milestone.id)}
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </Button>
                          )}
                          {onDeleteMilestone && getCurrentUser()?.username === roadmap.author && (
                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-7 w-7 text-destructive hover:text-destructive"
                              onClick={() => {
                                if (confirm(`¿Eliminar el hito "${milestone.title}"?`)) {
                                  onDeleteMilestone(milestone.id);
                                }
                              }}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          )}
                        </div>
                      </div>
                      
                      {milestone.description && (
                        <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                          {milestone.description}
                        </p>
                      )}

                      {/* Skills */}
                      {milestone.skills && milestone.skills.length > 0 && (
                        <div className="mb-4">
                          <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wide">
                            Habilidades
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {milestone.skills.map((skill, i) => (
                              <Badge 
                                key={i} 
                                variant="secondary" 
                                className="text-xs font-medium px-3 py-1"
                              >
                                {skill}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Resources */}
                      {milestone.resources && milestone.resources.length > 0 && (
                        <div className="bg-muted/30 rounded-lg p-4 space-y-2">
                          <p className="text-xs font-semibold text-muted-foreground mb-3 uppercase tracking-wide flex items-center gap-2">
                            <BookOpen className="w-4 h-4" />
                            Recursos de Estudio ({milestone.resources.length})
                          </p>
                          <div className="space-y-2">
                            {milestone.resources.map((resource) => {
                              const isVideo = resource.type === 'video' && isYouTubeUrl(resource.url || '');
                              const videoUrl = resource.url && resource.videoTimestamp 
                                ? addTimestampToYouTubeUrl(resource.url, resource.videoTimestamp)
                                : resource.url;
                              
                              return (
                                <div 
                                  key={resource.id} 
                                  className="flex items-start gap-3 p-2 rounded-md hover:bg-background/50 transition-colors"
                                >
                                  <Badge 
                                    variant="outline" 
                                    className="text-xs min-w-[90px] justify-center flex-shrink-0"
                                  >
                                    {resource.type}
                                  </Badge>
                                  <div className="flex-1 min-w-0">
                                    {resource.url ? (
                                      <a 
                                        href={videoUrl} 
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                        className="text-sm text-primary hover:underline flex items-center gap-2 font-medium"
                                      >
                                        {isVideo && resource.videoTimestamp && (
                                          <Play className="w-3.5 h-3.5 flex-shrink-0" />
                                        )}
                                        {resource.title}
                                        <ExternalLink className="w-3.5 h-3.5 flex-shrink-0" />
                                      </a>
                                    ) : (
                                      <span className="text-sm font-medium">{resource.title}</span>
                                    )}
                                    {resource.videoTimestamp && (
                                      <div className="flex items-center gap-2 mt-1">
                                        <Badge variant="secondary" className="text-xs">
                                          <Clock className="w-3 h-3 mr-1" />
                                          {formatVideoDuration(resource.videoTimestamp, resource.videoEndTimestamp)}
                                        </Badge>
                                        {resource.isVideoSegment && (
                                          <span className="text-xs text-muted-foreground">
                                            • Segmento de video
                                          </span>
                                        )}
                                      </div>
                                    )}
                                    {resource.description && (
                                      <p className="text-xs text-muted-foreground mt-1">
                                        {resource.description}
                                      </p>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Sección de Comentarios */}
                      {openComments[milestone.id] && (
                        <CommentsSection 
                          roadmapId={roadmap.id} 
                          milestoneId={milestone.id}
                        />
                      )}
                    </div>
                  </div>
                ))}
                
                {milestones.length === 0 && (
                  <div className="text-center py-12 text-muted-foreground">
                    <Target className="w-12 h-12 mx-auto mb-3 opacity-30" />
                    <p>No hay hitos en este roadmap</p>
                    {onAddMilestone && (
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="mt-4"
                        onClick={() => setShowAddMilestone(true)}
                      >
                        Agregar primer hito
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="text-sm text-muted-foreground border-t pt-4">
              Por {roadmap.author} • {new Date(roadmap.createdAt).toLocaleDateString()}
            </div>
          </div>

          {onDelete && getCurrentUser()?.username === roadmap.author && (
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

      {onCreateChallenge && selectedMilestoneForChallenge && (
        <CreateChallengeDialog
          open={showCreateChallenge}
          onOpenChange={setShowCreateChallenge}
          onCreateChallenge={(challengeData) => {
            onCreateChallenge(selectedMilestoneForChallenge, challengeData);
            setSelectedMilestoneForChallenge(null);
          }}
        />
      )}

      {onUpdateChallenge && editingChallenge && (
        <CreateChallengeDialog
          open={!!editingChallenge}
          onOpenChange={(open) => !open && setEditingChallenge(null)}
          existingChallenge={editingChallenge.challenge}
          onCreateChallenge={(challengeData) => {
            onUpdateChallenge(editingChallenge.milestoneId, challengeData);
            setEditingChallenge(null);
          }}
        />
      )}

      {selectedChallenge && (
        <ChallengeDetailDialog
          open={!!selectedChallenge}
          onOpenChange={(open) => !open && setSelectedChallenge(null)}
          challenge={selectedChallenge.challenge}
          creatorUsername={roadmap.author}
          onEdit={onUpdateChallenge ? () => {
            setEditingChallenge(selectedChallenge);
            setSelectedChallenge(null);
          } : undefined}
          onDelete={onDeleteChallenge ? () => {
            onDeleteChallenge(selectedChallenge.milestoneId);
          } : undefined}
          onSubmitSolution={(solutionData) => {
            if (onSubmitSolution) {
              onSubmitSolution(selectedChallenge.milestoneId, selectedChallenge.challenge.id, solutionData);
            }
          }}
          onRateSolution={(solutionId, rating) => {
            if (onRateSolution) {
              onRateSolution(selectedChallenge.milestoneId, selectedChallenge.challenge.id, solutionId, rating);
            }
          }}
          onReviewSolution={(solutionId, comments) => {
            if (onReviewSolution) {
              onReviewSolution(selectedChallenge.milestoneId, selectedChallenge.challenge.id, solutionId, comments);
            }
          }}
        />
      )}
    </>
  );
}
