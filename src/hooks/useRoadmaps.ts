'use client';

import { useState, useEffect } from 'react';
import { storageService } from '@/lib/storage-service';
import { Roadmap } from '@/types/learning';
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
        const updatedMilestones = r.milestones.map(m =>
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
        const newMilestone = {
          id: Date.now().toString(),
          title: milestoneData.title,
          description: milestoneData.description,
          estimatedHours: milestoneData.estimatedHours,
          skills: milestoneData.skills,
          resources: milestoneData.resources,
          completed: false,
          order: r.milestones.length,
        };
        return { ...r, milestones: [...r.milestones, newMilestone] };
      }
      return r;
    });
    setRoadmaps(updatedRoadmaps);
    storageService.saveRoadmaps(updatedRoadmaps);
    console.log('✅ [useRoadmaps] addMilestone - Updated state');
    toast.success('Hito agregado exitosamente');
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

  return {
    roadmaps,
    createRoadmap,
    toggleMilestone,
    addMilestone,
    deleteRoadmap,
    filterRoadmaps,
    loadRoadmaps,
  };
}
