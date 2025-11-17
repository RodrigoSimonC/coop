
export interface Category {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
}

export interface SubCategory {
  id: string;
  categoryId: string;
  name: string;
  description: string;
}

export type ResourceType = 'link' | 'document' | 'video' | 'image' | 'code';

export interface ResourceComment {
  id: string;
  author: string;
  content: string;
  createdAt: string;
}

export interface Resource {
  id: string;
  title: string;
  description: string;
  categoryId: string;
  subCategoryId?: string;
  type: ResourceType;
  url?: string;
  author: string;
  createdAt: string;
  upvotes: number;
  downvotes: number;
  comments: ResourceComment[];
  tags: string[];
  // Referencias opcionales
  roadmapId?: string; // Si está relacionado con un roadmap completo
  roadmapResourceId?: string; // Si está relacionado con un recurso específico de un milestone
  milestoneId?: string; // Para contexto adicional del recurso del milestone
}

export interface Answer {
  id: string;
  author: string;
  content: string;
  createdAt: string;
  upvotes: number;
  replies?: Answer[]; // Respuestas anidadas
}

export interface Question {
  id: string;
  title: string;
  description: string;
  categoryId: string;
  tags: string[];
  author: string;
  createdAt: string;
  upvotes: number;
  answers: Answer[];
  solved: boolean;
  // Referencias opcionales
  roadmapId?: string; // Si está relacionado con un roadmap completo
  roadmapResourceId?: string; // Si está relacionado con un recurso específico de un milestone
  milestoneId?: string; // Para contexto adicional del recurso del milestone
}

export interface RoadmapResource {
  id: string;
  title: string;
  url?: string;
  type: 'article' | 'video' | 'course' | 'book' | 'documentation' | 'practice';
  description?: string;
}

export interface RoadmapMilestone {
  id: string;
  title: string;
  description?: string;
  estimatedHours?: number;
  skills: string[];
  resources: RoadmapResource[];
  completed: boolean;
  order: number;
}

export interface Roadmap {
  id: string;
  title: string;
  description: string;
  categoryId: string;
  subCategoryId?: string;
  author: string;
  createdAt: string;
  estimatedWeeks?: number;
  prerequisites: string[];
  goals: string[];
  milestones: RoadmapMilestone[];
  isPublic: boolean;
  tags: string[];
}
