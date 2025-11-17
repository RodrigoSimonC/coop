'use client';

/**
 * Sistema de paginación y lazy loading
 * Minimiza transferencia de datos y lecturas de Firebase
 */

export interface PaginationConfig {
  pageSize: number;
  currentPage: number;
  totalItems: number;
}

export interface PaginatedResult<T> {
  items: T[];
  hasMore: boolean;
  nextPage: number;
  totalPages: number;
}

/**
 * Paginar array en memoria
 */
export function paginateArray<T>(
  items: T[],
  page: number,
  pageSize: number
): PaginatedResult<T> {
  const totalPages = Math.ceil(items.length / pageSize);
  const startIndex = (page - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const paginatedItems = items.slice(startIndex, endIndex);

  return {
    items: paginatedItems,
    hasMore: page < totalPages,
    nextPage: page + 1,
    totalPages,
  };
}

/**
 * Hook para paginación con lazy loading
 */
import { useState, useCallback } from 'react';

export function usePagination<T>(
  allItems: T[],
  initialPageSize: number = 10
) {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(initialPageSize);
  const [loadedPages, setLoadedPages] = useState<Set<number>>(new Set([1]));

  const result = paginateArray(allItems, currentPage, pageSize);

  const loadNextPage = useCallback(() => {
    if (result.hasMore) {
      const nextPage = currentPage + 1;
      setCurrentPage(nextPage);
      setLoadedPages(prev => new Set([...prev, nextPage]));
    }
  }, [currentPage, result.hasMore]);

  const loadPreviousPage = useCallback(() => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  }, [currentPage]);

  const goToPage = useCallback((page: number) => {
    if (page >= 1 && page <= result.totalPages) {
      setCurrentPage(page);
      setLoadedPages(prev => new Set([...prev, page]));
    }
  }, [result.totalPages]);

  const reset = useCallback(() => {
    setCurrentPage(1);
    setLoadedPages(new Set([1]));
  }, []);

  // Calcular items acumulados (para scroll infinito)
  const cumulativeItems = allItems.slice(0, currentPage * pageSize);

  return {
    items: result.items,
    cumulativeItems, // Para scroll infinito
    hasMore: result.hasMore,
    currentPage,
    totalPages: result.totalPages,
    loadedPages: Array.from(loadedPages),
    loadNextPage,
    loadPreviousPage,
    goToPage,
    reset,
  };
}

/**
 * Hook para scroll infinito
 */
export function useInfiniteScroll<T>(
  allItems: T[],
  pageSize: number = 20
) {
  const [loadedCount, setLoadedCount] = useState(pageSize);

  const visibleItems = allItems.slice(0, loadedCount);
  const hasMore = loadedCount < allItems.length;

  const loadMore = useCallback(() => {
    if (hasMore) {
      setLoadedCount(prev => Math.min(prev + pageSize, allItems.length));
    }
  }, [hasMore, pageSize, allItems.length]);

  const reset = useCallback(() => {
    setLoadedCount(pageSize);
  }, [pageSize]);

  return {
    items: visibleItems,
    hasMore,
    loadMore,
    reset,
    loadedCount,
    totalCount: allItems.length,
  };
}

/**
 * Componente de Intersection Observer para lazy loading
 */
import { useEffect, useRef } from 'react';

export function useIntersectionObserver(
  onIntersect: () => void,
  options: IntersectionObserverInit = {}
) {
  const targetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const target = targetRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            onIntersect();
          }
        });
      },
      {
        threshold: 0.1,
        rootMargin: '100px',
        ...options,
      }
    );

    observer.observe(target);

    return () => {
      observer.disconnect();
    };
  }, [onIntersect, options]);

  return targetRef;
}

/**
 * Props para el componente LoadMoreTrigger
 * El componente está en pagination-components.tsx
 */
export interface LoadMoreTriggerProps {
  onLoadMore: () => void;
  hasMore: boolean;
  loading?: boolean;
}

/**
 * Virtualización simple para listas grandes
 */
export function useVirtualList<T>(
  items: T[],
  itemHeight: number,
  containerHeight: number
) {
  const [scrollTop, setScrollTop] = useState(0);

  const visibleStartIndex = Math.floor(scrollTop / itemHeight);
  const visibleEndIndex = Math.min(
    Math.ceil((scrollTop + containerHeight) / itemHeight),
    items.length
  );

  // Agregar buffer para smooth scrolling
  const bufferSize = 5;
  const startIndex = Math.max(0, visibleStartIndex - bufferSize);
  const endIndex = Math.min(items.length, visibleEndIndex + bufferSize);

  const visibleItems = items.slice(startIndex, endIndex);
  const offsetY = startIndex * itemHeight;
  const totalHeight = items.length * itemHeight;

  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop);
  }, []);

  return {
    visibleItems,
    offsetY,
    totalHeight,
    handleScroll,
    startIndex,
    endIndex,
  };
}
