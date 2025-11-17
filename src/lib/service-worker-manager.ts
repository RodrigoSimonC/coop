/**
 * Cliente para registrar y gestionar Service Worker
 * Caché offline y reducción de transferencia de datos
 */

export class ServiceWorkerManager {
  private registration: ServiceWorkerRegistration | null = null;

  /**
   * Registrar service worker
   */
  async register(): Promise<boolean> {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
      console.log('[SW] Service Worker not supported');
      return false;
    }

    try {
      this.registration = await navigator.serviceWorker.register('/sw.js', {
        scope: '/',
      });

      console.log('[SW] Registered successfully');

      // Escuchar actualizaciones
      this.registration.addEventListener('updatefound', () => {
        const newWorker = this.registration!.installing;
        
        if (newWorker) {
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              console.log('[SW] New version available! Reload to update.');
              this.notifyUpdate();
            }
          });
        }
      });

      // Background sync (si está disponible)
      if ('sync' in this.registration) {
        console.log('[SW] Background Sync enabled');
      }

      return true;
    } catch (error) {
      console.error('[SW] Registration failed:', error);
      return false;
    }
  }

  /**
   * Notificar al usuario sobre actualización
   */
  private notifyUpdate(): void {
    if (typeof window === 'undefined') return;

    const updateBanner = document.createElement('div');
    updateBanner.innerHTML = `
      <div style="
        position: fixed;
        bottom: 20px;
        right: 20px;
        background: #000;
        color: #fff;
        padding: 16px 24px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        z-index: 9999;
        font-family: system-ui;
      ">
        <p style="margin: 0 0 8px 0; font-weight: 600;">Nueva versión disponible</p>
        <button onclick="window.location.reload()" style="
          background: #fff;
          color: #000;
          border: none;
          padding: 8px 16px;
          border-radius: 4px;
          cursor: pointer;
          font-weight: 500;
        ">Actualizar ahora</button>
      </div>
    `;

    document.body.appendChild(updateBanner);
  }

  /**
   * Desregistrar service worker
   */
  async unregister(): Promise<boolean> {
    if (!this.registration) return false;

    try {
      const success = await this.registration.unregister();
      console.log('[SW] Unregistered:', success);
      return success;
    } catch (error) {
      console.error('[SW] Unregister failed:', error);
      return false;
    }
  }

  /**
   * Limpiar caché
   */
  async clearCache(): Promise<void> {
    if (typeof window === 'undefined' || !('caches' in window)) return;

    try {
      const cacheNames = await caches.keys();
      await Promise.all(cacheNames.map((name) => caches.delete(name)));
      console.log('[SW] Cache cleared');
    } catch (error) {
      console.error('[SW] Clear cache failed:', error);
    }
  }

  /**
   * Obtener estadísticas de caché
   */
  async getCacheStats(): Promise<{
    cacheNames: string[];
    totalSize: number;
    itemCount: number;
  }> {
    if (typeof window === 'undefined' || !('caches' in window)) {
      return { cacheNames: [], totalSize: 0, itemCount: 0 };
    }

    try {
      const cacheNames = await caches.keys();
      let itemCount = 0;
      let totalSize = 0;

      for (const name of cacheNames) {
        const cache = await caches.open(name);
        const keys = await cache.keys();
        itemCount += keys.length;

        // Estimar tamaño
        for (const request of keys) {
          const response = await cache.match(request);
          if (response) {
            const blob = await response.blob();
            totalSize += blob.size;
          }
        }
      }

      return { cacheNames, totalSize, itemCount };
    } catch (error) {
      console.error('[SW] Get cache stats failed:', error);
      return { cacheNames: [], totalSize: 0, itemCount: 0 };
    }
  }

  /**
   * Precargar URLs críticas
   */
  async precache(urls: string[]): Promise<void> {
    if (!this.registration) {
      console.error('[SW] Not registered, cannot precache');
      return;
    }

    try {
      const cache = await caches.open('precache-v1');
      await cache.addAll(urls);
      console.log(`[SW] Precached ${urls.length} URLs`);
    } catch (error) {
      console.error('[SW] Precache failed:', error);
    }
  }

  /**
   * Verificar si está online
   */
  isOnline(): boolean {
    return typeof navigator !== 'undefined' ? navigator.onLine : true;
  }

  /**
   * Escuchar cambios de conectividad
   */
  onConnectivityChange(callback: (isOnline: boolean) => void): () => void {
    if (typeof window === 'undefined') return () => {};

    const handleOnline = () => callback(true);
    const handleOffline = () => callback(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }

  /**
   * Sincronizar datos pendientes
   */
  async syncPendingData(): Promise<void> {
    if (!this.registration || !('sync' in this.registration)) {
      console.log('[SW] Background Sync not supported');
      return;
    }

    try {
      await (this.registration as any).sync.register('sync-data');
      console.log('[SW] Background sync registered');
    } catch (error) {
      console.error('[SW] Background sync failed:', error);
    }
  }
}

// Instancia singleton
export const swManager = new ServiceWorkerManager();

// Auto-registrar en cliente
if (typeof window !== 'undefined') {
  window.addEventListener('load', () => {
    swManager.register();
  });
}

/**
 * Hook de React para Service Worker
 */
import { useEffect, useState } from 'react';

export function useServiceWorker() {
  const [isOnline, setIsOnline] = useState(true);
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const [cacheStats, setCacheStats] = useState({
    cacheNames: [] as string[],
    totalSize: 0,
    itemCount: 0,
  });

  useEffect(() => {
    // Registrar SW
    swManager.register();

    // Monitorear conectividad
    const cleanup = swManager.onConnectivityChange(setIsOnline);

    // Obtener stats de caché
    swManager.getCacheStats().then(setCacheStats);

    return cleanup;
  }, []);

  const clearCache = async () => {
    await swManager.clearCache();
    const stats = await swManager.getCacheStats();
    setCacheStats(stats);
  };

  const syncData = async () => {
    await swManager.syncPendingData();
  };

  return {
    isOnline,
    updateAvailable,
    cacheStats,
    clearCache,
    syncData,
  };
}
