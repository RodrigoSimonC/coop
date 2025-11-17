'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Search, HelpCircle, X } from 'lucide-react';
import QuestionCard from '@/components/learning/QuestionCard';
import { CreateQuestionDialog } from '@/components/dialogs/CreateQuestionDialog';
import { Category, Question } from '@/types/learning';

interface QuestionsTabProps {
  categories: Category[];
  roadmaps: any[]; // Roadmap[]
  filteredQuestions: Question[];
  searchQuery: string;
  selectedCategory: string;
  selectedMilestoneFilter?: string;
  onSearchChange: (query: string) => void;
  onCategoryChange: (category: string) => void;
  onClearMilestoneFilter?: () => void;
  onCreateQuestion: (data: any) => boolean;
  onViewQuestion: (question: Question) => void;
}

export function QuestionsTab({
  categories,
  roadmaps,
  filteredQuestions,
  searchQuery,
  selectedCategory,
  selectedMilestoneFilter,
  onSearchChange,
  onCategoryChange,
  onClearMilestoneFilter,
  onCreateQuestion,
  onViewQuestion,
}: QuestionsTabProps) {
  // Filtrar adicionalmente por milestone si está activo
  const displayQuestions = selectedMilestoneFilter
    ? filteredQuestions.filter(q => q.milestoneId === selectedMilestoneFilter)
    : filteredQuestions;
  return (
    <div className="space-y-6">
      {selectedMilestoneFilter && onClearMilestoneFilter && (
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Badge variant="secondary">Filtrado por Hito</Badge>
                <span className="text-sm text-muted-foreground">
                  Mostrando solo preguntas de este hito específico
                </span>
              </div>
              <Button
                size="sm"
                variant="ghost"
                onClick={onClearMilestoneFilter}
                className="gap-2"
              >
                <X className="w-4 h-4" />
                Limpiar Filtro
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              placeholder="Buscar preguntas..."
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
        <CreateQuestionDialog
          categories={categories}
          roadmaps={roadmaps}
          onCreateQuestion={onCreateQuestion}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {displayQuestions.map(question => (
          <QuestionCard
            key={question.id}
            question={question}
            onAnswer={() => onViewQuestion(question)}
            onView={() => onViewQuestion(question)}
          />
        ))}
      </div>

      {displayQuestions.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <HelpCircle className="w-12 h-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No se encontraron preguntas</h3>
            <p className="text-muted-foreground text-center mb-4">
              {searchQuery || selectedCategory !== 'all'
                ? 'Intenta con otros filtros de búsqueda'
                : '¡Sé el primero en hacer una pregunta!'}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
