'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import CategoryCard from '@/components/learning/CategoryCard';
import { CreateCategoryDialog } from '@/components/dialogs/CreateCategoryDialog';
import { CreateSubCategoryDialog } from '@/components/dialogs/CreateSubCategoryDialog';
import { Category, SubCategory, Resource } from '@/types/learning';

interface CategoriesTabProps {
  categories: Category[];
  subCategories: SubCategory[];
  resources: Resource[];
  onCategoryClick: (categoryId: string) => void;
  onCreateCategory: (data: { name: string; description: string; icon: string; color: string }) => boolean;
  onCreateSubCategory: (data: { categoryId: string; name: string; description: string }) => boolean;
}

export function CategoriesTab({
  categories,
  subCategories,
  resources,
  onCategoryClick,
  onCreateCategory,
  onCreateSubCategory,
}: CategoriesTabProps) {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Categorías de Aprendizaje</CardTitle>
              <CardDescription>
                Explora las diferentes áreas de conocimiento disponibles
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <CreateCategoryDialog onCreateCategory={onCreateCategory} />
              <CreateSubCategoryDialog categories={categories} onCreateSubCategory={onCreateSubCategory} />
            </div>
          </div>
        </CardHeader>
        <CardContent>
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
              <h3 className="text-lg font-semibold mb-2">No hay categorías</h3>
              <p className="text-muted-foreground mb-4">
                Comienza creando tu primera categoría usando el botón "Nueva Categoría"
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {subCategories.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Subcategorías</CardTitle>
            <CardDescription>
              Temas específicos dentro de cada categoría
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {categories.map(category => {
                const subs = subCategories.filter(sc => sc.categoryId === category.id);
                if (subs.length === 0) return null;

                return (
                  <div key={category.id}>
                    <h3 className="font-semibold mb-3 flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: category.color }}
                      />
                      {category.name}
                    </h3>
                    <div className="grid gap-2 md:grid-cols-2 lg:grid-cols-3">
                      {subs.map(sub => (
                        <Card key={sub.id} className="hover:shadow-md transition-shadow cursor-pointer">
                          <CardHeader className="p-4">
                            <CardTitle className="text-sm">{sub.name}</CardTitle>
                            <CardDescription className="text-xs">
                              {sub.description}
                            </CardDescription>
                          </CardHeader>
                        </Card>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
