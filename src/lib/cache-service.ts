/**
 * Sistema de caché inteligente con estrategias de invalidación
 */

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  expiresAt: number;
  version: number;
  hits: number;
}

interface CacheConfig {
  ttl: number; // Time to live en miliseconds
  maxSize: number; // Máximo número de entradas
  version: number; // Versión del esquema de datos
}

const DEFAULT_CONFIG: CacheConfig = {
  ttl: 5 * 60 * 1000, // 5 minutos
  maxSize: 100,
  version: 1,
};

class CacheService {
  private cache: Map<string, CacheEntry<any>> = new Map();
  private config: CacheConfig;
  private accessOrder: string[] = []; // Para LRU (Least Recently Used)

  constructor(config: Partial<CacheConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.loadFromStorage();
    
    // Limpiar caché expirado cada minuto
    setInterval(() => this.cleanup(), 60 * 1000);
  }

  /**
   * Obtener dato del caché
   */
  get<T>(key: string): T | null {
    const entry = this.cache.get(key);

    if (!entry) {
      console.log(`📦 [Cache] MISS: ${key}`);
      return null;
    }

    // Verificar si expiró
    if (Date.now() > entry.expiresAt) {
      console.log(`⏰ [Cache] EXPIRED: ${key}`);
      this.cache.delete(key);
      this.removeFromAccessOrder(key);
      return null;
    }

    // Verificar versión
    if (entry.version !== this.config.version) {
      console.log(`🔄 [Cache] VERSION MISMATCH: ${key}`);
      this.cache.delete(key);
      this.removeFromAccessOrder(key);
      return null;
    }

    // Actualizar hits y orden de acceso (LRU)
    entry.hits++;
    this.updateAccessOrder(key);
    
    console.log(`✅ [Cache] HIT: ${key} (hits: ${entry.hits})`);
    return entry.data as T;
  }

  /**
   * Guardar dato en caché
   */
  set<T>(key: string, data: T, customTtl?: number): void {
    const ttl = customTtl || this.config.ttl;
    
    // Si el caché está lleno, eliminar el menos usado (LRU)
    if (this.cache.size >= this.config.maxSize && !this.cache.has(key)) {
      this.evictLRU();
    }

    const entry: CacheEntry<T> = {
      data,
      timestamp: Date.now(),
      expiresAt: Date.now() + ttl,
      version: this.config.version,
      hits: 0,
    };

    this.cache.set(key, entry);
    this.updateAccessOrder(key);
    
    console.log(`💾 [Cache] SET: ${key} (ttl: ${ttl}ms)`);
    
    // Persistir en localStorage para sobrevivir recargas
    this.saveToStorage();
  }

  /**
   * Invalidar dato específico
   */
  invalidate(key: string): void {
    if (this.cache.delete(key)) {
      this.removeFromAccessOrder(key);
      console.log(`🗑️ [Cache] INVALIDATED: ${key}`);
      this.saveToStorage();
    }
  }

  /**
   * Invalidar por patrón (regex)
   */
  invalidatePattern(pattern: RegExp): void {
    let count = 0;
    for (const key of this.cache.keys()) {
      if (pattern.test(key)) {
        this.cache.delete(key);
        this.removeFromAccessOrder(key);
        count++;
      }
    }
    console.log(`🗑️ [Cache] INVALIDATED PATTERN: ${pattern} (${count} entries)`);
    if (count > 0) this.saveToStorage();
  }

  /**
   * Invalidar todo
   */
  clear(): void {
    this.cache.clear();
    this.accessOrder = [];
    console.log('🧹 [Cache] CLEARED ALL');
    this.saveToStorage();
  }

  /**
   * Limpiar entradas expiradas
   */
  private cleanup(): void {
    const now = Date.now();
    let cleaned = 0;

    for (const [key, entry] of this.cache.entries()) {
      if (now > entry.expiresAt) {
        this.cache.delete(key);
        this.removeFromAccessOrder(key);
        cleaned++;
      }
    }

    if (cleaned > 0) {
      console.log(`🧹 [Cache] CLEANUP: Removed ${cleaned} expired entries`);
      this.saveToStorage();
    }
  }

  /**
   * Eliminar la entrada menos usada (LRU)
   */
  private evictLRU(): void {
    if (this.accessOrder.length === 0) return;

    const lruKey = this.accessOrder[0];
    this.cache.delete(lruKey);
    this.accessOrder.shift();
    
    console.log(`🚮 [Cache] EVICTED LRU: ${lruKey}`);
  }

  /**
   * Actualizar orden de acceso (mover al final = más reciente)
   */
  private updateAccessOrder(key: string): void {
    this.removeFromAccessOrder(key);
    this.accessOrder.push(key);
  }

  /**
   * Remover de orden de acceso
   */
  private removeFromAccessOrder(key: string): void {
    const index = this.accessOrder.indexOf(key);
    if (index > -1) {
      this.accessOrder.splice(index, 1);
    }
  }

  /**
   * Guardar caché en localStorage
   */
  private saveToStorage(): void {
    if (typeof window === 'undefined') return;

    try {
      const serialized = JSON.stringify({
        entries: Array.from(this.cache.entries()),
        accessOrder: this.accessOrder,
        config: this.config,
      });
      localStorage.setItem('learnhub_cache', serialized);
    } catch (error) {
      console.error('❌ [Cache] Failed to save to storage:', error);
    }
  }

  /**
   * Cargar caché desde localStorage
   */
  private loadFromStorage(): void {
    if (typeof window === 'undefined') return;

    try {
      const serialized = localStorage.getItem('learnhub_cache');
      if (!serialized) return;

      const { entries, accessOrder, config } = JSON.parse(serialized);
      
      // Verificar compatibilidad de versión
      if (config.version !== this.config.version) {
        console.log('🔄 [Cache] Version changed, clearing cache');
        localStorage.removeItem('learnhub_cache');
        return;
      }

      this.cache = new Map(entries);
      this.accessOrder = accessOrder;
      
      // Limpiar entradas expiradas
      this.cleanup();
      
      console.log(`📦 [Cache] Loaded ${this.cache.size} entries from storage`);
    } catch (error) {
      console.error('❌ [Cache] Failed to load from storage:', error);
      localStorage.removeItem('learnhub_cache');
    }
  }

  /**
   * Obtener estadísticas del caché
   */
  getStats() {
    let totalHits = 0;
    let oldestTimestamp = Date.now();
    let newestTimestamp = 0;

    for (const entry of this.cache.values()) {
      totalHits += entry.hits;
      if (entry.timestamp < oldestTimestamp) oldestTimestamp = entry.timestamp;
      if (entry.timestamp > newestTimestamp) newestTimestamp = entry.timestamp;
    }

    return {
      size: this.cache.size,
      maxSize: this.config.maxSize,
      totalHits,
      averageHits: this.cache.size > 0 ? totalHits / this.cache.size : 0,
      oldestEntry: oldestTimestamp,
      newestEntry: newestTimestamp,
      utilizationPercent: (this.cache.size / this.config.maxSize) * 100,
    };
  }
}

// Singleton instance
export const cacheService = new CacheService({
  ttl: 5 * 60 * 1000, // 5 minutos
  maxSize: 100,
  version: 1,
});

// Funciones helper para usar con hooks
export function getCached<T>(key: string): T | null {
  return cacheService.get<T>(key);
}

export function setCached<T>(key: string, data: T, ttl?: number): void {
  cacheService.set(key, data, ttl);
}

export function invalidateCache(key: string): void {
  cacheService.invalidate(key);
}

export function invalidateCachePattern(pattern: RegExp): void {
  cacheService.invalidatePattern(pattern);
}

// Estrategias de caché para diferentes tipos de datos
export const CacheStrategies = {
  // Caché de lectura pesada (datos que cambian poco)
  LONG_TERM: 30 * 60 * 1000, // 30 minutos
  
  // Caché estándar
  STANDARD: 5 * 60 * 1000, // 5 minutos
  
  // Caché de corta duración (datos que cambian frecuentemente)
  SHORT_TERM: 60 * 1000, // 1 minuto
  
  // Caché de sesión (solo mientras la página está abierta)
  SESSION: 0, // No persiste en localStorage
};

// Keys de caché predefinidas
export const CacheKeys = {
  QUESTIONS: 'questions',
  RESOURCES: 'resources',
  ROADMAPS: 'roadmaps',
  CATEGORIES: 'categories',
  SUBCATEGORIES: 'subcategories',
  
  // Queries específicas
  questionsByCategory: (categoryId: string) => `questions:category:${categoryId}`,
  resourcesByCategory: (categoryId: string) => `resources:category:${categoryId}`,
  roadmapsByCategory: (categoryId: string) => `roadmaps:category:${categoryId}`,
  
  // Detalles
  questionDetail: (id: string) => `question:${id}`,
  resourceDetail: (id: string) => `resource:${id}`,
  roadmapDetail: (id: string) => `roadmap:${id}`,
};
