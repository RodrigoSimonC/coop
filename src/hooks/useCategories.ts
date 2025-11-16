'use client';

import { useState, useEffect } from 'react';
import { storageService } from '@/lib/storage-service';
import { Category, SubCategory } from '@/types/learning';

export function useCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [subCategories, setSubCategories] = useState<SubCategory[]>([]);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = () => {
    const cats = storageService.getCategories();
    setCategories(cats);

    const subCats = storageService.getSubCategories();
    setSubCategories(subCats);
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
    loadCategories,
    createCategory,
    createSubCategory,
  };
}
