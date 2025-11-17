'use client';

import { useState, useEffect } from 'react';
import { storageService } from '@/lib/storage-service';
import { Roadmap, TechnicalChallenge, ChallengeSolution, ChallengeLevel, ChallengeType } from '@/types/learning';
import { cacheService, CacheKeys } from '@/lib/cache-service';
import { toast } from 'sonner';

export function useRoadmaps(currentUser: string) {
  const [roadmaps, setRoadmaps] = useState<Roadmap[]>([]);

  useEffect(() => {
    loadRoadmaps();
  }, []);

  const loadRoadmaps = () => {
    setRoadmaps(storageService.getRoadmaps());
  };

  const createRoadmap = (data: {
    title: string;
    description: string;
    categoryId: string;
    subCategoryId?: string;
    estimatedWeeks?: number;
    prerequisites: string;
    goals: string;
    tags: string;
    isPublic: boolean;
  }) => {
    if (!data.title || !data.categoryId) {
      toast.error('Por favor completa los campos requeridos');
      return false;
    }

    const roadmap: Roadmap = {
      id: Date.now().toString(),
      title: data.title,
      description: data.description,
      categoryId: data.categoryId,
      subCategoryId: data.subCategoryId,
      estimatedWeeks: data.estimatedWeeks,
      prerequisites: data.prerequisites.split(',').map(p => p.trim()).filter(Boolean),
      goals: data.goals.split(',').map(g => g.trim()).filter(Boolean),
      tags: data.tags.split(',').map(t => t.trim()).filter(Boolean),
      author: currentUser,
      createdAt: new Date().toISOString(),
      milestones: [],
      isPublic: data.isPublic,
    };

    const updatedRoadmaps = [...roadmaps, roadmap];
    setRoadmaps(updatedRoadmaps);
    storageService.saveRoadmaps(updatedRoadmaps);
    toast.success('Roadmap creado exitosamente');
    return true;
  };

  const toggleMilestone = (roadmapId: string, milestoneId: string) => {
    const updatedRoadmaps = roadmaps.map(r => {
      if (r.id === roadmapId) {
        const existingMilestones = r.milestones || [];
        const updatedMilestones = existingMilestones.map(m =>
          m.id === milestoneId ? { ...m, completed: !m.completed } : m
        );
        return { ...r, milestones: updatedMilestones };
      }
      return r;
    });
    setRoadmaps(updatedRoadmaps);
    storageService.saveRoadmaps(updatedRoadmaps);
    console.log('✅ [useRoadmaps] toggleMilestone - Updated state');
    toast.success('Progreso actualizado');
  };

  const addMilestone = (roadmapId: string, milestoneData: {
    title: string;
    description: string;
    estimatedHours: number;
    skills: string[];
    resources: any[];
  }) => {
    const updatedRoadmaps = roadmaps.map(r => {
      if (r.id === roadmapId) {
        const existingMilestones = r.milestones || [];
        const newMilestone = {
          id: Date.now().toString(),
          title: milestoneData.title,
          description: milestoneData.description,
          estimatedHours: milestoneData.estimatedHours,
          skills: milestoneData.skills,
          resources: milestoneData.resources,
          completed: false,
          order: existingMilestones.length,
        };
        return { ...r, milestones: [...existingMilestones, newMilestone] };
      }
      return r;
    });
    setRoadmaps(updatedRoadmaps);
    storageService.saveRoadmaps(updatedRoadmaps);
    cacheService.invalidate(CacheKeys.ROADMAPS);
    cacheService.invalidatePattern(/^roadmaps:/);
    console.log('✅ [useRoadmaps] addMilestone - Updated state');
    toast.success('Hito agregado exitosamente');
  };

  const updateMilestone = (
    roadmapId: string,
    milestoneId: string,
    milestoneData: {
      title: string;
      description: string;
      estimatedHours: number;
      skills: string[];
      resources: any[];
    }
  ) => {
    const updatedRoadmaps = roadmaps.map(r => {
      if (r.id === roadmapId) {
        return {
          ...r,
          milestones: (r.milestones || []).map(m => {
            if (m.id === milestoneId) {
              return {
                ...m,
                title: milestoneData.title,
                description: milestoneData.description,
                estimatedHours: milestoneData.estimatedHours,
                skills: milestoneData.skills,
                resources: milestoneData.resources,
              };
            }
            return m;
          }),
        };
      }
      return r;
    });
    setRoadmaps(updatedRoadmaps);
    storageService.saveRoadmaps(updatedRoadmaps);
    cacheService.invalidate(CacheKeys.ROADMAPS);
    cacheService.invalidatePattern(/^roadmaps:/);
    toast.success('Hito actualizado exitosamente');
  };

  const deleteMilestone = (roadmapId: string, milestoneId: string) => {
    const updatedRoadmaps = roadmaps.map(r => {
      if (r.id === roadmapId) {
        return {
          ...r,
          milestones: (r.milestones || []).filter(m => m.id !== milestoneId),
        };
      }
      return r;
    });
    setRoadmaps(updatedRoadmaps);
    storageService.saveRoadmaps(updatedRoadmaps);
    cacheService.invalidate(CacheKeys.ROADMAPS);
    cacheService.invalidatePattern(/^roadmaps:/);
    toast.success('Hito eliminado');
  };

  const deleteRoadmap = (roadmapId: string) => {
    const updatedRoadmaps = roadmaps.filter(r => r.id !== roadmapId);
    setRoadmaps(updatedRoadmaps);
    storageService.saveRoadmaps(updatedRoadmaps);
    toast.success('Roadmap eliminado exitosamente');
  };

  const filterRoadmaps = (searchQuery: string, selectedCategory: string) => {
    return roadmaps.filter(r => {
      const matchesSearch =
        r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === 'all' || r.categoryId === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  };

  const createChallenge = (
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
      createdBy: currentUser,
    };

    const updatedRoadmaps = roadmaps.map(roadmap => {
      if (roadmap.id !== roadmapId) return roadmap;
      return {
        ...roadmap,
        milestones: (roadmap.milestones || []).map(milestone => {
          if (milestone.id !== milestoneId) return milestone;
          return { ...milestone, challenge: newChallenge };
        }),
      };
    });

    setRoadmaps(updatedRoadmaps);
    storageService.saveRoadmaps(updatedRoadmaps);
    cacheService.invalidate(CacheKeys.ROADMAPS);
    cacheService.invalidatePattern(/^roadmaps:/);
    toast.success('Desafío técnico creado exitosamente');
  };

  const submitSolution = (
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
    const newSolution: ChallengeSolution = {
      id: `solution-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      userId: 'demo-user',
      userName: currentUser,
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
        milestones: (roadmap.milestones || []).map(milestone => {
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
  };

  const rateSolution = (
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
                return { ...solution, rating, status: 'reviewed' as const };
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
  };

  const reviewSolution = (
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
        milestones: (roadmap.milestones || []).map(milestone => {
          if (milestone.id !== milestoneId) return milestone;
          if (!milestone.challenge || milestone.challenge.id !== challengeId) return milestone;
          return {
            ...milestone,
            challenge: {
              ...milestone.challenge,
              solutions: milestone.challenge.solutions.map(solution => {
                if (solution.id !== solutionId) return solution;
                return { ...solution, reviewerComments: comments, status: 'reviewed' as const };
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
  };

  const updateChallenge = (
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
    const updatedRoadmaps = roadmaps.map(roadmap => {
      if (roadmap.id !== roadmapId) return roadmap;
      return {
        ...roadmap,
        milestones: (roadmap.milestones || []).map(milestone => {
          if (milestone.id !== milestoneId || !milestone.challenge) return milestone;
          return {
            ...milestone,
            challenge: {
              ...milestone.challenge,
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
            },
          };
        }),
      };
    });

    setRoadmaps(updatedRoadmaps);
    storageService.saveRoadmaps(updatedRoadmaps);
    cacheService.invalidate(CacheKeys.ROADMAPS);
    cacheService.invalidatePattern(/^roadmaps:/);
    toast.success('Desafío actualizado exitosamente');
  };

  const deleteChallenge = (roadmapId: string, milestoneId: string) => {
    const updatedRoadmaps = roadmaps.map(roadmap => {
      if (roadmap.id !== roadmapId) return roadmap;
      return {
        ...roadmap,
        milestones: (roadmap.milestones || []).map(milestone => {
          if (milestone.id !== milestoneId) return milestone;
          return { ...milestone, challenge: undefined };
        }),
      };
    });

    setRoadmaps(updatedRoadmaps);
    storageService.saveRoadmaps(updatedRoadmaps);
    cacheService.invalidate(CacheKeys.ROADMAPS);
    cacheService.invalidatePattern(/^roadmaps:/);
    toast.success('Desafío eliminado');
  };

  const updateRoadmap = (
    roadmapId: string,
    data: {
      title: string;
      description: string;
      categoryId: string;
      subCategoryId?: string;
      estimatedWeeks?: number;
      prerequisites: string;
      goals: string;
      tags: string;
      isPublic: boolean;
    }
  ) => {
    const updatedRoadmaps = roadmaps.map(r => {
      if (r.id === roadmapId) {
        return {
          ...r,
          title: data.title,
          description: data.description,
          categoryId: data.categoryId,
          subCategoryId: data.subCategoryId,
          estimatedWeeks: data.estimatedWeeks,
          prerequisites: data.prerequisites.split(',').map(p => p.trim()).filter(Boolean),
          goals: data.goals.split(',').map(g => g.trim()).filter(Boolean),
          tags: data.tags.split(',').map(t => t.trim()).filter(Boolean),
          isPublic: data.isPublic,
        };
      }
      return r;
    });
    setRoadmaps(updatedRoadmaps);
    storageService.saveRoadmaps(updatedRoadmaps);
    cacheService.invalidate(CacheKeys.ROADMAPS);
    cacheService.invalidatePattern(/^roadmaps:/);
    toast.success('Roadmap actualizado exitosamente');
    return true;
  };

  return {
    roadmaps,
    createRoadmap,
    updateRoadmap,
    toggleMilestone,
    addMilestone,
    updateMilestone,
    deleteMilestone,
    deleteRoadmap,
    filterRoadmaps,
    loadRoadmaps,
    createChallenge,
    updateChallenge,
    deleteChallenge,
    submitSolution,
    rateSolution,
    reviewSolution,
  };
}
