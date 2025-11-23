'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { MentionTextarea } from '@/components/MentionTextarea';
import { MentionText } from '@/components/MentionText';
import { 
  Target, Clock, Github, Code, ExternalLink, Upload, 
  GitBranch, GitCommit, Star, Send, User, CheckCircle2,
  MessageSquare, ChevronDown, ChevronUp, Trash2, Edit
} from 'lucide-react';
import { TechnicalChallenge, ChallengeSolution, ChallengeLevel } from '@/types/learning';
import { getCurrentUser } from '@/lib/auth-service';

interface ChallengeDetailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  challenge: TechnicalChallenge;
  onSubmitSolution: (solution: {
    githubUrl?: string;
    commitHash?: string;
    branch?: string;
    description?: string;
    fileUrl?: string;
    code?: string;
  }) => void;
  onRateSolution: (solutionId: string, rating: number) => void;
  onReviewSolution: (solutionId: string, comments: string) => void;
  onEdit?: () => void;
  onDelete?: () => void;
  creatorUsername: string; // Username del creador del roadmap
}

export function ChallengeDetailDialog({
  open,
  onOpenChange,
  challenge,
  onSubmitSolution,
  onRateSolution,
  onReviewSolution,
  onEdit,
  onDelete,
  creatorUsername,
}: ChallengeDetailDialogProps) {
  const [showSolutions, setShowSolutions] = useState(false);
  const [submitForm, setSubmitForm] = useState({
    githubUrl: '',
    commitHash: '',
    branch: '',
    description: '',
    fileUrl: '',
    code: '',
  });
  const [reviewForm, setReviewForm] = useState<{[key: string]: string}>({});
  const [expandedSolution, setExpandedSolution] = useState<string | null>(null);

  const getLevelColor = (level: ChallengeLevel) => {
    switch (level) {
      case 'easy': return 'bg-green-500/10 text-green-500 border-green-500/20';
      case 'medium': return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
      case 'hard': return 'bg-red-500/10 text-red-500 border-red-500/20';
    }
  };

  const getLevelLabel = (level: ChallengeLevel) => {
    switch (level) {
      case 'easy': return 'Fácil';
      case 'medium': return 'Medio';
      case 'hard': return 'Difícil';
    }
  };

  const handleSubmitSolution = () => {
    if (challenge.type === 'github' && !submitForm.githubUrl) {
      return;
    }

    onSubmitSolution({
      githubUrl: submitForm.githubUrl || undefined,
      commitHash: submitForm.commitHash || undefined,
      branch: submitForm.branch || undefined,
      description: submitForm.description || undefined,
      fileUrl: submitForm.fileUrl || undefined,
      code: submitForm.code || undefined,
    });

    setSubmitForm({
      githubUrl: '',
      commitHash: '',
      branch: '',
      description: '',
      fileUrl: '',
      code: '',
    });
  };

  const handleReviewSubmit = (solutionId: string) => {
    const comments = reviewForm[solutionId];
    if (comments) {
      onReviewSolution(solutionId, comments);
      setReviewForm({ ...reviewForm, [solutionId]: '' });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="flex items-center gap-3">
              <Target className="w-6 h-6 text-primary" />
              {challenge.title}
            </DialogTitle>
            <div className="flex gap-2">
              {onEdit && getCurrentUser()?.username === creatorUsername && (
                <Button variant="outline" size="sm" onClick={onEdit}>
                  <Edit className="w-4 h-4 mr-2" />
                  Editar
                </Button>
              )}
              {onDelete && getCurrentUser()?.username === creatorUsername && (
                <Button 
                  variant="destructive" 
                  size="sm" 
                  onClick={() => {
                    if (confirm('¿Estás seguro de eliminar este desafío? Se perderán todas las soluciones.')) {
                      onDelete();
                      onOpenChange(false);
                    }
                  }}
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Eliminar
                </Button>
              )}
            </div>
          </div>
        </DialogHeader>

        <div className="flex items-center gap-3 -mt-2 mb-4">
          <Badge className={getLevelColor(challenge.level)}>
            {getLevelLabel(challenge.level)}
          </Badge>
          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            <Clock className="w-4 h-4" />
            ~{challenge.estimatedMinutes} min
          </div>
          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            {challenge.type === 'github' ? (
              <>
                <Github className="w-4 h-4" />
                GitHub Challenge
              </>
            ) : (
              <>
                <Code className="w-4 h-4" />
                Coding Task
              </>
            )}
          </div>
        </div>

        <div className="space-y-6">
          {/* Descripción del challenge */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Descripción</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <MentionText text={challenge.description} />
              </div>
              <div className="p-3 bg-primary/5 border-l-4 border-primary rounded">
                <div className="text-sm font-medium mb-1">🎯 Objetivo</div>
                <p className="text-sm">{challenge.objective}</p>
              </div>
              {challenge.tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {challenge.tags.map(tag => (
                    <Badge key={tag} variant="outline">
                      {tag}
                    </Badge>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* GitHub Challenge */}
          {challenge.type === 'github' && challenge.githubRepoUrl && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Github className="w-5 h-5" />
                  Repositorio del Desafío
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="p-4 bg-muted/30 rounded-lg border">
                    <code className="text-sm break-all">{challenge.githubRepoUrl}</code>
                  </div>
                  <Button asChild variant="outline" className="w-full">
                    <a href={challenge.githubRepoUrl} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="w-4 h-4 mr-2" />
                      Ver Repositorio en GitHub
                    </a>
                  </Button>
                  <div className="text-sm text-muted-foreground space-y-1">
                    <p>📋 Pasos para resolver:</p>
                    <ol className="list-decimal list-inside space-y-1 ml-2">
                      <li>Clona el repositorio</li>
                      <li>Lee el README.md del proyecto</li>
                      <li>Completa el desafío</li>
                      <li>Sube tu solución (commit/branch/fork)</li>
                      <li>Envía tu solución abajo</li>
                    </ol>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Coding Task */}
          {challenge.type === 'coding-task' && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Code className="w-5 h-5" />
                  Instrucciones
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {challenge.taskInstructions && (
                  <div className="p-4 bg-muted/30 rounded-lg border">
                    <MentionText text={challenge.taskInstructions} />
                  </div>
                )}
                {challenge.exampleCode && (
                  <div>
                    <Label className="text-sm font-medium mb-2 block">Ejemplo de Código</Label>
                    <pre className="p-4 bg-muted/50 rounded-lg border text-sm overflow-x-auto">
                      <code>{challenge.exampleCode}</code>
                    </pre>
                  </div>
                )}
                {challenge.expectedOutput && (
                  <div>
                    <Label className="text-sm font-medium mb-2 block">Output Esperado</Label>
                    <div className="p-4 bg-muted/30 rounded-lg border">
                      <MentionText text={challenge.expectedOutput} />
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Formulario de envío de solución */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Send className="w-5 h-5" />
                Enviar tu Solución
              </CardTitle>
              <CardDescription>
                Comparte tu solución con el equipo
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {challenge.type === 'github' && (
                <>
                  <div>
                    <Label htmlFor="github-url">URL de GitHub *</Label>
                    <Input
                      id="github-url"
                      value={submitForm.githubUrl}
                      onChange={(e) => setSubmitForm({ ...submitForm, githubUrl: e.target.value })}
                      placeholder="https://github.com/usuario/repo o link al commit"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="commit">Commit Hash (opcional)</Label>
                      <div className="flex items-center gap-2">
                        <GitCommit className="w-4 h-4 text-muted-foreground" />
                        <Input
                          id="commit"
                          value={submitForm.commitHash}
                          onChange={(e) => setSubmitForm({ ...submitForm, commitHash: e.target.value })}
                          placeholder="abc123def..."
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="branch">Branch (opcional)</Label>
                      <div className="flex items-center gap-2">
                        <GitBranch className="w-4 h-4 text-muted-foreground" />
                        <Input
                          id="branch"
                          value={submitForm.branch}
                          onChange={(e) => setSubmitForm({ ...submitForm, branch: e.target.value })}
                          placeholder="main, develop..."
                        />
                      </div>
                    </div>
                  </div>
                </>
              )}

              {challenge.type === 'coding-task' && (
                <>
                  <div>
                    <Label htmlFor="file-url">URL del Archivo/ZIP (opcional)</Label>
                    <Input
                      id="file-url"
                      value={submitForm.fileUrl}
                      onChange={(e) => setSubmitForm({ ...submitForm, fileUrl: e.target.value })}
                      placeholder="https://drive.google.com/... o Dropbox"
                    />
                  </div>
                  <div>
                    <Label htmlFor="code">Código de Solución (opcional)</Label>
                    <MentionTextarea
                      value={submitForm.code}
                      onChange={(value) => setSubmitForm({ ...submitForm, code: value })}
                      placeholder="Pega tu código aquí..."
                      rows={6}
                    />
                  </div>
                </>
              )}

              <div>
                <Label htmlFor="description">Descripción de tu Solución</Label>
                <MentionTextarea
                  value={submitForm.description}
                  onChange={(value) => setSubmitForm({ ...submitForm, description: value })}
                  placeholder="Explica tu enfoque, decisiones técnicas, dificultades..."
                  rows={3}
                />
              </div>

              <Button onClick={handleSubmitSolution} className="w-full">
                <Upload className="w-4 h-4 mr-2" />
                Enviar Solución
              </Button>
            </CardContent>
          </Card>

          {/* Soluciones enviadas */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg flex items-center gap-2">
                  <MessageSquare className="w-5 h-5" />
                  Soluciones Enviadas ({challenge.solutions.length})
                </CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowSolutions(!showSolutions)}
                >
                  {showSolutions ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </Button>
              </div>
            </CardHeader>
            {showSolutions && (
              <CardContent className="space-y-4">
                {challenge.solutions.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-6">
                    Aún no hay soluciones. ¡Sé el primero en resolver este desafío!
                  </p>
                ) : (
                  challenge.solutions.map(solution => (
                    <Card key={solution.id} className="border-2">
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <User className="w-5 h-5 text-muted-foreground" />
                            <div>
                              <div className="font-medium">{solution.userName}</div>
                              <div className="text-xs text-muted-foreground">
                                {new Date(solution.submittedAt).toLocaleDateString('es', {
                                  day: 'numeric',
                                  month: 'short',
                                  year: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant={solution.status === 'completed' ? 'default' : 'secondary'}>
                              {solution.status === 'completed' && <CheckCircle2 className="w-3 h-3 mr-1" />}
                              {solution.status === 'pending' && 'Pendiente'}
                              {solution.status === 'completed' && 'Completado'}
                              {solution.status === 'reviewed' && 'Revisado'}
                            </Badge>
                            {solution.rating && (
                              <div className="flex items-center gap-1">
                                {[...Array(5)].map((_, i) => (
                                  <Star
                                    key={i}
                                    className={`w-4 h-4 ${i < solution.rating! ? 'fill-yellow-500 text-yellow-500' : 'text-muted-foreground'}`}
                                  />
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        {solution.githubUrl && (
                          <div>
                            <Label className="text-xs">GitHub</Label>
                            <a
                              href={solution.githubUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-2 text-sm text-primary hover:underline"
                            >
                              <ExternalLink className="w-4 h-4" />
                              {solution.githubUrl}
                            </a>
                            {solution.commitHash && (
                              <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                                <GitCommit className="w-3 h-3" />
                                {solution.commitHash}
                              </div>
                            )}
                            {solution.branch && (
                              <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                                <GitBranch className="w-3 h-3" />
                                {solution.branch}
                              </div>
                            )}
                          </div>
                        )}

                        {solution.fileUrl && (
                          <div>
                            <Label className="text-xs">Archivo</Label>
                            <a
                              href={solution.fileUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-2 text-sm text-primary hover:underline"
                            >
                              <ExternalLink className="w-4 h-4" />
                              Ver archivo
                            </a>
                          </div>
                        )}

                        {solution.description && (
                          <div>
                            <Label className="text-xs">Descripción</Label>
                            <div className="text-sm mt-1">
                              <MentionText text={solution.description} />
                            </div>
                          </div>
                        )}

                        {solution.code && (
                          <div>
                            <div className="flex items-center justify-between mb-2">
                              <Label className="text-xs">Código</Label>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setExpandedSolution(expandedSolution === solution.id ? null : solution.id)}
                              >
                                {expandedSolution === solution.id ? 'Ocultar' : 'Ver código'}
                              </Button>
                            </div>
                            {expandedSolution === solution.id && (
                              <pre className="p-3 bg-muted/50 rounded text-xs overflow-x-auto max-h-60">
                                <code>{solution.code}</code>
                              </pre>
                            )}
                          </div>
                        )}

                        {solution.reviewerComments && (
                          <div className="p-3 bg-primary/5 border-l-4 border-primary rounded">
                            <Label className="text-xs">Comentarios de Revisión</Label>
                            <div className="text-sm mt-1">
                              <MentionText text={solution.reviewerComments} />
                            </div>
                          </div>
                        )}

                        {/* Rating */}
                        {!solution.rating && (
                          <div className="pt-3 border-t">
                            <Label className="text-xs mb-2 block">Calificar Solución</Label>
                            <div className="flex gap-1">
                              {[1, 2, 3, 4, 5].map(rating => (
                                <Star
                                  key={rating}
                                  className="w-5 h-5 cursor-pointer hover:fill-yellow-500 hover:text-yellow-500 transition-colors"
                                  onClick={() => onRateSolution(solution.id, rating)}
                                />
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Review */}
                        <div className="pt-3 border-t">
                          <Label className="text-xs mb-2 block">Agregar Comentario</Label>
                          <div className="flex gap-2">
                            <MentionTextarea
                              value={reviewForm[solution.id] || ''}
                              onChange={(value) => setReviewForm({ ...reviewForm, [solution.id]: value })}
                              placeholder="Deja tu feedback..."
                              rows={2}
                            />
                            <Button
                              size="sm"
                              onClick={() => handleReviewSubmit(solution.id)}
                              disabled={!reviewForm[solution.id]}
                            >
                              <Send className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </CardContent>
            )}
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
}
