/**
 * Sistema de sincronización inteligente con Firebase
 * Optimizado para minimizar reads/writes en free tier
 * 
 * Estrategias:
 * - Solo sync cuando hay cambios reales (hash comparison)
 * - Batch operations para múltiples documentos
 * - Timestamps para sync incremental
 * - Caché agresivo con IndexedDB
 */

import { indexedDBCache } from './indexeddb-cache';

interface SyncMetadata {
  lastSync: number;
  version: number;
  hash: string;
}

interface BatchOperation {
  type: 'set' | 'update' | 'delete';
  collection: string;
  id: string;
  data?: any;
}

class FirebaseOptimizer {
  private syncMetadata = new Map<string, SyncMetadata>();
  private pendingBatch: BatchOperation[] = [];
  private batchTimer: NodeJS.Timeout | null = null;
  private readonly BATCH_DELAY = 2000; // Esperar 2s para agrupar operaciones
  private readonly BATCH_SIZE = 10; // Máximo 10 ops por batch

  constructor() {
    this.loadSyncMetadata();
    
    // Cleanup de caché cada 6 horas
    if (typeof window !== 'undefined') {
      setInterval(() => {
        indexedDBCache.cleanup();
        console.log('🧹 [Firebase Optimizer] Periodic cleanup completed');
      }, 6 * 60 * 60 * 1000);
    }
  }

  /**
   * Leer con caché inteligente
   * Minimiza reads de Firebase usando IndexedDB
   */
  async read<T>(
    collection: string,
    id: string,
    fetchFn: () => Promise<T>,
    ttl?: number
  ): Promise<T> {
    const cacheKey = `${collection}:${id}`;
    
    // 1. Intentar caché primero
    const cached = await indexedDBCache.get<T>(cacheKey);
    if (cached !== null) {
      console.log(`🎯 [Firebase Optimizer] Cache HIT: ${cacheKey}`);
      return cached;
    }

    // 2. Fetch de Firebase
    console.log(`📡 [Firebase Optimizer] Fetching from Firebase: ${cacheKey}`);
    const data = await fetchFn();

    // 3. Guardar en caché
    await indexedDBCache.set(cacheKey, data, ttl);

    return data;
  }

  /**
   * Leer lista con caché
   */
  async readList<T>(
    collection: string,
    fetchFn: () => Promise<T[]>,
    ttl?: number
  ): Promise<T[]> {
    const cacheKey = `${collection}:list`;
    
    const cached = await indexedDBCache.get<T[]>(cacheKey);
    if (cached !== null) {
      console.log(`🎯 [Firebase Optimizer] Cache HIT (list): ${cacheKey}`);
      return cached;
    }

    console.log(`📡 [Firebase Optimizer] Fetching list from Firebase: ${cacheKey}`);
    const data = await fetchFn();
    
    await indexedDBCache.set(cacheKey, data, ttl);

    return data;
  }

  /**
   * Escribir con detección de cambios
   * Solo escribe si los datos realmente cambiaron
   */
  async write<T>(
    collection: string,
    id: string,
    data: T,
    writeFn: (data: T) => Promise<void>
  ): Promise<boolean> {
    const cacheKey = `${collection}:${id}`;

    // Verificar si hay cambios reales
    const hasChanged = await indexedDBCache.hasChanged(cacheKey, data);
    
    if (!hasChanged) {
      console.log(`⏭️ [Firebase Optimizer] No changes detected, skipping write: ${cacheKey}`);
      return false; // No hubo cambios, no gastar write
    }

    // Hay cambios, hacer el write
    console.log(`💾 [Firebase Optimizer] Writing to Firebase: ${cacheKey}`);
    await writeFn(data);

    // Actualizar caché
    await indexedDBCache.set(cacheKey, data);

    return true; // Se hizo el write
  }

  /**
   * Agregar operación al batch
   * Las operaciones se agrupan automáticamente
   */
  addToBatch(operation: BatchOperation): void {
    this.pendingBatch.push(operation);

    console.log(`📦 [Firebase Optimizer] Added to batch (${this.pendingBatch.length}/${this.BATCH_SIZE})`);

    // Si alcanzamos el tamaño máximo, ejecutar inmediatamente
    if (this.pendingBatch.length >= this.BATCH_SIZE) {
      this.flushBatch();
      return;
    }

    // Si no, esperar más operaciones
    if (this.batchTimer) {
      clearTimeout(this.batchTimer);
    }

    this.batchTimer = setTimeout(() => {
      this.flushBatch();
    }, this.BATCH_DELAY);
  }

  /**
   * Ejecutar batch pendiente
   */
  private async flushBatch(): Promise<void> {
    if (this.pendingBatch.length === 0) return;

    const batch = [...this.pendingBatch];
    this.pendingBatch = [];
    
    if (this.batchTimer) {
      clearTimeout(this.batchTimer);
      this.batchTimer = null;
    }

    console.log(`🚀 [Firebase Optimizer] Flushing batch: ${batch.length} operations`);

    // Agrupar por colección para optimizar
    const byCollection = new Map<string, BatchOperation[]>();
    
    for (const op of batch) {
      if (!byCollection.has(op.collection)) {
        byCollection.set(op.collection, []);
      }
      byCollection.get(op.collection)!.push(op);
    }

    // Aquí integrarías con tu cliente de Firebase
    // Por ahora solo logueamos
    for (const [collection, ops] of byCollection) {
      console.log(`  📁 ${collection}: ${ops.length} operations`);
      
      // TODO: Implementar batch write real con Firebase
      // const batch = firestore.batch();
      // for (const op of ops) {
      //   const ref = firestore.collection(collection).doc(op.id);
      //   if (op.type === 'set') batch.set(ref, op.data);
      //   if (op.type === 'update') batch.update(ref, op.data);
      //   if (op.type === 'delete') batch.delete(ref);
      // }
      // await batch.commit();
    }
  }

  /**
   * Invalidar caché (cuando sabes que hay nuevos datos en Firebase)
   */
  async invalidateCache(collection: string, id?: string): Promise<void> {
    if (id) {
      const cacheKey = `${collection}:${id}`;
      await indexedDBCache.delete(cacheKey);
      console.log(`🗑️ [Firebase Optimizer] Cache invalidated: ${cacheKey}`);
    } else {
      // Invalidar toda la colección
      await indexedDBCache.delete(`${collection}:list`);
      console.log(`🗑️ [Firebase Optimizer] Cache invalidated: ${collection}:list`);
    }
  }

  /**
   * Guardar metadata de sincronización
   */
  private loadSyncMetadata(): void {
    if (typeof window === 'undefined') return;

    try {
      const stored = localStorage.getItem('firebase_sync_metadata');
      if (stored) {
        const parsed = JSON.parse(stored);
        this.syncMetadata = new Map(Object.entries(parsed));
      }
    } catch (error) {
      console.error('Error loading sync metadata:', error);
    }
  }

  private saveSyncMetadata(): void {
    if (typeof window === 'undefined') return;

    try {
      const obj = Object.fromEntries(this.syncMetadata);
      localStorage.setItem('firebase_sync_metadata', JSON.stringify(obj));
    } catch (error) {
      console.error('Error saving sync metadata:', error);
    }
  }

  /**
   * Verificar si necesita sync basado en timestamp
   */
  needsSync(collection: string, id: string, maxAgeMs: number = 24 * 60 * 60 * 1000): boolean {
    const key = `${collection}:${id}`;
    const meta = this.syncMetadata.get(key);

    if (!meta) return true; // No hay metadata, hacer sync

    const age = Date.now() - meta.lastSync;
    return age > maxAgeMs;
  }

  /**
   * Marcar como sincronizado
   */
  markSynced(collection: string, id: string, data: any): void {
    const key = `${collection}:${id}`;
    const dataString = JSON.stringify(data);
    
    this.syncMetadata.set(key, {
      lastSync: Date.now(),
      version: 1,
      hash: this.hashData(dataString),
    });

    this.saveSyncMetadata();
  }

  /**
   * Obtener estadísticas de uso
   */
  async getStats(): Promise<{
    cacheHitRate: number;
    totalReads: number;
    totalWrites: number;
    pendingBatchSize: number;
    cacheStats: any;
  }> {
    const cacheStats = await indexedDBCache.getStats();

    return {
      cacheHitRate: 0, // TODO: implementar tracking
      totalReads: 0,
      totalWrites: 0,
      pendingBatchSize: this.pendingBatch.length,
      cacheStats,
    };
  }

  /**
   * Hash simple para comparación
   */
  private hashData(data: string): string {
    let hash = 0;
    for (let i = 0; i < data.length; i++) {
      const char = data.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return hash.toString(36);
  }
}

// Instancia singleton
export const firebaseOptimizer = new FirebaseOptimizer();

// Helper para crear keys consistentes
export const CacheKeys = {
  roadmap: (id: string) => `roadmaps:${id}`,
  roadmaps: () => 'roadmaps:list',
  resource: (id: string) => `resources:${id}`,
  resources: () => 'resources:list',
  question: (id: string) => `questions:${id}`,
  questions: () => 'questions:list',
  category: (id: string) => `categories:${id}`,
  categories: () => 'categories:list',
  user: (id: string) => `users:${id}`,
};

// TTLs recomendados para diferentes tipos de datos
export const CacheTTL = {
  static: 7 * 24 * 60 * 60 * 1000,      // 7 días - datos que casi nunca cambian
  normal: 24 * 60 * 60 * 1000,          // 24 horas - datos normales
  frequent: 6 * 60 * 60 * 1000,         // 6 horas - datos que cambian más
  realtime: 5 * 60 * 1000,              // 5 minutos - datos que necesitan estar frescos
};
