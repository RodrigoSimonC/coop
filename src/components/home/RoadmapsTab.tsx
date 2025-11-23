'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, Map, FileJson } from 'lucide-react';
import RoadmapCard from '@/components/learning/RoadmapCard';
import { CreateRoadmapDialog } from '@/components/dialogs/CreateRoadmapDialog';
import ImportRoadmapDialog from '@/components/dialogs/ImportRoadmapDialog';
import { Category, SubCategory, Roadmap } from '@/types/learning';
import { toast } from 'sonner';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { getCurrentUser } from '@/lib/auth-service';

interface RoadmapsTabProps {
  categories: Category[];
  subCategories: SubCategory[];
  filteredRoadmaps: Roadmap[];
  searchQuery: string;
  selectedCategory: string;
  onSearchChange: (query: string) => void;
  onCategoryChange: (category: string) => void;
  onCreateRoadmap: (data: any) => boolean;
  onViewRoadmap: (roadmap: Roadmap) => void;
}

export function RoadmapsTab({
  categories,
  subCategories,
  filteredRoadmaps,
  searchQuery,
  selectedCategory,
  onSearchChange,
  onCategoryChange,
  onCreateRoadmap,
  onViewRoadmap,
}: RoadmapsTabProps) {
  const [showImportDialog, setShowImportDialog] = useState(false);
  const currentUser = getCurrentUser();

  const handleImportRoadmap = (roadmap: Roadmap) => {
    onCreateRoadmap(roadmap);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              placeholder="Buscar roadmaps..."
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
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => setShowImportDialog(true)}
          >
            <FileJson className="w-4 h-4 mr-2" />
            Importar JSON
          </Button>
          <CreateRoadmapDialog
            categories={categories}
            subCategories={subCategories}
            onCreateRoadmap={onCreateRoadmap}
          />
        </div>
      </div>

      <ImportRoadmapDialog
        isOpen={showImportDialog}
        onClose={() => setShowImportDialog(false)}
        onImport={handleImportRoadmap}
        categories={categories}
        subCategories={subCategories}
        currentUser={currentUser?.username || 'demo'}
      />

      <div className="grid gap-4 md:grid-cols-2">
        {filteredRoadmaps.map(roadmap => (
          <RoadmapCard
            key={roadmap.id}
            roadmap={roadmap}
            onView={() => onViewRoadmap(roadmap)}
            onFollow={() => toast.success('Roadmap seguido')}
          />
        ))}
      </div>

      {filteredRoadmaps.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Map className="w-12 h-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No se encontraron roadmaps</h3>
            <p className="text-muted-foreground text-center mb-4">
              {searchQuery || selectedCategory !== 'all'
                ? 'Intenta con otros filtros de búsqueda'
                : '¡Crea tu primer roadmap de aprendizaje!'}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
