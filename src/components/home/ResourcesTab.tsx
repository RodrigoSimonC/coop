'use client';

import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, Library } from 'lucide-react';
import ResourceCard from '@/components/learning/ResourceCard';
import { CreateResourceDialog } from '@/components/dialogs/CreateResourceDialog';
import { Category, SubCategory, Resource } from '@/types/learning';

interface ResourcesTabProps {
  categories: Category[];
  subCategories: SubCategory[];
  resources: Resource[];
  roadmaps: any[]; // Roadmap[]
  filteredResources: Resource[];
  searchQuery: string;
  selectedCategory: string;
  onSearchChange: (query: string) => void;
  onCategoryChange: (category: string) => void;
  onCreateResource: (data: any) => boolean;
  onViewResource: (resource: Resource) => void;
}

export function ResourcesTab({
  categories,
  subCategories,
  roadmaps,
  filteredResources,
  searchQuery,
  selectedCategory,
  onSearchChange,
  onCategoryChange,
  onCreateResource,
  onViewResource,
}: ResourcesTabProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              placeholder="Buscar recursos..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={selectedCategory} onValueChange={onCategoryChange}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Categoría" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas</SelectItem>
              {categories.map(cat => (
                <SelectItem key={cat.id} value={cat.id}>
                  {cat.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <CreateResourceDialog
          categories={categories}
          subCategories={subCategories}
          roadmaps={roadmaps}
          onCreateResource={onCreateResource}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {filteredResources.map(resource => (
          <ResourceCard
            key={resource.id}
            resource={resource}
            onComment={() => onViewResource(resource)}
            onView={() => onViewResource(resource)}
          />
        ))}
      </div>

      {filteredResources.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Library className="w-12 h-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No se encontraron recursos</h3>
            <p className="text-muted-foreground text-center mb-4">
              {searchQuery || selectedCategory !== 'all'
                ? 'Intenta con otros filtros de búsqueda'
                : '¡Sé el primero en compartir un recurso!'}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
