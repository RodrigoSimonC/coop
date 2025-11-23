'use client';

import { useState, useEffect } from 'react';
import { storageService } from '@/lib/storage-service';
import { firestoreService } from '@/lib/firestore-service';
import { Resource, ResourceComment } from '@/types/learning';
import { toast } from 'sonner';
import { cacheService, CacheKeys, CacheStrategies } from '@/lib/cache-service';
import { db } from '@/lib/firebase-config';
import { collection, onSnapshot } from 'firebase/firestore';

export function useResources(currentUser: string) {
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 🔥 Listener en tiempo real de Firestore
    const unsubscribe = onSnapshot(
      collection(db, 'resources'),
      (snapshot) => {
        const data = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id })) as Resource[];
        console.log('🔄 [useResources] Real-time update -', data.length, 'resources');
        setResources(data);
        storageService.setResources(data);
        cacheService.set(CacheKeys.RESOURCES, data, CacheStrategies.STANDARD);
        setLoading(false);
      },
      (error) => {
        console.error('❌ Error in resources listener:', error);
        setLoading(false);
      }
    );

    // Cleanup al desmontar
    return () => unsubscribe();
  }, []);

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
    
    // ✅ Guardar directamente en Firestore
    firestoreService.saveResource(resource).then(() => {
      console.log('✅ Resource saved to Firestore:', resource.id);
    }).catch(error => {
      console.error('❌ Error saving resource to Firestore:', error);
      toast.error('Error al guardar recurso en Firestore');
    });
    
    storageService.setResources(updatedResources); // Solo cache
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
    
    // ✅ Guardar solo el recurso modificado
    const updatedResource = updatedResources.find(r => r.id === resourceId);
    if (updatedResource) {
      firestoreService.saveResource(updatedResource).catch(console.error);
    }
    
    storageService.setResources(updatedResources);
    console.log('👍 [useResources] upvoteResource - Updating state');
    setResources(updatedResources);
    toast.success('Voto registrado');
  };

  const downvoteResource = (resourceId: string) => {
    const updatedResources = resources.map(r =>
      r.id === resourceId ? { ...r, downvotes: r.downvotes + 1 } : r
    );
    
    // ✅ Guardar solo el recurso modificado
    const updatedResource = updatedResources.find(r => r.id === resourceId);
    if (updatedResource) {
      firestoreService.saveResource(updatedResource).catch(console.error);
    }
    
    storageService.setResources(updatedResources);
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
    // ✅ Guardar solo el recurso modificado
    const updatedResource = updatedResources.find(r => r.id === resourceId);
    if (updatedResource) {
      firestoreService.saveResource(updatedResource).catch(console.error);
    }
    
    storageService.setResources(updatedResources);
    cacheService.invalidate(CacheKeys.RESOURCES);
    cacheService.invalidate(CacheKeys.resourceDetail(resourceId));
    console.log('💬 [useResources] addComment - Added comment, updating state with', updatedResources.find(r => r.id === resourceId)?.comments.length, 'comments');
    setResources(updatedResources);
    toast.success('Comentario agregado');
    return comment;
  };

  const deleteResource = (resourceId: string) => {
    const resource = resources.find(r => r.id === resourceId);
    const currentUser = firestoreService.getCurrentUser();
    
    if (!resource) {
      toast.error('Recurso no encontrado');
      return;
    }
    
    if (resource.author !== currentUser) {
      toast.error('Solo el creador puede eliminar este recurso');
      return;
    }
    
    const updatedResources = resources.filter(r => r.id !== resourceId);
    storageService.deleteResource(resourceId); // ✅ Ahora SÍ borra de Firestore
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
    loading,
    createResource,
    upvoteResource,
    downvoteResource,
    addComment,
    deleteResource,
    filterResources,
  };
}
