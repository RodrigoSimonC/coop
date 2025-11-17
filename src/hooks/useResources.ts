'use client';

import { useState, useEffect } from 'react';
import { storageService } from '@/lib/storage-service';
import { Resource, ResourceComment } from '@/types/learning';
import { toast } from 'sonner';
import { cacheService, CacheKeys, CacheStrategies } from '@/lib/cache-service';

export function useResources(currentUser: string) {
  const [resources, setResources] = useState<Resource[]>(() => {
    const cached = cacheService.get<Resource[]>(CacheKeys.RESOURCES);
    if (cached) {
      console.log('⚡ [useResources] Loaded from cache -', cached.length, 'resources');
      return cached;
    }
    
    const data = storageService.getResources();
    cacheService.set(CacheKeys.RESOURCES, data, CacheStrategies.STANDARD);
    console.log('📚 [useResources] Initial load - Loaded', data.length, 'resources');
    return data;
  });

  const loadResources = () => {
    const data = storageService.getResources();
    cacheService.set(CacheKeys.RESOURCES, data, CacheStrategies.STANDARD);
    console.log('📚 [useResources] loadResources - Loaded', data.length, 'resources');
    setResources(data);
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
    storageService.saveResources(updatedResources);
    cacheService.invalidate(CacheKeys.RESOURCES);
    cacheService.invalidatePattern(/^resources:category:/);
    console.log('➕ [useResources] createResource - Saved and updating state');
    setResources(updatedResources);
    toast.success('Recurso creado exitosamente');
    return true;
  };

  const upvoteResource = (resourceId: string) => {
    const updatedResources = resources.map(r =>
      r.id === resourceId ? { ...r, upvotes: r.upvotes + 1 } : r
    );
    storageService.saveResources(updatedResources);
    console.log('👍 [useResources] upvoteResource - Updating state');
    setResources(updatedResources);
    toast.success('Voto registrado');
  };

  const downvoteResource = (resourceId: string) => {
    const updatedResources = resources.map(r =>
      r.id === resourceId ? { ...r, downvotes: r.downvotes + 1 } : r
    );
    storageService.saveResources(updatedResources);
    console.log('👎 [useResources] downvoteResource - Updating state');
    setResources(updatedResources);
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
    storageService.saveResources(updatedResources);
    cacheService.invalidate(CacheKeys.RESOURCES);
    cacheService.invalidate(CacheKeys.resourceDetail(resourceId));
    console.log('💬 [useResources] addComment - Added comment, updating state with', updatedResources.find(r => r.id === resourceId)?.comments.length, 'comments');
    setResources(updatedResources);
    toast.success('Comentario agregado');
    return comment;
  };

  const deleteResource = (resourceId: string) => {
    const updatedResources = resources.filter(r => r.id !== resourceId);
    storageService.saveResources(updatedResources);
    cacheService.invalidate(CacheKeys.RESOURCES);
    cacheService.invalidate(CacheKeys.resourceDetail(resourceId));
    cacheService.invalidatePattern(/^resources:category:/);
    console.log('🗑️ [useResources] deleteResource - Updating state');
    setResources(updatedResources);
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
