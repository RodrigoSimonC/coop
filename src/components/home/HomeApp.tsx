'use client';

import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { BookOpen, Home as HomeIcon, Library, HelpCircle, Route, User, Filter, LogOut } from 'lucide-react';
import { getCurrentUser, logoutUser } from '@/lib/auth-service';
import { NotificationBell } from '@/components/NotificationBell';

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
import { AskMilestoneQuestionDialog } from '@/components/dialogs/AskMilestoneQuestionDialog';
import { CreateRoadmapDialog } from '@/components/dialogs/CreateRoadmapDialog';
import { AddMilestoneDialog } from '@/components/dialogs/AddMilestoneDialog';
import { CacheStatsWidget } from '@/components/CacheStatsWidget';

import { Resource, Question, Roadmap } from '@/types/learning';

export default function HomeApp() {
  const [activeTab, setActiveTab] = useState('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedMilestoneFilter, setSelectedMilestoneFilter] = useState<string>('');
  
  // Usuario autenticado
  const currentUserData = getCurrentUser();
  const currentUser = currentUserData?.username || 'guest';

  // Custom hooks para lógica de negocio
  const categoriesHook = useCategories();
  const { categories, subCategories } = categoriesHook;
  const resourcesHook = useResources(currentUser);
  const questionsHook = useQuestions(currentUser);
  const roadmapsHook = useRoadmaps(currentUser);

  // Estados para diálogos de detalle - guardamos solo IDs
  const [selectedResourceId, setSelectedResourceId] = useState<string | null>(null);
  const [selectedQuestionId, setSelectedQuestionId] = useState<string | null>(null);
  const [selectedRoadmapId, setSelectedRoadmapId] = useState<string | null>(null);
  const [showResourceDetail, setShowResourceDetail] = useState(false);
  const [showQuestionDetail, setShowQuestionDetail] = useState(false);
  const [showRoadmapDetail, setShowRoadmapDetail] = useState(false);

  // Derivar los objetos completos del estado global
  const selectedResource = selectedResourceId
    ? resourcesHook.resources.find(r => r.id === selectedResourceId) ?? null
    : null;
  const selectedQuestion = selectedQuestionId
    ? questionsHook.questions.find(q => q.id === selectedQuestionId) ?? null
    : null;
  const selectedRoadmap = selectedRoadmapId
    ? roadmapsHook.roadmaps.find(r => r.id === selectedRoadmapId) ?? null
    : null;
  
  // Estado para diálogo de pregunta sobre milestone
  const [showAskMilestoneQuestion, setShowAskMilestoneQuestion] = useState(false);
  const [milestoneQuestionContext, setMilestoneQuestionContext] = useState<{
    roadmapTitle: string;
    milestoneTitle: string;
    categoryId: string;
    roadmapId: string;
    milestoneId: string;
  } | null>(null);

  // Estados para edición
  const [editingMilestoneId, setEditingMilestoneId] = useState<string | null>(null);
  const [showEditMilestone, setShowEditMilestone] = useState(false);
  const [showEditRoadmap, setShowEditRoadmap] = useState(false);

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
    setSelectedResourceId(resource.id);
    setShowResourceDetail(true);
  };

  const handleAddComment = (content: string) => {
    if (!selectedResource) return;
    console.log('📝 [HomeApp] handleAddComment - Adding comment to resource:', selectedResource.id);
    resourcesHook.addComment(selectedResource.id, content);
    console.log('✅ [HomeApp] handleAddComment - Comment added, React will auto-update from global state');
  };

  // Handlers para preguntas
  const handleViewQuestion = (question: Question) => {
    setSelectedQuestionId(question.id);
    setShowQuestionDetail(true);
  };

  const handleAddAnswer = (content: string, parentAnswerId?: string) => {
    if (!selectedQuestion) return;
    console.log('📝 [HomeApp] handleAddAnswer - Adding answer to question:', selectedQuestion.id, parentAnswerId ? `(reply to ${parentAnswerId})` : '');
    questionsHook.addAnswer(selectedQuestion.id, content, parentAnswerId);
    console.log('✅ [HomeApp] handleAddAnswer - Answer added, React will auto-update from global state');
  };

  // Handlers para roadmaps
  const handleViewRoadmap = (roadmap: Roadmap) => {
    setSelectedRoadmapId(roadmap.id);
    setShowRoadmapDetail(true);
  };

  // ⚠️ Ya no se usa - el progreso ahora es manejado por useUserProgress en RoadmapDetailDialog
  const handleToggleMilestone = (milestoneId: string) => {
    // Deprecated: el progreso ahora es individual por usuario
    console.log('⚠️ handleToggleMilestone deprecated - usar useUserProgress');
  };

  const handleAddMilestone = (milestoneData: any) => {
    if (!selectedRoadmap) return;
    roadmapsHook.addMilestone(selectedRoadmap.id, milestoneData);
    console.log('✅ [HomeApp] handleAddMilestone - Milestone added, React will auto-update');
  };

  const handleAskQuestionAboutMilestone = (milestoneId: string, milestoneTitle: string) => {
    if (!selectedRoadmap) return;
    
    setMilestoneQuestionContext({
      roadmapTitle: selectedRoadmap.title,
      milestoneTitle,
      categoryId: selectedRoadmap.categoryId,
      roadmapId: selectedRoadmap.id,
      milestoneId,
    });
    
    setShowAskMilestoneQuestion(true);
  };

  const handleViewMilestoneQuestions = (milestoneId: string) => {
    setSelectedMilestoneFilter(milestoneId);
    setActiveTab('questions');
    setShowRoadmapDetail(false);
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
              <NotificationBell />
              <Button
                variant="ghost"
                size="sm"
                onClick={logoutUser}
                className="flex items-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Cerrar Sesión</span>
              </Button>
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
              selectedMilestoneFilter={selectedMilestoneFilter}
              onSearchChange={setSearchQuery}
              onCategoryChange={setSelectedCategory}
              onClearMilestoneFilter={() => setSelectedMilestoneFilter('')}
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
        onAskQuestion={handleAskQuestionAboutMilestone}
        onViewQuestions={handleViewMilestoneQuestions}
        onDelete={selectedRoadmap ? () => roadmapsHook.deleteRoadmap(selectedRoadmap.id) : undefined}
        onCreateChallenge={(milestoneId: string, challengeData: any) => {
          if (selectedRoadmap) {
            roadmapsHook.createChallenge(selectedRoadmap.id, milestoneId, challengeData);
          }
        }}
        onUpdateChallenge={(milestoneId: string, challengeData: any) => {
          if (selectedRoadmap) {
            roadmapsHook.updateChallenge(selectedRoadmap.id, milestoneId, challengeData);
          }
        }}
        onDeleteChallenge={(milestoneId: string) => {
          if (selectedRoadmap) {
            roadmapsHook.deleteChallenge(selectedRoadmap.id, milestoneId);
          }
        }}
        onSubmitSolution={(milestoneId: string, challengeId: string, solutionData: any) => {
          if (selectedRoadmap) {
            roadmapsHook.submitSolution(selectedRoadmap.id, milestoneId, challengeId, solutionData);
          }
        }}
        onRateSolution={(milestoneId: string, challengeId: string, solutionId: string, rating: number) => {
          if (selectedRoadmap) {
            roadmapsHook.rateSolution(selectedRoadmap.id, milestoneId, challengeId, solutionId, rating);
          }
        }}
        onReviewSolution={(milestoneId: string, challengeId: string, solutionId: string, comments: string) => {
          if (selectedRoadmap) {
            roadmapsHook.reviewSolution(selectedRoadmap.id, milestoneId, challengeId, solutionId, comments);
          }
        }}
        onEditRoadmap={() => setShowEditRoadmap(true)}
        onEditMilestone={(milestoneId: string) => {
          setEditingMilestoneId(milestoneId);
          setShowEditMilestone(true);
        }}
        onDeleteMilestone={(milestoneId: string) => {
          if (selectedRoadmap) {
            roadmapsHook.deleteMilestone(selectedRoadmap.id, milestoneId);
          }
        }}
      />

      {milestoneQuestionContext && (
        <AskMilestoneQuestionDialog
          open={showAskMilestoneQuestion}
          onOpenChange={setShowAskMilestoneQuestion}
          roadmapTitle={milestoneQuestionContext.roadmapTitle}
          milestoneTitle={milestoneQuestionContext.milestoneTitle}
          categoryId={milestoneQuestionContext.categoryId}
          roadmapId={milestoneQuestionContext.roadmapId}
          milestoneId={milestoneQuestionContext.milestoneId}
          onCreateQuestion={questionsHook.createQuestion}
          onQuestionCreated={() => {
            // Usar setTimeout para asegurar que la pregunta se guarde antes de navegar
            setTimeout(() => {
              handleViewMilestoneQuestions(milestoneQuestionContext.milestoneId);
            }, 100);
          }}
        />
      )}

      {/* Editar Roadmap */}
      {selectedRoadmap && (
        <CreateRoadmapDialog
          open={showEditRoadmap}
          onOpenChange={setShowEditRoadmap}
          categories={categories}
          subCategories={subCategories}
          existingRoadmap={selectedRoadmap}
          onCreateRoadmap={(data) => {
            const success = roadmapsHook.updateRoadmap(selectedRoadmap.id, data);
            if (success) {
              setShowEditRoadmap(false);
            }
            return success;
          }}
        />
      )}

      {/* Editar Milestone */}
      {selectedRoadmap && editingMilestoneId && showEditMilestone && (
        <AddMilestoneDialog
          open={showEditMilestone}
          onOpenChange={setShowEditMilestone}
          existingMilestone={selectedRoadmap.milestones.find(m => m.id === editingMilestoneId)}
          onAddMilestone={(milestoneData) => {
            roadmapsHook.updateMilestone(selectedRoadmap.id, editingMilestoneId, milestoneData);
            setShowEditMilestone(false);
            setEditingMilestoneId(null);
          }}
        />
      )}

      {/* Widget de estadísticas del caché */}
      <CacheStatsWidget />
    </div>
  );
}
