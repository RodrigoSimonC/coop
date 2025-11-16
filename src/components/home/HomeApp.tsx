
'use client';

import { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import {
  BookOpen,
  Plus,
  Search,
  TrendingUp,
  Map,
  MessageSquare,
  Home as HomeIcon,
  Library,
  HelpCircle,
  Route,
  User,
  Filter
} from 'lucide-react';
import { storageService } from '@/lib/storage-service';
import { initialCategories, initialSubCategories } from '@/lib/initial-data';
import { Category, SubCategory, Resource, Question, Roadmap, ResourceComment, Answer } from '@/types/learning';
import CategoryCard from '@/components/learning/CategoryCard';
import ResourceCard from '@/components/learning/ResourceCard';
import QuestionCard from '@/components/learning/QuestionCard';
import RoadmapCard from '@/components/learning/RoadmapCard';

export default function HomeApp() {
  const [activeTab, setActiveTab] = useState('home');
  const [categories, setCategories] = useState<Category[]>([]);
  const [subCategories, setSubCategories] = useState<SubCategory[]>([]);
  const [resources, setResources] = useState<Resource[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [roadmaps, setRoadmaps] = useState<Roadmap[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [currentUser, setCurrentUser] = useState('Usuario Demo');

  const [showResourceDialog, setShowResourceDialog] = useState(false);
  const [showQuestionDialog, setShowQuestionDialog] = useState(false);
  const [showRoadmapDialog, setShowRoadmapDialog] = useState(false);
  const [showResourceDetailDialog, setShowResourceDetailDialog] = useState(false);
  const [showQuestionDetailDialog, setShowQuestionDetailDialog] = useState(false);
  const [showRoadmapDetailDialog, setShowRoadmapDetailDialog] = useState(false);
  const [selectedResource, setSelectedResource] = useState<Resource | null>(null);
  const [selectedQuestion, setSelectedQuestion] = useState<Question | null>(null);
  const [selectedRoadmap, setSelectedRoadmap] = useState<Roadmap | null>(null);
  const [newComment, setNewComment] = useState('');
  const [newAnswer, setNewAnswer] = useState('');

  const [newResource, setNewResource] = useState({
    title: '',
    description: '',
    categoryId: '',
    subCategoryId: '',
    type: 'link' as const,
    url: '',
    tags: '',
  });

  const [newQuestion, setNewQuestion] = useState({
    title: '',
    description: '',
    categoryId: '',
    tags: '',
  });

  const [newRoadmap, setNewRoadmap] = useState({
    title: '',
    description: '',
    categoryId: '',
    isPublic: true,
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    let cats = storageService.getCategories();
    if (cats.length === 0) {
      cats = initialCategories;
      storageService.saveCategories(cats);
    }
    setCategories(cats);

    let subCats = storageService.getSubCategories();
    if (subCats.length === 0) {
      subCats = initialSubCategories;
      storageService.saveSubCategories(subCats);
    }
    setSubCategories(subCats);

    setResources(storageService.getResources());
    setQuestions(storageService.getQuestions());
    setRoadmaps(storageService.getRoadmaps());
    setCurrentUser(storageService.getCurrentUser());
  };

  const handleCreateResource = () => {
    if (!newResource.title || !newResource.categoryId) {
      toast.error('Por favor completa los campos requeridos');
      return;
    }

    const resource: Resource = {
      id: Date.now().toString(),
      title: newResource.title,
      description: newResource.description,
      categoryId: newResource.categoryId,
      subCategoryId: newResource.subCategoryId,
      type: newResource.type,
      url: newResource.url,
      author: currentUser,
      createdAt: new Date().toISOString(),
      upvotes: 0,
      downvotes: 0,
      comments: [],
      tags: newResource.tags.split(',').map(t => t.trim()).filter(Boolean),
    };

    const updatedResources = [...resources, resource];
    setResources(updatedResources);
    storageService.saveResources(updatedResources);

    setNewResource({
      title: '',
      description: '',
      categoryId: '',
      subCategoryId: '',
      type: 'link',
      url: '',
      tags: '',
    });
    setShowResourceDialog(false);
    toast.success('Recurso creado exitosamente');
  };

  const handleCreateQuestion = () => {
    if (!newQuestion.title || !newQuestion.categoryId) {
      toast.error('Por favor completa los campos requeridos');
      return;
    }

    const question: Question = {
      id: Date.now().toString(),
      title: newQuestion.title,
      description: newQuestion.description,
      categoryId: newQuestion.categoryId,
      author: currentUser,
      createdAt: new Date().toISOString(),
      upvotes: 0,
      answers: [],
      tags: newQuestion.tags.split(',').map(t => t.trim()).filter(Boolean),
      solved: false,
    };

    const updatedQuestions = [...questions, question];
    setQuestions(updatedQuestions);
    storageService.saveQuestions(updatedQuestions);

    setNewQuestion({
      title: '',
      description: '',
      categoryId: '',
      tags: '',
    });
    setShowQuestionDialog(false);
    toast.success('Pregunta creada exitosamente');
  };

  const handleCreateRoadmap = () => {
    if (!newRoadmap.title || !newRoadmap.categoryId) {
      toast.error('Por favor completa los campos requeridos');
      return;
    }

    const roadmap: Roadmap = {
      id: Date.now().toString(),
      title: newRoadmap.title,
      description: newRoadmap.description,
      categoryId: newRoadmap.categoryId,
      author: currentUser,
      createdAt: new Date().toISOString(),
      milestones: [],
      isPublic: newRoadmap.isPublic,
    };

    const updatedRoadmaps = [...roadmaps, roadmap];
    setRoadmaps(updatedRoadmaps);
    storageService.saveRoadmaps(updatedRoadmaps);

    setNewRoadmap({
      title: '',
      description: '',
      categoryId: '',
      isPublic: true,
    });
    setShowRoadmapDialog(false);
    toast.success('Roadmap creado exitosamente');
  };

  const handleUpvoteResource = (resourceId: string) => {
    const updatedResources = resources.map(r =>
      r.id === resourceId ? { ...r, upvotes: r.upvotes + 1 } : r
    );
    setResources(updatedResources);
    storageService.saveResources(updatedResources);
    toast.success('Voto registrado');
  };

  const handleDownvoteResource = (resourceId: string) => {
    const updatedResources = resources.map(r =>
      r.id === resourceId ? { ...r, downvotes: r.downvotes + 1 } : r
    );
    setResources(updatedResources);
    storageService.saveResources(updatedResources);
  };

  const handleUpvoteQuestion = (questionId: string) => {
    const updatedQuestions = questions.map(q =>
      q.id === questionId ? { ...q, upvotes: q.upvotes + 1 } : q
    );
    setQuestions(updatedQuestions);
    storageService.saveQuestions(updatedQuestions);
    toast.success('Voto registrado');
  };

  const handleViewResource = (resource: Resource) => {
    setSelectedResource(resource);
    setShowResourceDetailDialog(true);
  };

  const handleViewQuestion = (question: Question) => {
    setSelectedQuestion(question);
    setShowQuestionDetailDialog(true);
  };

  const handleViewRoadmap = (roadmap: Roadmap) => {
    setSelectedRoadmap(roadmap);
    setShowRoadmapDetailDialog(true);
  };

  const handleAddComment = () => {
    if (!newComment.trim() || !selectedResource) return;
    
    const comment: ResourceComment = {
      id: Date.now().toString(),
      content: newComment,
      author: currentUser,
      createdAt: new Date().toISOString(),
    };

    const updatedResources = resources.map(r =>
      r.id === selectedResource.id
        ? { ...r, comments: [...r.comments, comment] }
        : r
    );
    setResources(updatedResources);
    storageService.saveResources(updatedResources);
    setSelectedResource({ ...selectedResource, comments: [...selectedResource.comments, comment] });
    setNewComment('');
    toast.success('Comentario agregado');
  };

  const handleAddAnswer = () => {
    if (!newAnswer.trim() || !selectedQuestion) return;
    
    const answer: Answer = {
      id: Date.now().toString(),
      content: newAnswer,
      author: currentUser,
      createdAt: new Date().toISOString(),
      upvotes: 0,
    };

    const updatedQuestions = questions.map(q =>
      q.id === selectedQuestion.id
        ? { ...q, answers: [...q.answers, answer] }
        : q
    );
    setQuestions(updatedQuestions);
    storageService.saveQuestions(updatedQuestions);
    setSelectedQuestion({ ...selectedQuestion, answers: [...selectedQuestion.answers, answer] });
    setNewAnswer('');
    toast.success('Respuesta agregada');
  };

  const handleToggleMilestone = (roadmapId: string, milestoneId: string) => {
    const updatedRoadmaps = roadmaps.map(r => {
      if (r.id === roadmapId) {
        const updatedMilestones = r.milestones.map(m =>
          m.id === milestoneId ? { ...m, completed: !m.completed } : m
        );
        return { ...r, milestones: updatedMilestones };
      }
      return r;
    });
    setRoadmaps(updatedRoadmaps);
    storageService.saveRoadmaps(updatedRoadmaps);
    const updated = updatedRoadmaps.find(r => r.id === roadmapId);
    if (updated) setSelectedRoadmap(updated);
    toast.success('Progreso actualizado');
  };

  const filteredResources = resources.filter(r => {
    const matchesSearch =
      r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || r.categoryId === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const filteredQuestions = questions.filter(q => {
    const matchesSearch =
      q.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || q.categoryId === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const filteredRoadmaps = roadmaps.filter(r => {
    const matchesSearch =
      r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || r.categoryId === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-background">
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

          <TabsContent value="home" className="space-y-6">
            <div className="mb-6">
            
              <p className="text-muted-foreground">
                Descubre áreas de conocimiento y comienza tu viaje de aprendizaje
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {categories.map(category => (
                <CategoryCard
                  key={category.id}
                  category={category}
                  resourceCount={resources.filter(r => r.categoryId === category.id).length}
                  onClick={() => {
                    setSelectedCategory(category.id);
                    setActiveTab('resources');
                  }}
                />
              ))}
            </div>

            <div className="grid gap-6 md:grid-cols-3 mt-8">
              <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setActiveTab('resources')}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Recursos</CardTitle>
                  <Library className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{resources.length}</div>
                  <p className="text-xs text-muted-foreground">Compartidos por la comunidad</p>
                </CardContent>
              </Card>
              <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setActiveTab('questions')}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Preguntas</CardTitle>
                  <MessageSquare className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{questions.length}</div>
                  <p className="text-xs text-muted-foreground">
                    {questions.filter(q => q.solved).length} resueltas
                  </p>
                </CardContent>
              </Card>
              <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setActiveTab('roadmaps')}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Roadmaps</CardTitle>
                  <Map className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{roadmaps.length}</div>
                  <p className="text-xs text-muted-foreground">Rutas de aprendizaje</p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="resources" className="space-y-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1 flex gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                  <Input
                    placeholder="Buscar recursos..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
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
              <Dialog open={showResourceDialog} onOpenChange={setShowResourceDialog}>
                <DialogTrigger asChild>
                  <Button className="flex items-center gap-2">
                    <Plus className="w-4 h-4" />
                    Nuevo Recurso
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Compartir Nuevo Recurso</DialogTitle>
                    <DialogDescription>
                      Comparte un recurso útil con la comunidad
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="title">Título *</Label>
                      <Input
                        id="title"
                        value={newResource.title}
                        onChange={(e) => setNewResource({ ...newResource, title: e.target.value })}
                        placeholder="Título del recurso"
                      />
                    </div>
                    <div>
                      <Label htmlFor="description">Descripción</Label>
                      <Textarea
                        id="description"
                        value={newResource.description}
                        onChange={(e) => setNewResource({ ...newResource, description: e.target.value })}
                        placeholder="Describe el recurso"
                        rows={3}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="category">Categoría *</Label>
                        <Select
                          value={newResource.categoryId}
                          onValueChange={(value) => setNewResource({ ...newResource, categoryId: value })}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Selecciona" />
                          </SelectTrigger>
                          <SelectContent>
                            {categories.map(cat => (
                              <SelectItem key={cat.id} value={cat.id}>
                                {cat.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="subcategory">Subcategoría</Label>
                        <Select
                          value={newResource.subCategoryId}
                          onValueChange={(value) => setNewResource({ ...newResource, subCategoryId: value })}
                          disabled={!newResource.categoryId}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Selecciona" />
                          </SelectTrigger>
                          <SelectContent>
                            {subCategories
                              .filter(sc => sc.categoryId === newResource.categoryId)
                              .map(sc => (
                                <SelectItem key={sc.id} value={sc.id}>
                                  {sc.name}
                                </SelectItem>
                              ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="type">Tipo</Label>
                        <Select
                          value={newResource.type}
                          onValueChange={(value: any) => setNewResource({ ...newResource, type: value })}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="link">Enlace</SelectItem>
                            <SelectItem value="document">Documento</SelectItem>
                            <SelectItem value="video">Video</SelectItem>
                            <SelectItem value="image">Imagen</SelectItem>
                            <SelectItem value="code">Código</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="url">URL</Label>
                        <Input
                          id="url"
                          value={newResource.url}
                          onChange={(e) => setNewResource({ ...newResource, url: e.target.value })}
                          placeholder="https://..."
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="tags">Etiquetas (separadas por comas)</Label>
                      <Input
                        id="tags"
                        value={newResource.tags}
                        onChange={(e) => setNewResource({ ...newResource, tags: e.target.value })}
                        placeholder="javascript, tutorial, principiante"
                      />
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" onClick={() => setShowResourceDialog(false)}>
                        Cancelar
                      </Button>
                      <Button onClick={handleCreateResource}>
                        Crear Recurso
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {filteredResources.map(resource => (
                <ResourceCard
                  key={resource.id}
                  resource={resource}
                  onUpvote={() => handleUpvoteResource(resource.id)}
                  onDownvote={() => handleDownvoteResource(resource.id)}
                  onComment={() => handleViewResource(resource)}
                  onView={() => handleViewResource(resource)}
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
          </TabsContent>

          <TabsContent value="questions" className="space-y-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1 flex gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                  <Input
                    placeholder="Buscar preguntas..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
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
              <Dialog open={showQuestionDialog} onOpenChange={setShowQuestionDialog}>
                <DialogTrigger asChild>
                  <Button className="flex items-center gap-2">
                    <Plus className="w-4 h-4" />
                    Nueva Pregunta
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Hacer una Pregunta</DialogTitle>
                    <DialogDescription>
                      La comunidad te ayudará a resolver tus dudas
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="q-title">Título *</Label>
                      <Input
                        id="q-title"
                        value={newQuestion.title}
                        onChange={(e) => setNewQuestion({ ...newQuestion, title: e.target.value })}
                        placeholder="¿Cuál es tu pregunta?"
                      />
                    </div>
                    <div>
                      <Label htmlFor="q-description">Descripción</Label>
                      <Textarea
                        id="q-description"
                        value={newQuestion.description}
                        onChange={(e) => setNewQuestion({ ...newQuestion, description: e.target.value })}
                        placeholder="Proporciona más detalles sobre tu pregunta"
                        rows={4}
                      />
                    </div>
                    <div>
                      <Label htmlFor="q-category">Categoría *</Label>
                      <Select
                        value={newQuestion.categoryId}
                        onValueChange={(value) => setNewQuestion({ ...newQuestion, categoryId: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Selecciona una categoría" />
                        </SelectTrigger>
                        <SelectContent>
                          {categories.map(cat => (
                            <SelectItem key={cat.id} value={cat.id}>
                              {cat.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="q-tags">Etiquetas (separadas por comas)</Label>
                      <Input
                        id="q-tags"
                        value={newQuestion.tags}
                        onChange={(e) => setNewQuestion({ ...newQuestion, tags: e.target.value })}
                        placeholder="react, hooks, estado"
                      />
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" onClick={() => setShowQuestionDialog(false)}>
                        Cancelar
                      </Button>
                      <Button onClick={handleCreateQuestion}>
                        Publicar Pregunta
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {filteredQuestions.map(question => (
                <QuestionCard
                  key={question.id}
                  question={question}
                  onUpvote={() => handleUpvoteQuestion(question.id)}
                  onAnswer={() => handleViewQuestion(question)}
                  onView={() => handleViewQuestion(question)}
                />
              ))}
            </div>

            {filteredQuestions.length === 0 && (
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
          </TabsContent>

          <TabsContent value="roadmaps" className="space-y-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1 flex gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                  <Input
                    placeholder="Buscar roadmaps..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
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
              <Dialog open={showRoadmapDialog} onOpenChange={setShowRoadmapDialog}>
                <DialogTrigger asChild>
                  <Button className="flex items-center gap-2">
                    <Plus className="w-4 h-4" />
                    Nuevo Roadmap
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Crear Roadmap de Aprendizaje</DialogTitle>
                    <DialogDescription>
                      Define una ruta de aprendizaje estructurada
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="r-title">Título *</Label>
                      <Input
                        id="r-title"
                        value={newRoadmap.title}
                        onChange={(e) => setNewRoadmap({ ...newRoadmap, title: e.target.value })}
                        placeholder="Nombre del roadmap"
                      />
                    </div>
                    <div>
                      <Label htmlFor="r-description">Descripción</Label>
                      <Textarea
                        id="r-description"
                        value={newRoadmap.description}
                        onChange={(e) => setNewRoadmap({ ...newRoadmap, description: e.target.value })}
                        placeholder="Describe el objetivo de este roadmap"
                        rows={3}
                      />
                    </div>
                    <div>
                      <Label htmlFor="r-category">Categoría *</Label>
                      <Select
                        value={newRoadmap.categoryId}
                        onValueChange={(value) => setNewRoadmap({ ...newRoadmap, categoryId: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Selecciona una categoría" />
                        </SelectTrigger>
                        <SelectContent>
                          {categories.map(cat => (
                            <SelectItem key={cat.id} value={cat.id}>
                              {cat.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="r-public"
                        checked={newRoadmap.isPublic}
                        onChange={(e) => setNewRoadmap({ ...newRoadmap, isPublic: e.target.checked })}
                        className="w-4 h-4"
                      />
                      <Label htmlFor="r-public" className="cursor-pointer">
                        Hacer público (otros usuarios podrán seguirlo)
                      </Label>
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" onClick={() => setShowRoadmapDialog(false)}>
                        Cancelar
                      </Button>
                      <Button onClick={handleCreateRoadmap}>
                        Crear Roadmap
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {filteredRoadmaps.map(roadmap => (
                <RoadmapCard
                  key={roadmap.id}
                  roadmap={roadmap}
                  onView={() => handleViewRoadmap(roadmap)}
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
          </TabsContent>

          <TabsContent value="categories" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Categorías de Aprendizaje</CardTitle>
                <CardDescription>
                  Explora las diferentes áreas de conocimiento disponibles
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {categories.map(category => (
                    <CategoryCard
                      key={category.id}
                      category={category}
                      resourceCount={resources.filter(r => r.categoryId === category.id).length}
                      onClick={() => {
                        setSelectedCategory(category.id);
                        setActiveTab('resources');
                      }}
                    />
                  ))}
                </div>
              </CardContent>
            </Card>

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
          </TabsContent>
        </Tabs>
      </div>

      {/* Diálogo de Detalle de Recurso */}
      <Dialog open={showResourceDetailDialog} onOpenChange={setShowResourceDetailDialog}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          {selectedResource && (
            <>
              <DialogHeader>
                <DialogTitle>{selectedResource.title}</DialogTitle>
                <DialogDescription>{selectedResource.description}</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  {selectedResource.tags.map((tag) => (
                    <Badge key={tag} variant="outline">{tag}</Badge>
                  ))}
                </div>
                {selectedResource.url && (
                  <div>
                    <Label>URL</Label>
                    <a href={selectedResource.url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline block">
                      {selectedResource.url}
                    </a>
                  </div>
                )}
                <div className="border-t pt-4">
                  <h4 className="font-semibold mb-3">Comentarios ({selectedResource.comments.length})</h4>
                  <div className="space-y-3 mb-4">
                    {selectedResource.comments.map((comment) => (
                      <div key={comment.id} className="bg-muted p-3 rounded-lg">
                        <p className="text-sm">{comment.content}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Por {comment.author} • {new Date(comment.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <Textarea
                      placeholder="Agregar un comentario..."
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      rows={2}
                    />
                    <Button onClick={handleAddComment} disabled={!newComment.trim()}>
                      Comentar
                    </Button>
                  </div>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Diálogo de Detalle de Pregunta */}
      <Dialog open={showQuestionDetailDialog} onOpenChange={setShowQuestionDetailDialog}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          {selectedQuestion && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  {selectedQuestion.title}
                  {selectedQuestion.solved && <Badge variant="default">Resuelta</Badge>}
                </DialogTitle>
                <DialogDescription>{selectedQuestion.description}</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  {selectedQuestion.tags.map((tag) => (
                    <Badge key={tag} variant="outline">{tag}</Badge>
                  ))}
                </div>
                <div className="border-t pt-4">
                  <h4 className="font-semibold mb-3">Respuestas ({selectedQuestion.answers.length})</h4>
                  <div className="space-y-3 mb-4">
                    {selectedQuestion.answers.map((answer) => (
                      <div key={answer.id} className="bg-muted p-3 rounded-lg">
                        <p className="text-sm">{answer.content}</p>
                        <div className="flex items-center gap-3 mt-2">
                          <Button variant="ghost" size="sm" className="h-6 text-xs">
                            👍 {answer.upvotes}
                          </Button>
                          <p className="text-xs text-muted-foreground">
                            Por {answer.author} • {new Date(answer.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <Textarea
                      placeholder="Escribe tu respuesta..."
                      value={newAnswer}
                      onChange={(e) => setNewAnswer(e.target.value)}
                      rows={3}
                    />
                    <Button onClick={handleAddAnswer} disabled={!newAnswer.trim()}>
                      Responder
                    </Button>
                  </div>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Diálogo de Detalle de Roadmap */}
      <Dialog open={showRoadmapDetailDialog} onOpenChange={setShowRoadmapDetailDialog}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          {selectedRoadmap && (
            <>
              <DialogHeader>
                <DialogTitle>{selectedRoadmap.title}</DialogTitle>
                <DialogDescription>{selectedRoadmap.description}</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="border-t pt-4">
                  <h4 className="font-semibold mb-3">Hitos ({selectedRoadmap.milestones.length})</h4>
                  <div className="space-y-2">
                    {selectedRoadmap.milestones.map((milestone, index) => (
                      <div key={milestone.id} className="flex items-start gap-3 p-3 border rounded-lg">
                        <input
                          type="checkbox"
                          checked={milestone.completed}
                          onChange={() => handleToggleMilestone(selectedRoadmap.id, milestone.id)}
                          className="mt-1"
                        />
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium">
                              {index + 1}. {milestone.title}
                            </span>
                            {milestone.completed && <Badge variant="secondary" className="text-xs">✓</Badge>}
                          </div>
                          {milestone.description && (
                            <p className="text-sm text-muted-foreground mt-1">{milestone.description}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="text-sm text-muted-foreground">
                  Por {selectedRoadmap.author} • {new Date(selectedRoadmap.createdAt).toLocaleDateString()}
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
