'use client';

import { useState, useEffect } from 'react';
import { storageService } from '@/lib/storage-service';
import { firestoreService } from '@/lib/firestore-service';
import { Category, SubCategory } from '@/types/learning';

export function useCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [subCategories, setSubCategories] = useState<SubCategory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      setLoading(true);
      // ✅ Cargar directamente de Firestore
      const cats = await firestoreService.getCategories();
      setCategories(cats);
      storageService.setCategories(cats); // Actualizar cache

      const subCats = await firestoreService.getSubCategories();
      setSubCategories(subCats);
      storageService.setSubCategories(subCats); // Actualizar cache
    } catch (error) {
      console.error('Error loading categories:', error);
    } finally {
      setLoading(false);
    }
  };

  const createCategory = (data: { name: string; description: string; icon: string; color: string }): boolean => {
    try {
      const newCategory: Category = {
        id: Date.now().toString(),
        name: data.name,
        description: data.description,
        icon: data.icon,
        color: data.color,
      };

      const updatedCategories = [...categories, newCategory];
      storageService.saveCategories(updatedCategories);
      setCategories(updatedCategories);
      return true;
    } catch (error) {
      console.error('Error al crear categoría:', error);
      return false;
    }
  };

  const createSubCategory = (data: { categoryId: string; name: string; description: string }): boolean => {
    try {
      const newSubCategory: SubCategory = {
        id: `${data.categoryId}-${Date.now()}`,
        categoryId: data.categoryId,
        name: data.name,
        description: data.description,
      };

      const updatedSubCategories = [...subCategories, newSubCategory];
      storageService.saveSubCategories(updatedSubCategories);
      setSubCategories(updatedSubCategories);
      return true;
    } catch (error) {
      console.error('Error al crear subcategoría:', error);
      return false;
    }
  };

  return {
    categories,
    subCategories,
    loading,
    loadCategories,
    createCategory,
    createSubCategory,
  };
}
