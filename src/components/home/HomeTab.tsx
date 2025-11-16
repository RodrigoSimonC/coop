'use client';

import CategoryCard from '@/components/learning/CategoryCard';
import { Category, Resource } from '@/types/learning';

interface HomeTabProps {
  categories: Category[];
  resources: Resource[];
  onCategoryClick: (categoryId: string) => void;
}

export function HomeTab({
  categories,
  resources,
  onCategoryClick,
}: HomeTabProps) {
  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h2 className="text-3xl font-bold mb-2">Explora Categorías</h2>
        <p className="text-muted-foreground">
          Descubre áreas de conocimiento y comienza tu viaje de aprendizaje
        </p>
      </div>

      {categories.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {categories.map(category => (
            <CategoryCard
              key={category.id}
              category={category}
              resourceCount={resources.filter(r => r.categoryId === category.id).length}
              onClick={() => onCategoryClick(category.id)}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-12 border-2 border-dashed rounded-lg">
          <h3 className="text-lg font-semibold mb-2">No hay categorías creadas</h3>
          <p className="text-muted-foreground mb-4">
            Ve a la pestaña "Categorías" para crear tu primera categoría
          </p>
        </div>
      )}
    </div>
  );
}
