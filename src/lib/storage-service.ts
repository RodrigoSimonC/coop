
import { Category, SubCategory, Resource, Question, Roadmap } from '@/types/learning';

const STORAGE_KEYS = {
  categories: 'learnhub_categories',
  subCategories: 'learnhub_subcategories',
  resources: 'learnhub_resources',
  questions: 'learnhub_questions',
  roadmaps: 'learnhub_roadmaps',
  currentUser: 'learnhub_current_user',
};

const isBrowser = typeof window !== 'undefined';

function readJson<T>(key: string, defaultValue: T): T {
  if (!isBrowser) return defaultValue;
  try {
    const item = window.localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.error(`Error reading ${key} from localStorage:`, error);
    return defaultValue;
  }
}

function writeJson<T>(key: string, value: T): void {
  if (!isBrowser) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Error writing ${key} to localStorage:`, error);
  }
}

export const storageService = {
  getCategories(): Category[] {
    return readJson<Category[]>(STORAGE_KEYS.categories, []);
  },

  setCategories(categories: Category[]): void {
    writeJson(STORAGE_KEYS.categories, categories);
  },

  saveCategories(categories: Category[]): void {
    writeJson(STORAGE_KEYS.categories, categories);
  },

  getSubCategories(): SubCategory[] {
    return readJson<SubCategory[]>(STORAGE_KEYS.subCategories, []);
  },

  setSubCategories(subCategories: SubCategory[]): void {
    writeJson(STORAGE_KEYS.subCategories, subCategories);
  },

  saveSubCategories(subCategories: SubCategory[]): void {
    writeJson(STORAGE_KEYS.subCategories, subCategories);
  },

  getResources(): Resource[] {
    return readJson<Resource[]>(STORAGE_KEYS.resources, []);
  },

  setResources(resources: Resource[]): void {
    writeJson(STORAGE_KEYS.resources, resources);
  },

  saveResources(resources: Resource[]): void {
    writeJson(STORAGE_KEYS.resources, resources);
  },

  getQuestions(): Question[] {
    return readJson<Question[]>(STORAGE_KEYS.questions, []);
  },

  setQuestions(questions: Question[]): void {
    writeJson(STORAGE_KEYS.questions, questions);
  },

  saveQuestions(questions: Question[]): void {
    writeJson(STORAGE_KEYS.questions, questions);
  },

  getRoadmaps(): Roadmap[] {
    return readJson<Roadmap[]>(STORAGE_KEYS.roadmaps, []);
  },

  setRoadmaps(roadmaps: Roadmap[]): void {
    writeJson(STORAGE_KEYS.roadmaps, roadmaps);
  },

  saveRoadmaps(roadmaps: Roadmap[]): void {
    writeJson(STORAGE_KEYS.roadmaps, roadmaps);
  },

  getCurrentUser(): any {
    return readJson<any>(STORAGE_KEYS.currentUser, null);
  },

  setCurrentUser(user: any): void {
    writeJson(STORAGE_KEYS.currentUser, user);
  },

  clearAll(): void {
    if (!isBrowser) return;
    Object.values(STORAGE_KEYS).forEach((key) => {
      localStorage.removeItem(key);
    });
  },
};
