/**
 * Estructura de datos optimizada para Firebase
 * Denormalización estratégica para reducir lecturas
 */

import { Roadmap, RoadmapMilestone, TechnicalChallenge, Category, SubCategory, Resource } from '@/types/learning';

/**
 * Roadmap con datos denormalizados
 * Incluye información resumida para evitar joins
 */
export interface OptimizedRoadmap extends Omit<Roadmap, 'category' | 'subcategory'> {
  // Datos básicos del roadmap (ya existen)
  
  // Datos denormalizados (evita lecturas adicionales)
  categoryData?: {
    id: string;
    name: string;
    icon: string;
  };
  
  subcategoryData?: {
    id: string;
    name: string;
  };

  // Metadatos precalculados
  stats: {
    totalMilestones: number;
    completedMilestones: number;
    totalHours: number;
    progressPercent: number;
    hasChallenges: boolean;
    challengeCount: number;
  };

  // Últimas actualizaciones (para sync)
  metadata: {
    createdAt: number;
    updatedAt: number;
    version: number;
  };
}

/**
 * Milestone optimizado con datos denormalizados
 */
export interface OptimizedMilestone extends RoadmapMilestone {
  // Recursos denormalizados (evita fetch adicional)
  resourceData?: Array<{
    id: string;
    title: string;
    type: string;
    url: string;
  }>;

  // Stats precalculados
  stats?: {
    hasChallenge: boolean;
    solutionCount: number;
    averageRating: number;
  };
}

/**
 * Transformar roadmap normal a optimizado
 */
export function optimizeRoadmap(
  roadmap: Roadmap,
  categories: Category[],
  subCategories: SubCategory[] = []
): OptimizedRoadmap {
  const category = categories.find(c => c.id === roadmap.categoryId);
  const subcategory = subCategories.find(s => s.id === roadmap.subCategoryId);

  const totalMilestones = roadmap.milestones.length;
  const completedMilestones = roadmap.milestones.filter(m => m.completed).length;
  const totalHours = roadmap.milestones.reduce((sum, m) => sum + (m.estimatedHours || 0), 0);
  const challengeCount = roadmap.milestones.filter(m => m.challenge).length;

  return {
    ...roadmap,
    categoryData: category ? {
      id: category.id,
      name: category.name,
      icon: category.icon,
    } : undefined,
    subcategoryData: subcategory ? {
      id: subcategory.id,
      name: subcategory.name,
    } : undefined,
    stats: {
      totalMilestones,
      completedMilestones,
      totalHours,
      progressPercent: totalMilestones > 0 
        ? Math.round((completedMilestones / totalMilestones) * 100) 
        : 0,
      hasChallenges: challengeCount > 0,
      challengeCount,
    },
    metadata: {
      createdAt: Date.now(),
      updatedAt: Date.now(),
      version: 1,
    },
  };
}

/**
 * Estrategia de denormalización para colecciones
 */
export interface CollectionStrategy {
  // Datos principales (siempre incluidos)
  main: string[];
  
  // Datos denormalizados (referencias resueltas)
  denormalized: string[];
  
  // Datos calculados (evita cálculos repetidos)
  computed: string[];
}

export const COLLECTION_STRATEGIES: Record<string, CollectionStrategy> = {
  roadmaps: {
    main: ['id', 'title', 'description', 'category', 'subcategory', 'milestones'],
    denormalized: ['categoryData', 'subcategoryData'],
    computed: ['stats', 'metadata'],
  },
  resources: {
    main: ['id', 'title', 'description', 'type', 'url', 'category'],
    denormalized: ['categoryData', 'tags'],
    computed: ['viewCount', 'rating'],
  },
  questions: {
    main: ['id', 'question', 'answer', 'category', 'difficulty'],
    denormalized: ['categoryData', 'relatedResources'],
    computed: ['answerCount', 'viewCount'],
  },
};

/**
 * Índices compuestos recomendados para Firestore
 * (configurar en Firebase Console)
 */
export const RECOMMENDED_INDEXES = [
  // Roadmaps
  { collection: 'roadmaps', fields: ['category', 'subcategory'], order: 'asc' },
  { collection: 'roadmaps', fields: ['stats.progressPercent'], order: 'desc' },
  { collection: 'roadmaps', fields: ['metadata.updatedAt'], order: 'desc' },
  { collection: 'roadmaps', fields: ['isPublic', 'category'], order: 'asc' },
  
  // Resources
  { collection: 'resources', fields: ['category', 'type'], order: 'asc' },
  { collection: 'resources', fields: ['computed.rating'], order: 'desc' },
  
  // Questions
  { collection: 'questions', fields: ['category', 'difficulty'], order: 'asc' },
];

/**
 * Calcular el peso de un documento (para estimar costos)
 */
export function calculateDocumentWeight(doc: any): {
  size: number;
  complexity: 'simple' | 'medium' | 'complex';
  recommendation: string;
} {
  const json = JSON.stringify(doc);
  const size = new Blob([json]).size;

  let complexity: 'simple' | 'medium' | 'complex' = 'simple';
  let recommendation = '';

  if (size < 10 * 1024) {
    // < 10KB
    complexity = 'simple';
    recommendation = 'Tamaño óptimo';
  } else if (size < 100 * 1024) {
    // < 100KB
    complexity = 'medium';
    recommendation = 'Considera dividir en subdocumentos';
  } else {
    // > 100KB
    complexity = 'complex';
    recommendation = 'URGENTE: Dividir en múltiples documentos o usar chunking';
  }

  return { size, complexity, recommendation };
}

/**
 * Estrategia de sharding para colecciones grandes
 */
export function getShardKey(id: string, shardCount: number = 10): string {
  // Hash simple para distribuir uniformemente
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = ((hash << 5) - hash) + id.charCodeAt(i);
    hash = hash & hash;
  }
  
  const shardIndex = Math.abs(hash) % shardCount;
  return `shard_${shardIndex}`;
}

/**
 * Estructura de documento con sharding
 */
export interface ShardedDocument<T> {
  shardKey: string;
  data: T;
  metadata: {
    createdAt: number;
    updatedAt: number;
  };
}

/**
 * Crear documento con sharding
 */
export function createShardedDocument<T>(id: string, data: T): ShardedDocument<T> {
  return {
    shardKey: getShardKey(id),
    data,
    metadata: {
      createdAt: Date.now(),
      updatedAt: Date.now(),
    },
  };
}

/**
 * Queries optimizados comunes
 */
export const OPTIMIZED_QUERIES = {
  // Roadmaps del usuario (solo IDs primero, luego fetch details si necesario)
  userRoadmaps: (userId: string) => ({
    collection: 'roadmaps',
    where: [['createdBy', '==', userId]],
    select: ['id', 'title', 'stats.progressPercent'], // Solo campos necesarios
    limit: 20,
  }),

  // Roadmaps públicos con paginación
  publicRoadmaps: (category?: string, page: number = 0, pageSize: number = 10) => ({
    collection: 'roadmaps',
    where: [
      ['isPublic', '==', true],
      ...(category ? [['category', '==', category]] : []),
    ],
    orderBy: ['metadata.updatedAt', 'desc'],
    limit: pageSize,
    offset: page * pageSize,
  }),

  // Milestones completados (para estadísticas)
  completedMilestones: (roadmapId: string) => ({
    collection: 'roadmaps',
    doc: roadmapId,
    select: ['milestones'], // Solo milestones
    transform: (data: Roadmap) => data.milestones.filter(m => m.completed),
  }),
};

/**
 * Batch read helper
 */
export function createBatchReadPlan<T>(
  ids: string[],
  batchSize: number = 10
): string[][] {
  const batches: string[][] = [];
  
  for (let i = 0; i < ids.length; i += batchSize) {
    batches.push(ids.slice(i, i + batchSize));
  }

  console.log(`📦 [Batch Plan] ${ids.length} IDs split into ${batches.length} batches`);
  
  return batches;
}

/**
 * Prefetch strategy
 * Cargar datos relacionados de forma inteligente
 */
export interface PrefetchPlan {
  primary: string[]; // IDs a cargar primero
  secondary: string[]; // IDs a cargar después (en background)
  priority: 'high' | 'medium' | 'low';
}

export function createPrefetchPlan(
  viewedItemId: string,
  relatedItems: string[],
  userHistory: string[]
): PrefetchPlan {
  // Machine learning simple: predecir qué verá después
  const recentHistory = userHistory.slice(-5);
  const predictions = relatedItems.filter(id => !recentHistory.includes(id));

  return {
    primary: [viewedItemId],
    secondary: predictions.slice(0, 3), // Top 3 predicciones
    priority: 'high',
  };
}
