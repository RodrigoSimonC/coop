/**
 * Sistema de caché persistente con IndexedDB
 * Permite almacenar más datos que localStorage (50MB+ vs 5-10MB)
 * Optimizado para Firebase free tier
 */

interface CacheEntry<T> {
  key: string;
  data: T | string; // Puede ser T o string comprimido
  timestamp: number;
  expiresAt: number;
  version: number;
  hash?: string; // Para detectar cambios sin leer todo el dato
  compressed?: boolean;
}

interface IndexedDBCacheConfig {
  dbName: string;
  storeName: string;
  version: number;
  defaultTTL: number;
}

const DEFAULT_CONFIG: IndexedDBCacheConfig = {
  dbName: 'learnhub_cache',
  storeName: 'data',
  version: 1,
  defaultTTL: 24 * 60 * 60 * 1000, // 24 horas (muy agresivo para minimizar Firebase reads)
};

class IndexedDBCache {
  private config: IndexedDBCacheConfig;
  private db: IDBDatabase | null = null;
  private initPromise: Promise<void> | null = null;

  constructor(config: Partial<IndexedDBCacheConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.initPromise = this.init();
  }

  /**
   * Inicializar IndexedDB
   */
  private async init(): Promise<void> {
    if (typeof window === 'undefined') return;

    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.config.dbName, this.config.version);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        console.log('✅ [IndexedDB] Initialized');
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        
        if (!db.objectStoreNames.contains(this.config.storeName)) {
          const store = db.createObjectStore(this.config.storeName, { keyPath: 'key' });
          store.createIndex('expiresAt', 'expiresAt', { unique: false });
          store.createIndex('timestamp', 'timestamp', { unique: false });
          console.log('🏗️ [IndexedDB] Store created');
        }
      };
    });
  }

  /**
   * Esperar inicialización
   */
  private async ensureInit(): Promise<void> {
    if (this.initPromise) {
      await this.initPromise;
    }
  }

  /**
   * Obtener dato del caché
   */
  async get<T>(key: string): Promise<T | null> {
    await this.ensureInit();
    if (!this.db) return null;

    return new Promise((resolve) => {
      const transaction = this.db!.transaction(this.config.storeName, 'readonly');
      const store = transaction.objectStore(this.config.storeName);
      const request = store.get(key);

      request.onsuccess = () => {
        const entry: CacheEntry<T> | undefined = request.result;

        if (!entry) {
          console.log(`📦 [IndexedDB] MISS: ${key}`);
          resolve(null);
          return;
        }

        // Verificar expiración
        if (Date.now() > entry.expiresAt) {
          console.log(`⏰ [IndexedDB] EXPIRED: ${key}`);
          this.delete(key); // No await para no bloquear
          resolve(null);
          return;
        }

        // Descomprimir si es necesario
        const data = entry.compressed ? this.decompress(entry.data) : entry.data;
        
        console.log(`✅ [IndexedDB] HIT: ${key}`);
        resolve(data as T);
      };

      request.onerror = () => {
        console.error(`❌ [IndexedDB] GET ERROR: ${key}`, request.error);
        resolve(null);
      };
    });
  }

  /**
   * Guardar dato en caché
   */
  async set<T>(key: string, data: T, customTTL?: number): Promise<void> {
    await this.ensureInit();
    if (!this.db) return;

    const ttl = customTTL || this.config.defaultTTL;
    
    // Comprimir datos grandes (>10KB)
    const dataString = JSON.stringify(data);
    const shouldCompress = dataString.length > 10000;
    const finalData = shouldCompress ? this.compress(data) : data;

    const entry: CacheEntry<T> = {
      key,
      data: finalData,
      timestamp: Date.now(),
      expiresAt: Date.now() + ttl,
      version: this.config.version,
      hash: this.hashData(dataString),
      compressed: shouldCompress,
    };

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(this.config.storeName, 'readwrite');
      const store = transaction.objectStore(this.config.storeName);
      const request = store.put(entry);

      request.onsuccess = () => {
        console.log(`💾 [IndexedDB] SET: ${key} (${shouldCompress ? 'compressed' : 'raw'}, ttl: ${ttl}ms)`);
        resolve();
      };

      request.onerror = () => {
        console.error(`❌ [IndexedDB] SET ERROR: ${key}`, request.error);
        reject(request.error);
      };
    });
  }

  /**
   * Verificar si hay cambios sin leer todo el dato
   */
  async hasChanged(key: string, newData: any): Promise<boolean> {
    await this.ensureInit();
    if (!this.db) return true;

    return new Promise((resolve) => {
      const transaction = this.db!.transaction(this.config.storeName, 'readonly');
      const store = transaction.objectStore(this.config.storeName);
      const request = store.get(key);

      request.onsuccess = () => {
        const entry: CacheEntry<any> | undefined = request.result;
        
        if (!entry) {
          resolve(true); // No existe, hay cambio
          return;
        }

        const newHash = this.hashData(JSON.stringify(newData));
        const changed = entry.hash !== newHash;
        
        console.log(`🔍 [IndexedDB] HASH CHECK: ${key} - ${changed ? 'CHANGED' : 'UNCHANGED'}`);
        resolve(changed);
      };

      request.onerror = () => resolve(true); // En caso de error, asumir cambio
    });
  }

  /**
   * Eliminar dato
   */
  async delete(key: string): Promise<void> {
    await this.ensureInit();
    if (!this.db) return;

    return new Promise((resolve) => {
      const transaction = this.db!.transaction(this.config.storeName, 'readwrite');
      const store = transaction.objectStore(this.config.storeName);
      const request = store.delete(key);

      request.onsuccess = () => {
        console.log(`🗑️ [IndexedDB] DELETED: ${key}`);
        resolve();
      };

      request.onerror = () => {
        console.error(`❌ [IndexedDB] DELETE ERROR: ${key}`, request.error);
        resolve();
      };
    });
  }

  /**
   * Eliminar entradas expiradas (ejecutar periódicamente)
   */
  async cleanup(): Promise<number> {
    await this.ensureInit();
    if (!this.db) return 0;

    return new Promise((resolve) => {
      const now = Date.now();
      let deleted = 0;

      const transaction = this.db!.transaction(this.config.storeName, 'readwrite');
      const store = transaction.objectStore(this.config.storeName);
      const index = store.index('expiresAt');
      const range = IDBKeyRange.upperBound(now);
      const request = index.openCursor(range);

      request.onsuccess = (event) => {
        const cursor = (event.target as IDBRequest).result;
        if (cursor) {
          cursor.delete();
          deleted++;
          cursor.continue();
        } else {
          console.log(`🧹 [IndexedDB] CLEANUP: Deleted ${deleted} expired entries`);
          resolve(deleted);
        }
      };

      request.onerror = () => {
        console.error('❌ [IndexedDB] CLEANUP ERROR', request.error);
        resolve(0);
      };
    });
  }

  /**
   * Limpiar todo
   */
  async clear(): Promise<void> {
    await this.ensureInit();
    if (!this.db) return;

    return new Promise((resolve) => {
      const transaction = this.db!.transaction(this.config.storeName, 'readwrite');
      const store = transaction.objectStore(this.config.storeName);
      const request = store.clear();

      request.onsuccess = () => {
        console.log('🧹 [IndexedDB] CLEARED ALL');
        resolve();
      };

      request.onerror = () => {
        console.error('❌ [IndexedDB] CLEAR ERROR', request.error);
        resolve();
      };
    });
  }

  /**
   * Obtener estadísticas del caché
   */
  async getStats(): Promise<{ count: number; oldestEntry: number; newestEntry: number }> {
    await this.ensureInit();
    if (!this.db) return { count: 0, oldestEntry: 0, newestEntry: 0 };

    return new Promise((resolve) => {
      const transaction = this.db!.transaction(this.config.storeName, 'readonly');
      const store = transaction.objectStore(this.config.storeName);
      const countRequest = store.count();

      countRequest.onsuccess = () => {
        const count = countRequest.result;
        
        if (count === 0) {
          resolve({ count: 0, oldestEntry: 0, newestEntry: 0 });
          return;
        }

        const index = store.index('timestamp');
        let oldest = 0;
        let newest = 0;

        const oldestRequest = index.openCursor(null, 'next');
        oldestRequest.onsuccess = (e) => {
          const cursor = (e.target as IDBRequest).result;
          if (cursor) {
            oldest = cursor.value.timestamp;
          }

          const newestRequest = index.openCursor(null, 'prev');
          newestRequest.onsuccess = (e2) => {
            const cursor2 = (e2.target as IDBRequest).result;
            if (cursor2) {
              newest = cursor2.value.timestamp;
            }
            resolve({ count, oldestEntry: oldest, newestEntry: newest });
          };
        };
      };

      countRequest.onerror = () => resolve({ count: 0, oldestEntry: 0, newestEntry: 0 });
    });
  }

  /**
   * Hash simple para detectar cambios
   */
  private hashData(data: string): string {
    let hash = 0;
    for (let i = 0; i < data.length; i++) {
      const char = data.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32bit integer
    }
    return hash.toString(36);
  }

  /**
   * Comprimir datos (simple base64 + RLE para texto repetitivo)
   */
  private compress(data: any): string {
    const json = JSON.stringify(data);
    // Simple RLE para JSON repetitivo
    return json.replace(/(.)\1{2,}/g, (match, char) => `${char}*${match.length}`);
  }

  /**
   * Descomprimir datos
   */
  private decompress(compressed: any): any {
    if (typeof compressed !== 'string') return compressed;
    
    const decompressed = compressed.replace(/(.)\*(\d+)/g, (_, char, count) => 
      char.repeat(parseInt(count))
    );
    
    try {
      return JSON.parse(decompressed);
    } catch {
      return compressed;
    }
  }
}

// Instancia singleton
export const indexedDBCache = new IndexedDBCache({
  defaultTTL: 24 * 60 * 60 * 1000, // 24 horas para minimizar Firebase reads
});

// Limpiar expirados cada hora
if (typeof window !== 'undefined') {
  setInterval(() => {
    indexedDBCache.cleanup();
  }, 60 * 60 * 1000);
}
