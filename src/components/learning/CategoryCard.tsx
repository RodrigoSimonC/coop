
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Code, Palette, TrendingUp, BarChart, Briefcase, BookOpen } from 'lucide-react';
import { Category } from '@/types/learning';

interface CategoryCardProps {
  category: Category;
  resourceCount: number;
  onClick: () => void;
}

const iconMap: Record<string, any> = {
  Code,
  Palette,
  TrendingUp,
  BarChart,
  Briefcase,
  BookOpen,
};

export default function CategoryCard({ category, resourceCount, onClick }: CategoryCardProps) {
  const Icon = iconMap[category.icon] || BookOpen;

  return (
    <Card 
      className="cursor-pointer hover:shadow-lg transition-all duration-300 hover:scale-105"
      onClick={onClick}
    >
      <CardHeader>
        <div className="flex items-center gap-3">
          <div 
            className="p-3 rounded-lg"
            style={{ backgroundColor: `${category.color}20` }}
          >
            <Icon className="w-6 h-6" style={{ color: category.color }} />
          </div>
          <div className="flex-1">
            <CardTitle className="text-lg">{category.name}</CardTitle>
            <Badge variant="secondary" className="mt-1">
              {resourceCount} recursos
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <CardDescription>{category.description}</CardDescription>
      </CardContent>
    </Card>
  );
}
