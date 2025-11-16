'use client';

import { useState, useEffect } from 'react';
import { storageService } from '@/lib/storage-service';
import { Resource, ResourceComment } from '@/types/learning';
import { toast } from 'sonner';

export function useResources(currentUser: string) {
  const [resources, setResources] = useState<Resource[]>([]);

  useEffect(() => {
    loadResources();
  }, []);

  const loadResources = () => {
    setResources(storageService.getResources());
  };

  const createResource = (data: {
    title: string;
    description: string;
    categoryId: string;
    subCategoryId: string;
    type: 'link' | 'document' | 'video' | 'image' | 'code';
    url: string;
    tags: string;
    roadmapId?: string;
    roadmapResourceId?: string;
    milestoneId?: string;
  }) => {
    if (!data.title || !data.categoryId) {
      toast.error('Por favor completa los campos requeridos');
      return false;
    }

    const resource: Resource = {
      id: Date.now().toString(),
      title: data.title,
      description: data.description,
      categoryId: data.categoryId,
      subCategoryId: data.subCategoryId,
      type: data.type,
      url: data.url,
      author: currentUser,
      createdAt: new Date().toISOString(),
      upvotes: 0,
      downvotes: 0,
      comments: [],
      tags: data.tags.split(',').map(t => t.trim()).filter(Boolean),
      roadmapId: data.roadmapId,
      roadmapResourceId: data.roadmapResourceId,
      milestoneId: data.milestoneId,
    };

    const updatedResources = [...resources, resource];
    setResources(updatedResources);
    storageService.saveResources(updatedResources);
    toast.success('Recurso creado exitosamente');
    return true;
  };

  const upvoteResource = (resourceId: string) => {
    const updatedResources = resources.map(r =>
      r.id === resourceId ? { ...r, upvotes: r.upvotes + 1 } : r
    );
    setResources(updatedResources);
    storageService.saveResources(updatedResources);
    toast.success('Voto registrado');
  };

  const downvoteResource = (resourceId: string) => {
    const updatedResources = resources.map(r =>
      r.id === resourceId ? { ...r, downvotes: r.downvotes + 1 } : r
    );
    setResources(updatedResources);
    storageService.saveResources(updatedResources);
  };

  const addComment = (resourceId: string, content: string) => {
    const comment: ResourceComment = {
      id: Date.now().toString(),
      content,
      author: currentUser,
      createdAt: new Date().toISOString(),
    };

    const updatedResources = resources.map(r =>
      r.id === resourceId
        ? { ...r, comments: [...r.comments, comment] }
        : r
    );
    setResources(updatedResources);
    storageService.saveResources(updatedResources);
    toast.success('Comentario agregado');
    return comment;
  };

  const deleteResource = (resourceId: string) => {
    const updatedResources = resources.filter(r => r.id !== resourceId);
    setResources(updatedResources);
    storageService.saveResources(updatedResources);
    toast.success('Recurso eliminado exitosamente');
  };

  const filterResources = (searchQuery: string, selectedCategory: string) => {
    return resources.filter(r => {
      const matchesSearch =
        r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === 'all' || r.categoryId === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  };

  return {
    resources,
    createResource,
    upvoteResource,
    downvoteResource,
    addComment,
    deleteResource,
    filterResources,
    loadResources,
  };
}
