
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
}

export interface Answer {
  id: string;
  author: string;
  content: string;
  createdAt: string;
  upvotes: number;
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
}

export interface RoadmapMilestone {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
}

export interface Roadmap {
  id: string;
  title: string;
  description: string;
  categoryId: string;
  author: string;
  createdAt: string;
  milestones: RoadmapMilestone[];
  isPublic: boolean;
}
