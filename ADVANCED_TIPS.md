# 🔧 Advanced Tips & Troubleshooting

## 🎯 Optimizaciones Avanzadas

### 1. Caché Estratificado

Para diferentes tipos de datos, usa diferentes TTLs:

```typescript
import { CacheTTL } from '@/lib/firebase-optimizer';

// Datos estáticos (categorías, tags) - 7 días
const categories = await firebaseOptimizer.readList(
  'categories',
  fetchFunction,
  CacheTTL.static // 7 días
);

// Datos normales (roadmaps) - 24 horas
const roadmaps = await firebaseOptimizer.readList(
  'roadmaps',
  fetchFunction,
  CacheTTL.normal // 24 horas
);

// Datos frecuentes (stats, analytics) - 6 horas
const stats = await firebaseOptimizer.read(
  'stats',
  'user_123',
  fetchFunction,
  CacheTTL.frequent // 6 horas
);

// Datos real-time (notificaciones) - 5 minutos
const notifications = await firebaseOptimizer.readList(
  'notifications',
  fetchFunction,
  CacheTTL.realtime // 5 minutos
);
```

### 2. Prefetching Inteligente

Cargar datos que probablemente el usuario verá:

```typescript
import { createPrefetchPlan } from '@/lib/data-optimization';

function RoadmapDetail({ roadmapId }: { roadmapId: string }) {
  useEffect(() => {
    // Cargar roadmap actual
    loadRoadmap(roadmapId);

    // Prefetch roadmaps relacionados
    const plan = createPrefetchPlan(
      roadmapId,
      relatedRoadmapIds,
      userHistory
    );

    // Cargar en background
    plan.secondary.forEach(id => {
      firebaseOptimizer.read('roadmaps', id, () => fetchRoadmap(id));
    });
  }, [roadmapId]);
}
```

### 3. Virtualización para Listas Largas

Para listas de 1000+ items:

```typescript
import { useVirtualList } from '@/lib/pagination';

function LargeRoadmapList({ roadmaps }: { roadmaps: Roadmap[] }) {
  const {
    visibleItems,
    offsetY,
    totalHeight,
    handleScroll
  } = useVirtualList(
    roadmaps,
    80, // altura de cada item en px
    600 // altura del contenedor
  );

  return (
    <div 
      style={{ height: 600, overflow: 'auto' }}
      onScroll={handleScroll}
    >
      <div style={{ height: totalHeight, position: 'relative' }}>
        <div style={{ transform: `translateY(${offsetY}px)` }}>
          {visibleItems.map(roadmap => (
            <RoadmapCard key={roadmap.id} roadmap={roadmap} />
          ))}
        </div>
      </div>
    </div>
  );
}
```

### 4. Chunking para Documentos Grandes

Si un documento excede 1MB:

```typescript
import { prepareForStorage, retrieveFromStorage } from '@/lib/compression';

// Guardar
const { chunks, metadata } = prepareForStorage(largeRoadmaps, {
  compress: true,
  maxChunkSize: 500 * 1024 // 500KB
});

// Guardar cada chunk
for (let i = 0; i < chunks.length; i++) {
  await firestore
    .collection('roadmaps_chunks')
    .doc(`${roadmapId}_chunk_${i}`)
    .set({ data: chunks[i] });
}

// Guardar metadata
await firestore
  .collection('roadmaps')
  .doc(roadmapId)
  .set({ metadata, chunkCount: chunks.length });

// Leer
const roadmapDoc = await firestore.collection('roadmaps').doc(roadmapId).get();
const { metadata: meta, chunkCount } = roadmapDoc.data();

const chunks = await Promise.all(
  Array.from({ length: chunkCount }, (_, i) =>
    firestore
      .collection('roadmaps_chunks')
      .doc(`${roadmapId}_chunk_${i}`)
      .get()
      .then(doc => doc.data().data)
  )
);

const roadmaps = retrieveFromStorage(chunks, meta);
```

### 5. Optimización de Búsqueda

Para búsquedas frecuentes, cachear resultados:

```typescript
const searchCache = new Map<string, any[]>();

async function searchRoadmaps(query: string) {
  // Normalizar query
  const normalizedQuery = query.toLowerCase().trim();
  
  // Check caché
  if (searchCache.has(normalizedQuery)) {
    console.log('🎯 Search cache HIT');
    return searchCache.get(normalizedQuery);
  }

  // Fetch desde Firebase (con caché)
  const results = await firebaseOptimizer.readList(
    'search',
    () => performSearch(normalizedQuery),
    5 * 60 * 1000 // 5 minutos
  );

  // Guardar en caché de búsqueda
  searchCache.set(normalizedQuery, results);

  return results;
}
```

---

## 🐛 Troubleshooting Común

### Problema 1: "QuotaExceededError" en IndexedDB

**Causa:** El navegador tiene límites de storage (generalmente 50-80% del espacio en disco disponible).

**Solución:**
```typescript
try {
  await indexedDBCache.set('key', data);
} catch (error) {
  if (error.name === 'QuotaExceededError') {
    console.warn('⚠️ Storage lleno, limpiando...');
    await indexedDBCache.cleanup(); // Limpiar expirados
    // O limpiar todo si es necesario
    await indexedDBCache.clear();
  }
}
```

### Problema 2: Service Worker no actualiza

**Causa:** Browser cachea el service worker.

**Solución:**
```typescript
// Forzar actualización
if ('serviceWorker' in navigator) {
  const registrations = await navigator.serviceWorker.getRegistrations();
  for (const registration of registrations) {
    await registration.update();
  }
  window.location.reload();
}
```

### Problema 3: Batch operations no ejecutan

**Causa:** El batch espera 2s o 10 operaciones. Si la página se cierra antes, se pierden.

**Solución:**
```typescript
// Antes de cerrar/navegar, forzar flush
window.addEventListener('beforeunload', () => {
  // Implementar flushBatch público
  // firebaseOptimizer.flushBatch();
});

// O hacer writes críticas sin batch
await firebaseOptimizer.write('roadmaps', id, data, writeFn);
```

### Problema 4: Caché "stale" (datos viejos)

**Causa:** TTL muy largo para datos que cambian frecuentemente.

**Solución:**
```typescript
// Opción 1: Reducir TTL
const data = await firebaseOptimizer.readList(
  'roadmaps',
  fetchFunction,
  6 * 60 * 60 * 1000 // 6 horas en vez de 24
);

// Opción 2: Invalidar manualmente cuando hay cambios
await firebaseOptimizer.invalidateCache('roadmaps');

// Opción 3: Stale-while-revalidate pattern
const cachedData = await indexedDBCache.get('roadmaps:list');
if (cachedData) {
  // Usar caché inmediatamente
  setRoadmaps(cachedData);
  
  // Actualizar en background
  fetchFreshData().then(freshData => {
    setRoadmaps(freshData);
    indexedDBCache.set('roadmaps:list', freshData);
  });
}
```

### Problema 5: Alto uso de memoria

**Causa:** Caches en memoria muy grandes.

**Solución:**
```typescript
// Implementar LRU en memoria también
const memoryCache = new Map<string, any>();
const MAX_MEMORY_ITEMS = 100;

function setInMemoryCache(key: string, value: any) {
  if (memoryCache.size >= MAX_MEMORY_ITEMS) {
    // Eliminar el más viejo
    const firstKey = memoryCache.keys().next().value;
    memoryCache.delete(firstKey);
  }
  memoryCache.set(key, value);
}
```

### Problema 6: Errores de CORS con Service Worker

**Causa:** Service Worker no puede interceptar requests cross-origin sin CORS headers.

**Solución:**
```typescript
// En sw.js, solo cachear same-origin
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  
  // Ignorar cross-origin
  if (url.origin !== self.location.origin) {
    return;
  }
  
  // ... resto del código
});
```

---

## 📊 Monitoreo Avanzado

### Custom Metrics con Web Vitals

```typescript
import { getCLS, getFID, getLCP } from 'web-vitals';

function sendToAnalytics({ name, delta, id }: any) {
  console.log(`📊 ${name}: ${delta}ms`);
  
  // Enviar a tu analytics
  // track({ metric: name, value: delta, id });
}

getCLS(sendToAnalytics);
getFID(sendToAnalytics);
getLCP(sendToAnalytics);
```

### Tracking de Cache Hit Rate

```typescript
class CacheMetrics {
  private hits = 0;
  private misses = 0;

  recordHit() {
    this.hits++;
  }

  recordMiss() {
    this.misses++;
  }

  getHitRate() {
    const total = this.hits + this.misses;
    return total > 0 ? (this.hits / total) * 100 : 0;
  }

  reset() {
    this.hits = 0;
    this.misses = 0;
  }
}

const metrics = new CacheMetrics();

// En tu código de caché
const cached = await indexedDBCache.get(key);
if (cached) {
  metrics.recordHit();
} else {
  metrics.recordMiss();
}

// Ver métricas
console.log(`Cache Hit Rate: ${metrics.getHitRate().toFixed(2)}%`);
```

---

## 🚀 Performance Tips

### 1. Preload Critical Resources

En `src/app/layout.tsx`:
```tsx
export default function RootLayout({ children }) {
  return (
    <html>
      <head>
        <link rel="preload" href="/fonts/inter.woff2" as="font" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://firestore.googleapis.com" />
        <link rel="dns-prefetch" href="https://firestore.googleapis.com" />
      </head>
      <body>{children}</body>
    </html>
  );
}
```

### 2. Code Splitting para Dashboard

```typescript
// Lazy load dashboard
const FirebaseOptimizationDashboard = dynamic(
  () => import('@/components/FirebaseOptimizationDashboard'),
  { ssr: false }
);
```

### 3. Debounce para Búsquedas

```typescript
import { useMemo } from 'react';
import debounce from 'lodash/debounce';

function SearchBar() {
  const debouncedSearch = useMemo(
    () => debounce(async (query: string) => {
      const results = await searchRoadmaps(query);
      setResults(results);
    }, 300),
    []
  );

  return (
    <input onChange={(e) => debouncedSearch(e.target.value)} />
  );
}
```

### 4. Intersection Observer para Lazy Images

```typescript
function LazyImage({ src, alt }: { src: string; alt: string }) {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '50px' }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <img
      ref={ref}
      src={isVisible ? src : '/placeholder.png'}
      alt={alt}
      loading="lazy"
    />
  );
}
```

---

## 🎓 Best Practices Checklist

### ✅ Caché
- [ ] TTL apropiado para cada tipo de dato
- [ ] Invalidación manual cuando hay cambios críticos
- [ ] Cleanup periódico de entradas expiradas
- [ ] Hash-based change detection habilitado

### ✅ Batching
- [ ] Usar `addToBatch()` para todas las escrituras no críticas
- [ ] Flush manual antes de cerrar página si es necesario
- [ ] Batch size apropiado (10 ops por defecto)

### ✅ Paginación
- [ ] Lazy loading para listas >20 items
- [ ] Virtualización para listas >100 items
- [ ] Scroll infinito en vez de "cargar más" botón

### ✅ Offline
- [ ] Service Worker registrado
- [ ] Assets críticos precacheados
- [ ] UI indica cuando está offline
- [ ] Background sync para writes offline

### ✅ Monitoreo
- [ ] Dashboard visible (debug mode)
- [ ] Alertas configuradas (80%, 90% thresholds)
- [ ] Logging habilitado en desarrollo
- [ ] Métricas enviadas a analytics

---

## 📚 Recursos Externos

### Firebase
- [Firestore Query Optimization](https://firebase.google.com/docs/firestore/query-data/queries)
- [Security Rules Best Practices](https://firebase.google.com/docs/firestore/security/rules-conditions)
- [Firestore Data Bundling](https://firebase.google.com/docs/firestore/bundles)

### Caching
- [HTTP Caching Guide](https://developer.mozilla.org/en-US/docs/Web/HTTP/Caching)
- [Cache API](https://developer.mozilla.org/en-US/docs/Web/API/Cache)
- [Cache-Control Headers](https://web.dev/http-cache/)

### Performance
- [Web Vitals](https://web.dev/vitals/)
- [Lighthouse CI](https://github.com/GoogleChrome/lighthouse-ci)
- [Bundle Analyzer](https://www.npmjs.com/package/@next/bundle-analyzer)

---

## 🎯 Próximos Pasos Avanzados

### 1. Implementar Edge Caching con Vercel

```typescript
// src/app/api/roadmaps/route.ts
export const config = {
  runtime: 'edge',
};

export async function GET() {
  const data = await fetchRoadmaps();
  
  return new Response(JSON.stringify(data), {
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
```

### 2. GraphQL con Fragment Colocation

```graphql
fragment RoadmapCard on Roadmap {
  id
  title
  stats {
    progressPercent
  }
  # Solo campos necesarios, no todo el documento
}
```

### 3. Optimistic UI Updates

```typescript
function updateRoadmap(id: string, updates: Partial<Roadmap>) {
  // Actualizar UI inmediatamente
  setRoadmaps(prev => prev.map(r => 
    r.id === id ? { ...r, ...updates } : r
  ));

  // Hacer el write en background
  firebaseOptimizer.write('roadmaps', id, updates, writeFn)
    .catch(() => {
      // Si falla, revertir
      toast({ title: 'Error', description: 'No se pudo guardar' });
      loadRoadmaps(); // Reload desde Firebase
    });
}
```

---

**¡Tu app ahora tiene optimizaciones enterprise-level! 🚀**
