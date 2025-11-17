'use client';

import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Database, Trash2, RefreshCw } from 'lucide-react';
import { cacheService } from '@/lib/cache-service';

export function CacheStatsWidget() {
  const [stats, setStats] = useState(cacheService.getStats());
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    
    const interval = setInterval(() => {
      setStats(cacheService.getStats());
    }, 1000);

    return () => clearInterval(interval);
  }, [isOpen]);

  const handleClearCache = () => {
    if (confirm('¿Estás seguro de que quieres limpiar todo el caché?')) {
      cacheService.clear();
      setStats(cacheService.getStats());
    }
  };

  const handleRefresh = () => {
    setStats(cacheService.getStats());
  };

  if (!isOpen) {
    return (
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setIsOpen(true)}
        className="fixed bottom-4 right-4 z-50"
        title="Cache Stats"
      >
        <Database className="w-4 h-4" />
      </Button>
    );
  }

  return (
    <Card className="fixed bottom-4 right-4 z-50 p-4 w-80 shadow-lg">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Database className="w-5 h-5" />
          <h3 className="font-semibold">Caché Stats</h3>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsOpen(false)}
          className="h-6 w-6 p-0"
        >
          ✕
        </Button>
      </div>

      <div className="space-y-3">
        {/* Tamaño del caché */}
        <div className="flex justify-between items-center">
          <span className="text-sm text-muted-foreground">Entradas:</span>
          <Badge variant="secondary">
            {stats.size} / {stats.maxSize}
          </Badge>
        </div>

        {/* Utilización */}
        <div>
          <div className="flex justify-between items-center mb-1">
            <span className="text-sm text-muted-foreground">Utilización:</span>
            <span className="text-sm font-medium">
              {stats.utilizationPercent.toFixed(1)}%
            </span>
          </div>
          <div className="w-full bg-secondary h-2 rounded-full overflow-hidden">
            <div
              className="bg-primary h-full transition-all duration-300"
              style={{ width: `${stats.utilizationPercent}%` }}
            />
          </div>
        </div>

        {/* Hits totales */}
        <div className="flex justify-between items-center">
          <span className="text-sm text-muted-foreground">Hits totales:</span>
          <Badge variant="outline">{stats.totalHits}</Badge>
        </div>

        {/* Hits promedio */}
        <div className="flex justify-between items-center">
          <span className="text-sm text-muted-foreground">Hits promedio:</span>
          <Badge variant="outline">{stats.averageHits.toFixed(2)}</Badge>
        </div>

        {/* Edad del caché */}
        {stats.size > 0 && (
          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Entrada más antigua:</span>
            <span className="text-xs">
              {Math.floor((Date.now() - stats.oldestEntry) / 1000)}s
            </span>
          </div>
        )}

        {/* Botones de acción */}
        <div className="flex gap-2 pt-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            className="flex-1"
          >
            <RefreshCw className="w-3 h-3 mr-1" />
            Actualizar
          </Button>
          <Button
            variant="destructive"
            size="sm"
            onClick={handleClearCache}
            className="flex-1"
          >
            <Trash2 className="w-3 h-3 mr-1" />
            Limpiar
          </Button>
        </div>
      </div>
    </Card>
  );
}
