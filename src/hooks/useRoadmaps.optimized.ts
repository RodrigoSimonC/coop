/**
 * Hook optimizado para Roadmaps con Firebase
 * Minimiza reads/writes usando caché agresivo y batch operations
 */

import { useState, useEffect, useCallback } from 'react';
import { Roadmap, RoadmapMilestone, TechnicalChallenge } from '@/types/learning';
import { storageService } from '@/lib/storage-service';
import { firebaseOptimizer, CacheKeys, CacheTTL } from '@/lib/firebase-optimizer';
import { toast } from '@/hooks/use-toast';

export function useRoadmapsOptimized() {
  const [roadmaps, setRoadmaps] = useState<Roadmap[]>([]);
  const [loading, setLoading] = useState(true);

  // Cargar roadmaps con caché agresivo
  const loadRoadmaps = useCallback(async () => {
    try {
      // Intentar caché primero (24h TTL)
      const data = await firebaseOptimizer.readList(
        'roadmaps',
        async () => {
          // TODO: Reemplazar con fetch real de Firebase
          // const snapshot = await firestore.collection('roadmaps').get();
          // return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
          
          // Por ahora usar localStorage
          return storageService.getRoadmaps();
        },
        CacheTTL.normal // 24 horas
      );

      setRoadmaps(data);
    } catch (error) {
      console.error('Error loading roadmaps:', error);
      toast({
        title: 'Error',
        description: 'No se pudieron cargar los roadmaps',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRoadmaps();
  }, [loadRoadmaps]);

  // Crear roadmap (con batch)
  const createRoadmap = useCallback(async (data: Omit<Roadmap, 'id'>) => {
    const newRoadmap: Roadmap = {
      ...data,
      id: `roadmap_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    };

    // Actualizar estado local inmediatamente
    setRoadmaps(prev => [...prev, newRoadmap]);

    // Agregar a batch (se ejecutará automáticamente)
    firebaseOptimizer.addToBatch({
      type: 'set',
      collection: 'roadmaps',
      id: newRoadmap.id,
      data: newRoadmap,
    });

    // Invalidar caché de lista
    await firebaseOptimizer.invalidateCache('roadmaps');

    // Guardar localmente como backup
    storageService.saveRoadmaps([...roadmaps, newRoadmap]);

    toast({
      title: 'Roadmap creado',
      description: `"${newRoadmap.title}" se creó exitosamente`,
    });

    return newRoadmap.id;
  }, [roadmaps]);

  // Actualizar roadmap (con detección de cambios)
  const updateRoadmap = useCallback(async (roadmapId: string, updates: Partial<Roadmap>) => {
    const roadmap = roadmaps.find(r => r.id === roadmapId);
    if (!roadmap) return false;

    const updatedRoadmap = { ...roadmap, ...updates };

    // Verificar si hay cambios reales antes de escribir
    const hasChanges = await firebaseOptimizer.write(
      'roadmaps',
      roadmapId,
      updatedRoadmap,
      async (data) => {
        // TODO: Reemplazar con update real de Firebase
        // await firestore.collection('roadmaps').doc(roadmapId).update(data);
        
        // Por ahora usar localStorage
        const updated = roadmaps.map(r => r.id === roadmapId ? data : r);
        storageService.saveRoadmaps(updated);
      }
    );

    if (!hasChanges) {
      console.log('⏭️ No changes detected, skipping Firebase write');
    }

    // Actualizar estado local siempre (para UI)
    setRoadmaps(prev => prev.map(r => r.id === roadmapId ? updatedRoadmap : r));

    toast({
      title: 'Roadmap actualizado',
      description: hasChanges 
        ? 'Los cambios se guardaron en Firebase' 
        : 'No hubo cambios que guardar',
    });

    return true;
  }, [roadmaps]);

  // Eliminar roadmap
  const deleteRoadmap = useCallback(async (roadmapId: string) => {
    // Actualizar estado local
    setRoadmaps(prev => prev.filter(r => r.id !== roadmapId));

    // Agregar a batch
    firebaseOptimizer.addToBatch({
      type: 'delete',
      collection: 'roadmaps',
      id: roadmapId,
    });

    // Invalidar caché
    await firebaseOptimizer.invalidateCache('roadmaps', roadmapId);

    // Backup local
    storageService.saveRoadmaps(roadmaps.filter(r => r.id !== roadmapId));

    toast({
      title: 'Roadmap eliminado',
      description: 'El roadmap se eliminó correctamente',
    });
  }, [roadmaps]);

  // Agregar milestone (batch)
  const addMilestone = useCallback((roadmapId: string, milestoneData: Omit<RoadmapMilestone, 'id' | 'completed'>) => {
    const newMilestone: RoadmapMilestone = {
      ...milestoneData,
      id: `milestone_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      completed: false,
    };

    const updatedRoadmaps = roadmaps.map(roadmap => {
      if (roadmap.id === roadmapId) {
        const updated = {
          ...roadmap,
          milestones: [...roadmap.milestones, newMilestone],
        };
        
        // Agregar a batch
        firebaseOptimizer.addToBatch({
          type: 'update',
          collection: 'roadmaps',
          id: roadmapId,
          data: { milestones: updated.milestones },
        });

        return updated;
      }
      return roadmap;
    });

    setRoadmaps(updatedRoadmaps);
    storageService.saveRoadmaps(updatedRoadmaps);

    toast({
      title: 'Hito agregado',
      description: `"${newMilestone.title}" se agregó exitosamente`,
    });

    return newMilestone.id;
  }, [roadmaps]);

  // Actualizar milestone
  const updateMilestone = useCallback((roadmapId: string, milestoneId: string, updates: Partial<RoadmapMilestone>) => {
    const updatedRoadmaps = roadmaps.map(roadmap => {
      if (roadmap.id === roadmapId) {
        const updated = {
          ...roadmap,
          milestones: roadmap.milestones.map(m =>
            m.id === milestoneId ? { ...m, ...updates } : m
          ),
        };

        // Agregar a batch
        firebaseOptimizer.addToBatch({
          type: 'update',
          collection: 'roadmaps',
          id: roadmapId,
          data: { milestones: updated.milestones },
        });

        return updated;
      }
      return roadmap;
    });

    setRoadmaps(updatedRoadmaps);
    storageService.saveRoadmaps(updatedRoadmaps);

    toast({
      title: 'Hito actualizado',
      description: 'Los cambios se guardaron correctamente',
    });
  }, [roadmaps]);

  // Eliminar milestone
  const deleteMilestone = useCallback((roadmapId: string, milestoneId: string) => {
    const updatedRoadmaps = roadmaps.map(roadmap => {
      if (roadmap.id === roadmapId) {
        const updated = {
          ...roadmap,
          milestones: roadmap.milestones.filter(m => m.id !== milestoneId),
        };

        // Agregar a batch
        firebaseOptimizer.addToBatch({
          type: 'update',
          collection: 'roadmaps',
          id: roadmapId,
          data: { milestones: updated.milestones },
        });

        return updated;
      }
      return roadmap;
    });

    setRoadmaps(updatedRoadmaps);
    storageService.saveRoadmaps(updatedRoadmaps);

    toast({
      title: 'Hito eliminado',
      description: 'El hito se eliminó correctamente',
    });
  }, [roadmaps]);

  // Toggle milestone completion
  const toggleMilestone = useCallback((milestoneId: string) => {
    const updatedRoadmaps = roadmaps.map(roadmap => {
      const milestone = roadmap.milestones.find(m => m.id === milestoneId);
      if (milestone) {
        const updated = {
          ...roadmap,
          milestones: roadmap.milestones.map(m =>
            m.id === milestoneId ? { ...m, completed: !m.completed } : m
          ),
        };

        // Agregar a batch
        firebaseOptimizer.addToBatch({
          type: 'update',
          collection: 'roadmaps',
          id: roadmap.id,
          data: { milestones: updated.milestones },
        });

        return updated;
      }
      return roadmap;
    });

    setRoadmaps(updatedRoadmaps);
    storageService.saveRoadmaps(updatedRoadmaps);
  }, [roadmaps]);

  // Crear challenge
  const createChallenge = useCallback((roadmapId: string, milestoneId: string, challengeData: Omit<TechnicalChallenge, 'id' | 'solutions'>) => {
    const newChallenge: TechnicalChallenge = {
      ...challengeData,
      id: `challenge_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      solutions: [],
    };

    const updatedRoadmaps = roadmaps.map(roadmap => {
      if (roadmap.id === roadmapId) {
        const updated = {
          ...roadmap,
          milestones: roadmap.milestones.map(m =>
            m.id === milestoneId ? { ...m, challenge: newChallenge } : m
          ),
        };

        // Agregar a batch
        firebaseOptimizer.addToBatch({
          type: 'update',
          collection: 'roadmaps',
          id: roadmapId,
          data: { milestones: updated.milestones },
        });

        return updated;
      }
      return roadmap;
    });

    setRoadmaps(updatedRoadmaps);
    storageService.saveRoadmaps(updatedRoadmaps);

    toast({
      title: 'Desafío creado',
      description: `"${newChallenge.title}" se creó exitosamente`,
    });
  }, [roadmaps]);

  // Actualizar challenge
  const updateChallenge = useCallback((roadmapId: string, milestoneId: string, challengeData: Partial<TechnicalChallenge>) => {
    const updatedRoadmaps = roadmaps.map(roadmap => {
      if (roadmap.id === roadmapId) {
        const updated = {
          ...roadmap,
          milestones: roadmap.milestones.map(m => {
            if (m.id === milestoneId && m.challenge) {
              return {
                ...m,
                challenge: {
                  ...m.challenge,
                  ...challengeData,
                  solutions: m.challenge.solutions, // Preservar soluciones
                },
              };
            }
            return m;
          }),
        };

        // Agregar a batch
        firebaseOptimizer.addToBatch({
          type: 'update',
          collection: 'roadmaps',
          id: roadmapId,
          data: { milestones: updated.milestones },
        });

        return updated;
      }
      return roadmap;
    });

    setRoadmaps(updatedRoadmaps);
    storageService.saveRoadmaps(updatedRoadmaps);

    toast({
      title: 'Desafío actualizado',
      description: 'Los cambios se guardaron correctamente',
    });
  }, [roadmaps]);

  // Eliminar challenge
  const deleteChallenge = useCallback((roadmapId: string, milestoneId: string) => {
    const updatedRoadmaps = roadmaps.map(roadmap => {
      if (roadmap.id === roadmapId) {
        const updated = {
          ...roadmap,
          milestones: roadmap.milestones.map(m =>
            m.id === milestoneId ? { ...m, challenge: undefined } : m
          ),
        };

        // Agregar a batch
        firebaseOptimizer.addToBatch({
          type: 'update',
          collection: 'roadmaps',
          id: roadmapId,
          data: { milestones: updated.milestones },
        });

        return updated;
      }
      return roadmap;
    });

    setRoadmaps(updatedRoadmaps);
    storageService.saveRoadmaps(updatedRoadmaps);

    toast({
      title: 'Desafío eliminado',
      description: 'El desafío se eliminó correctamente',
    });
  }, [roadmaps]);

  // Filtrar roadmaps por categoría
  const filterRoadmaps = useCallback((category?: string, subcategory?: string) => {
    let filtered = roadmaps;

    if (category && category !== 'all') {
      filtered = filtered.filter(r => r.categoryId === category);
    }

    if (subcategory && subcategory !== 'all') {
      filtered = filtered.filter(r => r.subCategoryId === subcategory);
    }

    return filtered;
  }, [roadmaps]);

  return {
    roadmaps,
    loading,
    createRoadmap,
    updateRoadmap,
    deleteRoadmap,
    addMilestone,
    updateMilestone,
    deleteMilestone,
    toggleMilestone,
    createChallenge,
    updateChallenge,
    deleteChallenge,
    filterRoadmaps,
    loadRoadmaps,
  };
}
