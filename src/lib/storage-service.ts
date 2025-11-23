/**
 * Storage Service - Wrapper que usa Firestore
 * Mantiene la interfaz síncrona para compatibilidad, pero internamente usa Firestore
 * NOTA: Los métodos síncronos devuelven datos cacheados. Para datos frescos usar los hooks.
 */

import { Category, SubCategory, Resource, Question, Roadmap } from '@/types/learning';
import { firestoreService } from './firestore-service';

// Cache en memoria para métodos síncronos
let categoriesCache: Category[] = [];
let subCategoriesCache: SubCategory[] = [];
let resourcesCache: Resource[] = [];
let questionsCache: Question[] = [];
let roadmapsCache: Roadmap[] = [];

// Inicializar cache
if (typeof window !== 'undefined') {
  firestoreService.getCategories().then(data => categoriesCache = data);
  firestoreService.getSubCategories().then(data => subCategoriesCache = data);
  firestoreService.getResources().then(data => resourcesCache = data);
  firestoreService.getQuestions().then(data => questionsCache = data);
  firestoreService.getRoadmaps().then(data => roadmapsCache = data);
}

export const storageService = {
  // Categories
  getCategories(): Category[] {
    return categoriesCache;
  },

  setCategories(categories: Category[]): void {
    categoriesCache = categories;
  },

  saveCategories(categories: Category[]): void {
    categoriesCache = categories;
    firestoreService.saveCategories(categories).catch(console.error);
  },

  // SubCategories
  getSubCategories(): SubCategory[] {
    return subCategoriesCache;
  },

  setSubCategories(subCategories: SubCategory[]): void {
    subCategoriesCache = subCategories;
  },

  saveSubCategories(subCategories: SubCategory[]): void {
    subCategoriesCache = subCategories;
    firestoreService.saveSubCategories(subCategories).catch(console.error);
  },

  // Resources
  getResources(): Resource[] {
    return resourcesCache;
  },

  setResources(resources: Resource[]): void {
    resourcesCache = resources;
  },

  saveResources(resources: Resource[]): void {
    resourcesCache = resources;
    firestoreService.saveResources(resources).catch(console.error);
  },

  // Questions
  getQuestions(): Question[] {
    return questionsCache;
  },

  setQuestions(questions: Question[]): void {
    questionsCache = questions;
  },

  saveQuestions(questions: Question[]): void {
    questionsCache = questions;
    firestoreService.saveQuestions(questions).catch(console.error);
  },

  // Roadmaps
  getRoadmaps(): Roadmap[] {
    return roadmapsCache;
  },

  setRoadmaps(roadmaps: Roadmap[]): void {
    roadmapsCache = roadmaps;
  },

  saveRoadmaps(roadmaps: Roadmap[]): void {
    roadmapsCache = roadmaps;
    firestoreService.saveRoadmaps(roadmaps).catch(console.error);
  },

  deleteRoadmap(roadmapId: string): void {
    roadmapsCache = roadmapsCache.filter(r => r.id !== roadmapId);
    firestoreService.deleteRoadmap(roadmapId).catch(console.error);
  },

  deleteResource(resourceId: string): void {
    resourcesCache = resourcesCache.filter(r => r.id !== resourceId);
    firestoreService.deleteResource(resourceId).catch(console.error);
  },

  deleteQuestion(questionId: string): void {
    questionsCache = questionsCache.filter(q => q.id !== questionId);
    firestoreService.deleteQuestion(questionId).catch(console.error);
  },

  deleteCategory(categoryId: string): void {
    categoriesCache = categoriesCache.filter(c => c.id !== categoryId);
    firestoreService.deleteCategory(categoryId).catch(console.error);
  },

  deleteSubCategory(subCategoryId: string): void {
    subCategoriesCache = subCategoriesCache.filter(s => s.id !== subCategoryId);
    firestoreService.deleteSubCategory(subCategoryId).catch(console.error);
  },

  // User
  getCurrentUser(): string {
    return firestoreService.getCurrentUser();
  },

  setCurrentUser(username: string): void {
    firestoreService.setCurrentUser(username);
  },

  // Utility
  clearAll(): void {
    categoriesCache = [];
    subCategoriesCache = [];
    resourcesCache = [];
    questionsCache = [];
    roadmapsCache = [];
    if (typeof window !== 'undefined') {
      localStorage.clear();
    }
  },
};
