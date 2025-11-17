/**
 * Hook para trackear automáticamente el uso de Firebase
 * Monitorea reads, writes, deletes y alerta si se acerca al límite
 */

import { useEffect, useState, useCallback } from 'react';
import { toast } from '@/hooks/use-toast';

interface FirebaseUsage {
  reads: number;
  writes: number;
  deletes: number;
  lastReset: number;
}

const DAILY_LIMITS = {
  reads: 50000,
  writes: 20000,
  deletes: 20000,
};

const STORAGE_KEY = 'firebase_daily_usage';
const ALERT_THRESHOLDS = [50, 80, 90, 95]; // Alert at these percentages

class FirebaseUsageTracker {
  private usage: FirebaseUsage;
  private alertedThresholds: Set<string>;

  constructor() {
    this.usage = this.loadUsage();
    this.alertedThresholds = new Set();
    this.checkAndResetDaily();
  }

  /**
   * Cargar uso desde localStorage
   */
  private loadUsage(): FirebaseUsage {
    if (typeof window === 'undefined') {
      return { reads: 0, writes: 0, deletes: 0, lastReset: Date.now() };
    }

    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (error) {
      console.error('Error loading usage:', error);
    }

    return { reads: 0, writes: 0, deletes: 0, lastReset: Date.now() };
  }

  /**
   * Guardar uso en localStorage
   */
  private saveUsage(): void {
    if (typeof window === 'undefined') return;

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.usage));
    } catch (error) {
      console.error('Error saving usage:', error);
    }
  }

  /**
   * Verificar y resetear si pasó un día
   */
  private checkAndResetDaily(): void {
    const now = Date.now();
    const dayInMs = 24 * 60 * 60 * 1000;
    
    if (now - this.usage.lastReset > dayInMs) {
      console.log('🔄 [Usage Tracker] Resetting daily usage counters');
      this.usage = { reads: 0, writes: 0, deletes: 0, lastReset: now };
      this.alertedThresholds.clear();
      this.saveUsage();
    }
  }

  /**
   * Trackear operación
   */
  track(type: 'reads' | 'writes' | 'deletes', count: number = 1): void {
    this.checkAndResetDaily();
    
    this.usage[type] += count;
    this.saveUsage();

    const percent = (this.usage[type] / DAILY_LIMITS[type]) * 100;
    
    // Log cada 100 operaciones
    if (this.usage[type] % 100 === 0) {
      console.log(`📊 [Usage] ${type}: ${this.usage[type]} / ${DAILY_LIMITS[type]} (${percent.toFixed(1)}%)`);
    }

    // Alertar si cruza threshold
    this.checkThresholds(type, percent);
  }

  /**
   * Verificar thresholds y alertar
   */
  private checkThresholds(type: 'reads' | 'writes' | 'deletes', percent: number): void {
    for (const threshold of ALERT_THRESHOLDS) {
      const key = `${type}-${threshold}`;
      
      if (percent >= threshold && !this.alertedThresholds.has(key)) {
        this.alertedThresholds.add(key);
        this.showAlert(type, threshold, percent);
      }
    }
  }

  /**
   * Mostrar alerta
   */
  private showAlert(type: string, threshold: number, currentPercent: number): void {
    const remaining = DAILY_LIMITS[type as keyof typeof DAILY_LIMITS] - this.usage[type as keyof FirebaseUsage];
    
    let title = '';
    let description = '';
    let variant: 'default' | 'destructive' = 'default';

    if (threshold >= 95) {
      title = '🚨 Cuota casi agotada!';
      description = `${type}: ${currentPercent.toFixed(1)}% usado. Solo quedan ${remaining.toLocaleString()} operaciones hoy.`;
      variant = 'destructive';
    } else if (threshold >= 80) {
      title = '⚠️ Alto uso de cuota';
      description = `${type}: ${currentPercent.toFixed(1)}% usado. Quedan ${remaining.toLocaleString()} operaciones.`;
      variant = 'destructive';
    } else {
      title = `📊 ${threshold}% de cuota alcanzado`;
      description = `${type}: ${this.usage[type as keyof FirebaseUsage].toLocaleString()} / ${DAILY_LIMITS[type as keyof typeof DAILY_LIMITS].toLocaleString()}`;
    }

    if (typeof window !== 'undefined') {
      toast({ title, description, variant });
    }

    console.warn(`⚠️ [Usage Alert] ${title} - ${description}`);
  }

  /**
   * Obtener uso actual
   */
  getUsage(): FirebaseUsage {
    this.checkAndResetDaily();
    return { ...this.usage };
  }

  /**
   * Obtener porcentajes
   */
  getPercentages(): { reads: number; writes: number; deletes: number } {
    this.checkAndResetDaily();
    return {
      reads: (this.usage.reads / DAILY_LIMITS.reads) * 100,
      writes: (this.usage.writes / DAILY_LIMITS.writes) * 100,
      deletes: (this.usage.deletes / DAILY_LIMITS.deletes) * 100,
    };
  }

  /**
   * Resetear manualmente
   */
  reset(): void {
    this.usage = { reads: 0, writes: 0, deletes: 0, lastReset: Date.now() };
    this.alertedThresholds.clear();
    this.saveUsage();
    console.log('🔄 [Usage Tracker] Manual reset performed');
  }

  /**
   * Verificar si está cerca del límite
   */
  isNearLimit(type: 'reads' | 'writes' | 'deletes', threshold: number = 90): boolean {
    this.checkAndResetDaily();
    const percent = (this.usage[type] / DAILY_LIMITS[type]) * 100;
    return percent >= threshold;
  }
}

// Instancia singleton
const usageTracker = new FirebaseUsageTracker();

/**
 * Hook de React para tracking de Firebase
 */
export function useFirebaseUsage() {
  const [usage, setUsage] = useState<FirebaseUsage>(usageTracker.getUsage());
  const [percentages, setPercentages] = useState(usageTracker.getPercentages());

  useEffect(() => {
    // Actualizar cada 5 segundos
    const interval = setInterval(() => {
      setUsage(usageTracker.getUsage());
      setPercentages(usageTracker.getPercentages());
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const track = useCallback((type: 'reads' | 'writes' | 'deletes', count: number = 1) => {
    usageTracker.track(type, count);
    setUsage(usageTracker.getUsage());
    setPercentages(usageTracker.getPercentages());
  }, []);

  const reset = useCallback(() => {
    usageTracker.reset();
    setUsage(usageTracker.getUsage());
    setPercentages(usageTracker.getPercentages());
  }, []);

  const isNearLimit = useCallback((type: 'reads' | 'writes' | 'deletes', threshold: number = 90) => {
    return usageTracker.isNearLimit(type, threshold);
  }, []);

  return {
    usage,
    percentages,
    limits: DAILY_LIMITS,
    track,
    reset,
    isNearLimit,
  };
}

/**
 * Wrapper para fetch que trackea automáticamente
 */
export async function trackedFetch(url: string, options?: RequestInit): Promise<Response> {
  const method = options?.method?.toUpperCase() || 'GET';
  
  // Trackear basado en método
  if (method === 'GET' || method === 'HEAD') {
    usageTracker.track('reads');
  } else if (method === 'POST' || method === 'PUT' || method === 'PATCH') {
    usageTracker.track('writes');
  } else if (method === 'DELETE') {
    usageTracker.track('deletes');
  }

  return fetch(url, options);
}

/**
 * Wrapper para Firestore que trackea automáticamente
 * Ejemplo de uso con Firebase SDK
 */
export function createTrackedFirestore(firestore: any) {
  return {
    collection: (name: string) => {
      const collection = firestore.collection(name);
      
      return {
        ...collection,
        
        get: async () => {
          usageTracker.track('reads');
          return collection.get();
        },
        
        doc: (id: string) => {
          const doc = collection.doc(id);
          
          return {
            ...doc,
            
            get: async () => {
              usageTracker.track('reads');
              return doc.get();
            },
            
            set: async (data: any, options?: any) => {
              usageTracker.track('writes');
              return doc.set(data, options);
            },
            
            update: async (data: any) => {
              usageTracker.track('writes');
              return doc.update(data);
            },
            
            delete: async () => {
              usageTracker.track('deletes');
              return doc.delete();
            },
          };
        },
      };
    },
  };
}

// Exportar instancia para uso directo
export { usageTracker };
