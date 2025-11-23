/**
 * Firestore Service - Reemplaza localStorage con Cloud Firestore
 * Mantiene la misma interfaz que storage-service para compatibilidad
 */

import {
  collection,
  doc,
  getDocs,
  setDoc,
  deleteDoc,
  query,
  orderBy,
} from 'firebase/firestore';
import { db } from './firebase-config';
import {
  Category,
  SubCategory,
  Resource,
  Question,
  Roadmap,
} from '@/types/learning';

// Colecciones
const COLLECTIONS = {
  CATEGORIES: 'categories',
  SUBCATEGORIES: 'subCategories',
  RESOURCES: 'resources',
  QUESTIONS: 'questions',
  ROADMAPS: 'roadmaps',
  USERS: 'users',
};

/**
 * Helper: Eliminar valores undefined recursivamente (Firestore no los acepta)
 */
const cleanUndefined = <T extends Record<string, any>>(obj: T): Partial<T> => {
  if (obj === null || obj === undefined) return obj;
  
  const cleaned: any = {};
  Object.keys(obj).forEach(key => {
    const value = obj[key];
    
    // Saltar valores undefined completamente
    if (value === undefined) {
      return;
    }
    
    // Si es un array, limpiar cada elemento recursivamente
    if (Array.isArray(value)) {
      cleaned[key] = value.map(item => {
        if (item === null || item === undefined) return item;
        if (typeof item === 'object') {
          return cleanUndefined(item);
        }
        return item;
      }).filter(item => item !== undefined); // Eliminar undefined del array
    }
    // Si es un objeto (no null, no array), limpiarlo recursivamente
    else if (typeof value === 'object' && value !== null && !(value instanceof Date)) {
      cleaned[key] = cleanUndefined(value);
    }
    // Si es un valor primitivo (string, number, boolean, Date), guardarlo
    else {
      cleaned[key] = value;
    }
  });
  return cleaned;
};

/**
 * Usuario actual (usa auth-service)
 */
import { getCurrentUser as getAuthUser } from './auth-service';

export const getCurrentUser = (): string => {
  const user = getAuthUser();
  return user ? user.username : 'guest';
};

export const setCurrentUser = (username: string) => {
  // Ya no se usa - usar auth-service.loginUser() o registerUser()
  console.warn('setCurrentUser deprecated - use auth-service');
};

// ==================== CATEGORIES ====================

export const getCategories = async (): Promise<Category[]> => {
  try {
    if (!db) {
      console.warn('Firestore not initialized');
      return [];
    }
    const categoriesRef = collection(db, COLLECTIONS.CATEGORIES);
    const snapshot = await getDocs(categoriesRef);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Category));
  } catch (error) {
    console.error('Error getting categories:', error);
    return [];
  }
};

export const saveCategory = async (category: Category): Promise<void> => {
  try {
    const categoryRef = doc(db, COLLECTIONS.CATEGORIES, category.id);
    await setDoc(categoryRef, {
      ...category,
      createdAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error saving category:', error);
    throw error;
  }
};

export const deleteCategory = async (categoryId: string): Promise<void> => {
  try {
    const categoryRef = doc(db, COLLECTIONS.CATEGORIES, categoryId);
    await deleteDoc(categoryRef);
  } catch (error) {
    console.error('Error deleting category:', error);
    throw error;
  }
};

// ==================== SUBCATEGORIES ====================

export const getSubCategories = async (): Promise<SubCategory[]> => {
  try {
    const subCategoriesRef = collection(db, COLLECTIONS.SUBCATEGORIES);
    const snapshot = await getDocs(subCategoriesRef);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as SubCategory));
  } catch (error) {
    console.error('Error getting subcategories:', error);
    return [];
  }
};

export const saveSubCategory = async (subCategory: SubCategory): Promise<void> => {
  try {
    const subCategoryRef = doc(db, COLLECTIONS.SUBCATEGORIES, subCategory.id);
    await setDoc(subCategoryRef, {
      ...subCategory,
      createdAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error saving subcategory:', error);
    throw error;
  }
};

export const deleteSubCategory = async (subCategoryId: string): Promise<void> => {
  try {
    const subCategoryRef = doc(db, COLLECTIONS.SUBCATEGORIES, subCategoryId);
    await deleteDoc(subCategoryRef);
  } catch (error) {
    console.error('Error deleting subcategory:', error);
    throw error;
  }
};

// ==================== RESOURCES ====================

export const getResources = async (): Promise<Resource[]> => {
  try {
    const resourcesRef = collection(db, COLLECTIONS.RESOURCES);
    const q = query(resourcesRef, orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Resource));
  } catch (error) {
    console.error('Error getting resources:', error);
    return [];
  }
};

export const saveResource = async (resource: Resource): Promise<void> => {
  try {
    const resourceRef = doc(db, COLLECTIONS.RESOURCES, resource.id);
    const cleanedData = cleanUndefined({
      ...resource,
      createdAt: resource.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    await setDoc(resourceRef, cleanedData);
  } catch (error) {
    console.error('Error saving resource:', error);
    throw error;
  }
};

export const deleteResource = async (resourceId: string): Promise<void> => {
  try {
    const resourceRef = doc(db, COLLECTIONS.RESOURCES, resourceId);
    await deleteDoc(resourceRef);
  } catch (error) {
    console.error('Error deleting resource:', error);
    throw error;
  }
};

// ==================== QUESTIONS ====================

export const getQuestions = async (): Promise<Question[]> => {
  try {
    const questionsRef = collection(db, COLLECTIONS.QUESTIONS);
    const q = query(questionsRef, orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Question));
  } catch (error) {
    console.error('Error getting questions:', error);
    return [];
  }
};

export const saveQuestion = async (question: Question): Promise<void> => {
  try {
    const questionRef = doc(db, COLLECTIONS.QUESTIONS, question.id);
    const cleanedData = cleanUndefined({
      ...question,
      createdAt: question.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    await setDoc(questionRef, cleanedData);
  } catch (error) {
    console.error('Error saving question:', error);
    throw error;
  }
};

export const deleteQuestion = async (questionId: string): Promise<void> => {
  try {
    const questionRef = doc(db, COLLECTIONS.QUESTIONS, questionId);
    await deleteDoc(questionRef);
  } catch (error) {
    console.error('Error deleting question:', error);
    throw error;
  }
};

// ==================== ROADMAPS ====================

export const getRoadmaps = async (): Promise<Roadmap[]> => {
  try {
    const roadmapsRef = collection(db, COLLECTIONS.ROADMAPS);
    const q = query(roadmapsRef, orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Roadmap));
  } catch (error) {
    console.error('Error getting roadmaps:', error);
    return [];
  }
};

export const saveRoadmap = async (roadmap: Roadmap): Promise<void> => {
  try {
    const roadmapRef = doc(db, COLLECTIONS.ROADMAPS, roadmap.id);
    const cleanedData = cleanUndefined({
      ...roadmap,
      createdAt: roadmap.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    await setDoc(roadmapRef, cleanedData);
  } catch (error) {
    console.error('Error saving roadmap:', error);
    throw error;
  }
};

export const deleteRoadmap = async (roadmapId: string): Promise<void> => {
  try {
    const roadmapRef = doc(db, COLLECTIONS.ROADMAPS, roadmapId);
    await deleteDoc(roadmapRef);
  } catch (error) {
    console.error('Error deleting roadmap:', error);
    throw error;
  }
};

// ==================== BATCH OPERATIONS ====================

export const saveResources = async (resources: Resource[]): Promise<void> => {
  try {
    await Promise.all(resources.map(resource => saveResource(resource)));
  } catch (error) {
    console.error('Error saving resources:', error);
    throw error;
  }
};

export const saveQuestions = async (questions: Question[]): Promise<void> => {
  try {
    await Promise.all(questions.map(question => saveQuestion(question)));
  } catch (error) {
    console.error('Error saving questions:', error);
    throw error;
  }
};

export const saveRoadmaps = async (roadmaps: Roadmap[]): Promise<void> => {
  try {
    await Promise.all(roadmaps.map(roadmap => saveRoadmap(roadmap)));
  } catch (error) {
    console.error('Error saving roadmaps:', error);
    throw error;
  }
};

export const saveCategories = async (categories: Category[]): Promise<void> => {
  try {
    await Promise.all(categories.map(category => saveCategory(category)));
  } catch (error) {
    console.error('Error saving categories:', error);
    throw error;
  }
};

export const saveSubCategories = async (subCategories: SubCategory[]): Promise<void> => {
  try {
    await Promise.all(subCategories.map(subCategory => saveSubCategory(subCategory)));
  } catch (error) {
    console.error('Error saving subcategories:', error);
    throw error;
  }
};

// Exportar objeto con la misma interfaz que storage-service
export const firestoreService = {
  // Categories
  getCategories,
  saveCategories,
  saveCategory,
  deleteCategory,
  
  // SubCategories
  getSubCategories,
  saveSubCategories,
  saveSubCategory,
  deleteSubCategory,
  
  // Resources
  getResources,
  saveResources,
  saveResource,
  deleteResource,
  
  // Questions
  getQuestions,
  saveQuestions,
  saveQuestion,
  deleteQuestion,
  
  // Roadmaps
  getRoadmaps,
  saveRoadmaps,
  saveRoadmap,
  deleteRoadmap,
  
  // User
  getCurrentUser,
  setCurrentUser,
};
