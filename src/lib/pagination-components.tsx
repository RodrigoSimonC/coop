'use client';

/**
 * Componentes de paginación con JSX
 */

import { useIntersectionObserver, type LoadMoreTriggerProps } from './pagination';

/**
 * Componente LoadMoreTrigger para scroll infinito
 */
export function LoadMoreTrigger({
  onLoadMore,
  hasMore,
  loading,
}: LoadMoreTriggerProps) {
  const triggerRef = useIntersectionObserver(() => {
    if (hasMore && !loading) {
      onLoadMore();
    }
  });

  if (!hasMore) return null;

  return (
    <div ref={triggerRef} className="w-full py-4 text-center">
      {loading ? (
        <div className="animate-pulse">Cargando más...</div>
      ) : (
        <div className="text-muted-foreground">Scroll para cargar más</div>
      )}
    </div>
  );
}
