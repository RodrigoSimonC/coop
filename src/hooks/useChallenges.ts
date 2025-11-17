'use client';

import { useState, useCallback } from 'react';
import { Roadmap, TechnicalChallenge, ChallengeSolution, ChallengeLevel, ChallengeType } from '@/types/learning';
import { storageService } from '@/lib/storage-service';
import { cacheService, CacheKeys } from '@/lib/cache-service';
import { toast } from 'sonner';

export function useChallenges() {
  const [roadmaps, setRoadmaps] = useState<Roadmap[]>(() => {
    const cached = cacheService.get<Roadmap[]>(CacheKeys.ROADMAPS);
    if (cached) return cached;
    const data = storageService.getRoadmaps();
    cacheService.set(CacheKeys.ROADMAPS, data);
    return data;
  });

  const createChallenge = useCallback((
    roadmapId: string,
    milestoneId: string,
    challengeData: {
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
    }
  ) => {
    const currentUser = storageService.getCurrentUser();
    const userName = currentUser?.name || 'Usuario Demo';

    const newChallenge: TechnicalChallenge = {
      id: `challenge-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      title: challengeData.title,
      description: challengeData.description,
      objective: challengeData.objective,
      level: challengeData.level,
      estimatedMinutes: challengeData.estimatedMinutes,
      tags: challengeData.tags,
      type: challengeData.type,
      githubRepoUrl: challengeData.githubRepoUrl,
      taskInstructions: challengeData.taskInstructions,
      exampleCode: challengeData.exampleCode,
      expectedOutput: challengeData.expectedOutput,
      solutions: [],
      createdAt: new Date().toISOString(),
      createdBy: userName,
    };

    const updatedRoadmaps = roadmaps.map(roadmap => {
      if (roadmap.id !== roadmapId) return roadmap;

      return {
        ...roadmap,
        milestones: roadmap.milestones.map(milestone => {
          if (milestone.id !== milestoneId) return milestone;
          return {
            ...milestone,
            challenge: newChallenge,
          };
        }),
      };
    });

    setRoadmaps(updatedRoadmaps);
    storageService.saveRoadmaps(updatedRoadmaps);
    cacheService.invalidate(CacheKeys.ROADMAPS);
    cacheService.invalidatePattern(/^roadmaps:/);

    toast.success('Desafío técnico creado exitosamente');
    return true;
  }, [roadmaps]);

  const submitSolution = useCallback((
    roadmapId: string,
    milestoneId: string,
    challengeId: string,
    solutionData: {
      githubUrl?: string;
      commitHash?: string;
      branch?: string;
      description?: string;
      fileUrl?: string;
      code?: string;
    }
  ) => {
    const currentUser = storageService.getCurrentUser();
    const userName = currentUser?.name || 'Usuario Demo';
    const userId = currentUser?.id || 'demo-user';

    const newSolution: ChallengeSolution = {
      id: `solution-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      userId,
      userName,
      submittedAt: new Date().toISOString(),
      githubUrl: solutionData.githubUrl,
      commitHash: solutionData.commitHash,
      branch: solutionData.branch,
      description: solutionData.description,
      fileUrl: solutionData.fileUrl,
      code: solutionData.code,
      status: 'pending',
    };

    const updatedRoadmaps = roadmaps.map(roadmap => {
      if (roadmap.id !== roadmapId) return roadmap;

      return {
        ...roadmap,
        milestones: roadmap.milestones.map(milestone => {
          if (milestone.id !== milestoneId) return milestone;
          if (!milestone.challenge || milestone.challenge.id !== challengeId) return milestone;

          return {
            ...milestone,
            challenge: {
              ...milestone.challenge,
              solutions: [...milestone.challenge.solutions, newSolution],
            },
          };
        }),
      };
    });

    setRoadmaps(updatedRoadmaps);
    storageService.saveRoadmaps(updatedRoadmaps);
    cacheService.invalidate(CacheKeys.ROADMAPS);
    cacheService.invalidatePattern(/^roadmaps:/);

    toast.success('¡Solución enviada! El equipo podrá revisarla pronto');
    return true;
  }, [roadmaps]);

  const rateSolution = useCallback((
    roadmapId: string,
    milestoneId: string,
    challengeId: string,
    solutionId: string,
    rating: number
  ) => {
    const updatedRoadmaps = roadmaps.map(roadmap => {
      if (roadmap.id !== roadmapId) return roadmap;

      return {
        ...roadmap,
        milestones: roadmap.milestones.map(milestone => {
          if (milestone.id !== milestoneId) return milestone;
          if (!milestone.challenge || milestone.challenge.id !== challengeId) return milestone;

          return {
            ...milestone,
            challenge: {
              ...milestone.challenge,
              solutions: milestone.challenge.solutions.map(solution => {
                if (solution.id !== solutionId) return solution;
                return {
                  ...solution,
                  rating,
                  status: 'reviewed' as const,
                };
              }),
            },
          };
        }),
      };
    });

    setRoadmaps(updatedRoadmaps);
    storageService.saveRoadmaps(updatedRoadmaps);
    cacheService.invalidate(CacheKeys.ROADMAPS);
    cacheService.invalidatePattern(/^roadmaps:/);

    toast.success(`Solución calificada con ${rating} estrella${rating !== 1 ? 's' : ''}`);
  }, [roadmaps]);

  const reviewSolution = useCallback((
    roadmapId: string,
    milestoneId: string,
    challengeId: string,
    solutionId: string,
    comments: string
  ) => {
    const updatedRoadmaps = roadmaps.map(roadmap => {
      if (roadmap.id !== roadmapId) return roadmap;

      return {
        ...roadmap,
        milestones: roadmap.milestones.map(milestone => {
          if (milestone.id !== milestoneId) return milestone;
          if (!milestone.challenge || milestone.challenge.id !== challengeId) return milestone;

          return {
            ...milestone,
            challenge: {
              ...milestone.challenge,
              solutions: milestone.challenge.solutions.map(solution => {
                if (solution.id !== solutionId) return solution;
                return {
                  ...solution,
                  reviewerComments: comments,
                  status: 'reviewed' as const,
                };
              }),
            },
          };
        }),
      };
    });

    setRoadmaps(updatedRoadmaps);
    storageService.saveRoadmaps(updatedRoadmaps);
    cacheService.invalidate(CacheKeys.ROADMAPS);
    cacheService.invalidatePattern(/^roadmaps:/);

    toast.success('Comentario de revisión agregado');
  }, [roadmaps]);

  const deleteChallenge = useCallback((
    roadmapId: string,
    milestoneId: string
  ) => {
    const updatedRoadmaps = roadmaps.map(roadmap => {
      if (roadmap.id !== roadmapId) return roadmap;

      return {
        ...roadmap,
        milestones: roadmap.milestones.map(milestone => {
          if (milestone.id !== milestoneId) return milestone;
          return {
            ...milestone,
            challenge: undefined,
          };
        }),
      };
    });

    setRoadmaps(updatedRoadmaps);
    storageService.saveRoadmaps(updatedRoadmaps);
    cacheService.invalidate(CacheKeys.ROADMAPS);
    cacheService.invalidatePattern(/^roadmaps:/);

    toast.success('Desafío eliminado');
  }, [roadmaps]);

  return {
    roadmaps,
    createChallenge,
    submitSolution,
    rateSolution,
    reviewSolution,
    deleteChallenge,
  };
}
