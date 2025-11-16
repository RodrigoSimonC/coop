'use client';

import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { BookOpen, Home as HomeIcon, Library, HelpCircle, Route, User, Filter } from 'lucide-react';

// Custom Hooks
import { useCategories } from '@/hooks/useCategories';
import { useResources } from '@/hooks/useResources';
import { useQuestions } from '@/hooks/useQuestions';
import { useRoadmaps } from '@/hooks/useRoadmaps';

// Tab Components
import { HomeTab } from './HomeTab';
import { ResourcesTab } from './ResourcesTab';
import { QuestionsTab } from './QuestionsTab';
import { RoadmapsTab } from './RoadmapsTab';
import { CategoriesTab } from './CategoriesTab';

// Dialog Components
import { ResourceDetailDialog } from '@/components/dialogs/ResourceDetailDialog';
import { QuestionDetailDialog } from '@/components/dialogs/QuestionDetailDialog';
import { RoadmapDetailDialog } from '@/components/dialogs/RoadmapDetailDialog';

import { Resource, Question, Roadmap } from '@/types/learning';

export default function HomeApp() {
  const [activeTab, setActiveTab] = useState('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [currentUser] = useState('Usuario Demo');

  // Custom hooks para lógica de negocio
  const categoriesHook = useCategories();
  const { categories, subCategories } = categoriesHook;
  const resourcesHook = useResources(currentUser);
  const questionsHook = useQuestions(currentUser);
  const roadmapsHook = useRoadmaps(currentUser);

  // Estados para diálogos de detalle
  const [selectedResource, setSelectedResource] = useState<Resource | null>(null);
  const [selectedQuestion, setSelectedQuestion] = useState<Question | null>(null);
  const [selectedRoadmap, setSelectedRoadmap] = useState<Roadmap | null>(null);
  const [showResourceDetail, setShowResourceDetail] = useState(false);
  const [showQuestionDetail, setShowQuestionDetail] = useState(false);
  const [showRoadmapDetail, setShowRoadmapDetail] = useState(false);

  // Filtros
  const filteredResources = resourcesHook.filterResources(searchQuery, selectedCategory);
  const filteredQuestions = questionsHook.filterQuestions(searchQuery, selectedCategory);
  const filteredRoadmaps = roadmapsHook.filterRoadmaps(searchQuery, selectedCategory);

  // Handlers para navegación entre tabs
  const handleCategoryClick = (categoryId: string) => {
    setSelectedCategory(categoryId);
    setActiveTab('roadmaps');
  };

  // Handlers para recursos
  const handleViewResource = (resource: Resource) => {
    setSelectedResource(resource);
    setShowResourceDetail(true);
  };

  const handleAddComment = (content: string) => {
    if (!selectedResource) return;
    resourcesHook.addComment(selectedResource.id, content);
    // Actualizar el recurso seleccionado con el nuevo comentario
    const updatedResource = resourcesHook.resources.find(r => r.id === selectedResource.id);
    if (updatedResource) setSelectedResource(updatedResource);
  };

  // Handlers para preguntas
  const handleViewQuestion = (question: Question) => {
    setSelectedQuestion(question);
    setShowQuestionDetail(true);
  };

  const handleAddAnswer = (content: string) => {
    if (!selectedQuestion) return;
    questionsHook.addAnswer(selectedQuestion.id, content);
    // Actualizar la pregunta seleccionada con la nueva respuesta
    const updatedQuestion = questionsHook.questions.find(q => q.id === selectedQuestion.id);
    if (updatedQuestion) setSelectedQuestion(updatedQuestion);
  };

  // Handlers para roadmaps
  const handleViewRoadmap = (roadmap: Roadmap) => {
    setSelectedRoadmap(roadmap);
    setShowRoadmapDetail(true);
  };

  const handleToggleMilestone = (milestoneId: string) => {
    if (!selectedRoadmap) return;
    const updatedRoadmap = roadmapsHook.toggleMilestone(selectedRoadmap.id, milestoneId);
    if (updatedRoadmap) setSelectedRoadmap(updatedRoadmap);
  };

  const handleAddMilestone = (milestoneData: any) => {
    if (!selectedRoadmap) return;
    const updatedRoadmap = roadmapsHook.addMilestone(selectedRoadmap.id, milestoneData);
    if (updatedRoadmap) setSelectedRoadmap(updatedRoadmap);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b sticky top-0 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BookOpen className="w-8 h-8 text-primary" />
              <div>
                <h1 className="text-2xl font-bold">LearnHub</h1>
                <p className="text-sm text-muted-foreground">Aprendizaje Colaborativo</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Badge variant="outline" className="flex items-center gap-2">
                <User className="w-4 h-4" />
                {currentUser}
              </Badge>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-5 lg:w-auto lg:inline-grid">
            <TabsTrigger value="home" className="flex items-center gap-2">
              <HomeIcon className="w-4 h-4" />
              <span className="hidden sm:inline">Inicio</span>
            </TabsTrigger>
            <TabsTrigger value="resources" className="flex items-center gap-2">
              <Library className="w-4 h-4" />
              <span className="hidden sm:inline">Recursos</span>
            </TabsTrigger>
            <TabsTrigger value="questions" className="flex items-center gap-2">
              <HelpCircle className="w-4 h-4" />
              <span className="hidden sm:inline">Preguntas</span>
            </TabsTrigger>
            <TabsTrigger value="roadmaps" className="flex items-center gap-2">
              <Route className="w-4 h-4" />
              <span className="hidden sm:inline">Roadmaps</span>
            </TabsTrigger>
            <TabsTrigger value="categories" className="flex items-center gap-2">
              <Filter className="w-4 h-4" />
              <span className="hidden sm:inline">Categorías</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="home">
            <HomeTab
              categories={categories}
              resources={resourcesHook.resources}
              onCategoryClick={handleCategoryClick}
            />
          </TabsContent>

          <TabsContent value="resources">
            <ResourcesTab
              categories={categories}
              subCategories={subCategories}
              resources={resourcesHook.resources}
              roadmaps={roadmapsHook.roadmaps}
              filteredResources={filteredResources}
              searchQuery={searchQuery}
              selectedCategory={selectedCategory}
              onSearchChange={setSearchQuery}
              onCategoryChange={setSelectedCategory}
              onCreateResource={resourcesHook.createResource}
              onViewResource={handleViewResource}
            />
          </TabsContent>

          <TabsContent value="questions">
            <QuestionsTab
              categories={categories}
              roadmaps={roadmapsHook.roadmaps}
              filteredQuestions={filteredQuestions}
              searchQuery={searchQuery}
              selectedCategory={selectedCategory}
              onSearchChange={setSearchQuery}
              onCategoryChange={setSelectedCategory}
              onCreateQuestion={questionsHook.createQuestion}
              onViewQuestion={handleViewQuestion}
            />
          </TabsContent>

          <TabsContent value="roadmaps">
            <RoadmapsTab
              categories={categories}
              subCategories={subCategories}
              filteredRoadmaps={filteredRoadmaps}
              searchQuery={searchQuery}
              selectedCategory={selectedCategory}
              onSearchChange={setSearchQuery}
              onCategoryChange={setSelectedCategory}
              onCreateRoadmap={roadmapsHook.createRoadmap}
              onViewRoadmap={handleViewRoadmap}
            />
          </TabsContent>

          <TabsContent value="categories">
            <CategoriesTab
              categories={categories}
              subCategories={subCategories}
              resources={resourcesHook.resources}
              onCategoryClick={handleCategoryClick}
              onCreateCategory={categoriesHook.createCategory}
              onCreateSubCategory={categoriesHook.createSubCategory}
            />
          </TabsContent>
        </Tabs>
      </div>

      {/* Dialogs */}
      <ResourceDetailDialog
        open={showResourceDetail}
        onOpenChange={setShowResourceDetail}
        resource={selectedResource}
        onAddComment={handleAddComment}
        onDelete={selectedResource ? () => resourcesHook.deleteResource(selectedResource.id) : undefined}
      />

      <QuestionDetailDialog
        open={showQuestionDetail}
        onOpenChange={setShowQuestionDetail}
        question={selectedQuestion}
        onAddAnswer={handleAddAnswer}
        onDelete={selectedQuestion ? () => questionsHook.deleteQuestion(selectedQuestion.id) : undefined}
      />

      <RoadmapDetailDialog
        open={showRoadmapDetail}
        onOpenChange={setShowRoadmapDetail}
        roadmap={selectedRoadmap}
        onToggleMilestone={handleToggleMilestone}
        onAddMilestone={handleAddMilestone}
        onDelete={selectedRoadmap ? () => roadmapsHook.deleteRoadmap(selectedRoadmap.id) : undefined}
      />
    </div>
  );
}
