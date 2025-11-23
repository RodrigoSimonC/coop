'use client';

import { useState, useEffect } from 'react';
import { storageService } from '@/lib/storage-service';
import { firestoreService } from '@/lib/firestore-service';
import { Roadmap, TechnicalChallenge, ChallengeSolution, ChallengeLevel, ChallengeType } from '@/types/learning';
import { cacheService, CacheKeys } from '@/lib/cache-service';
import { toast } from 'sonner';
import { db } from '@/lib/firebase-config';
import { collection, onSnapshot } from 'firebase/firestore';

export function useRoadmaps(currentUser: string) {
  const [roadmaps, setRoadmaps] = useState<Roadmap[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 🔥 Listener en tiempo real de Firestore
    const unsubscribe = onSnapshot(
      collection(db, 'roadmaps'),
      (snapshot) => {
        const data = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id })) as Roadmap[];
        console.log('🔄 [useRoadmaps] Real-time update -', data.length, 'roadmaps');
        setRoadmaps(data);
        storageService.setRoadmaps(data);
        setLoading(false);
      },
      (error) => {
        console.error('❌ Error in roadmaps listener:', error);
        setLoading(false);
      }
    );

    // Cleanup al desmontar
    return () => unsubscribe();
  }, []);

  // Helper para guardar un roadmap modificado
  const saveRoadmap = (roadmap: Roadmap) => {
    firestoreService.saveRoadmap(roadmap).catch(error => {
      console.error('❌ Error saving roadmap:', error);
    });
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
  } | Roadmap) => {
    // Si es un roadmap completo (importado), usarlo directamente
    if ('milestones' in data && 'author' in data) {
      const roadmap = data as Roadmap;
      
      // ✅ Guardar directamente en Firestore
      firestoreService.saveRoadmap(roadmap).then(() => {
        console.log('✅ Roadmap imported and saved to Firestore:', roadmap.id);
        toast.success('Roadmap importado exitosamente');
      }).catch(error => {
        console.error('❌ Error saving imported roadmap to Firestore:', error);
        toast.error('Error al guardar roadmap en Firestore');
      });
      
      return true;
    }

    // Si es data de formulario, construir el roadmap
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
    
    // ✅ Guardar directamente en Firestore
    firestoreService.saveRoadmap(roadmap).then(() => {
      console.log('✅ Roadmap saved to Firestore:', roadmap.id);
    }).catch(error => {
      console.error('❌ Error saving roadmap to Firestore:', error);
      toast.error('Error al guardar roadmap en Firestore');
    });
    
    setRoadmaps(updatedRoadmaps);
    storageService.setRoadmaps(updatedRoadmaps); // Solo cache
    toast.success('Roadmap creado exitosamente');
    return true;
  };

  // ⚠️ DEPRECATED: Usar useUserProgress hook en su lugar
  // Este método ahora es global y afecta a todos los usuarios
  // Se mantiene por compatibilidad pero NO debe usarse
  const toggleMilestone = (roadmapId: string, milestoneId: string) => {
    console.warn('⚠️ toggleMilestone está deprecated. Usar useUserProgress hook.');
    toast.error('Esta acción está deshabilitada. El progreso ahora es individual por usuario.');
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
    storageService.setRoadmaps(updatedRoadmaps); // Solo cache
    const updatedRoadmap = updatedRoadmaps.find(r => r.id === roadmapId);
    if (updatedRoadmap) saveRoadmap(updatedRoadmap);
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
    storageService.setRoadmaps(updatedRoadmaps); // Solo cache
    const updatedRoadmap = updatedRoadmaps.find(r => r.id === roadmapId);
    if (updatedRoadmap) saveRoadmap(updatedRoadmap);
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
    storageService.setRoadmaps(updatedRoadmaps); // Solo cache
    const updatedRoadmap = updatedRoadmaps.find(r => r.id === roadmapId);
    if (updatedRoadmap) saveRoadmap(updatedRoadmap);
    cacheService.invalidate(CacheKeys.ROADMAPS);
    cacheService.invalidatePattern(/^roadmaps:/);
    toast.success('Hito eliminado');
  };

  const deleteRoadmap = (roadmapId: string) => {
    const roadmap = roadmaps.find(r => r.id === roadmapId);
    const currentUser = firestoreService.getCurrentUser();
    
    if (!roadmap) {
      toast.error('Roadmap no encontrado');
      return;
    }
    
    if (roadmap.author !== currentUser) {
      toast.error('Solo el creador puede eliminar este roadmap');
      return;
    }
    
    const updatedRoadmaps = roadmaps.filter(r => r.id !== roadmapId);
    setRoadmaps(updatedRoadmaps);
    storageService.deleteRoadmap(roadmapId); // ✅ Ahora SÍ borra de Firestore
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
    storageService.setRoadmaps(updatedRoadmaps); // Solo cache
    const updatedRoadmap = updatedRoadmaps.find(r => r.id === roadmapId);
    if (updatedRoadmap) saveRoadmap(updatedRoadmap);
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
    storageService.setRoadmaps(updatedRoadmaps); // Solo cache
    const updatedRoadmap = updatedRoadmaps.find(r => r.id === roadmapId);
    if (updatedRoadmap) saveRoadmap(updatedRoadmap);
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
    storageService.setRoadmaps(updatedRoadmaps); // Solo cache
    const updatedRoadmap = updatedRoadmaps.find(r => r.id === roadmapId);
    if (updatedRoadmap) saveRoadmap(updatedRoadmap);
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
    storageService.setRoadmaps(updatedRoadmaps); // Solo cache
    const updatedRoadmap = updatedRoadmaps.find(r => r.id === roadmapId);
    if (updatedRoadmap) saveRoadmap(updatedRoadmap);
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
    storageService.setRoadmaps(updatedRoadmaps); // Solo cache
    const updatedRoadmap = updatedRoadmaps.find(r => r.id === roadmapId);
    if (updatedRoadmap) saveRoadmap(updatedRoadmap);
    cacheService.invalidate(CacheKeys.ROADMAPS);
    cacheService.invalidatePattern(/^roadmaps:/);
    toast.success('Desafío actualizado exitosamente');
  };

  const deleteChallenge = (roadmapId: string, milestoneId: string) => {
    const roadmap = roadmaps.find(r => r.id === roadmapId);
    const currentUser = firestoreService.getCurrentUser();
    
    if (!roadmap) {
      toast.error('Roadmap no encontrado');
      return;
    }
    
    if (roadmap.author !== currentUser) {
      toast.error('Solo el creador del roadmap puede eliminar desafíos');
      return;
    }
    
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
    storageService.setRoadmaps(updatedRoadmaps); // Solo cache
    const updatedRoadmap = updatedRoadmaps.find(r => r.id === roadmapId);
    if (updatedRoadmap) saveRoadmap(updatedRoadmap);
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
    storageService.setRoadmaps(updatedRoadmaps); // Solo cache
    const updatedRoadmap = updatedRoadmaps.find(r => r.id === roadmapId);
    if (updatedRoadmap) saveRoadmap(updatedRoadmap);
    cacheService.invalidate(CacheKeys.ROADMAPS);
    cacheService.invalidatePattern(/^roadmaps:/);
    toast.success('Roadmap actualizado exitosamente');
    return true;
  };

  return {
    roadmaps,
    loading,
    createRoadmap,
    updateRoadmap,
    toggleMilestone,
    addMilestone,
    updateMilestone,
    deleteMilestone,
    deleteRoadmap,
    filterRoadmaps,
    createChallenge,
    updateChallenge,
    deleteChallenge,
    submitSolution,
    rateSolution,
    reviewSolution,
  };
}


