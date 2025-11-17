'use client';

import { useState, useEffect } from 'react';
import { storageService } from '@/lib/storage-service';
import { Question, Answer } from '@/types/learning';
import { toast } from 'sonner';
import { cacheService, CacheKeys, CacheStrategies } from '@/lib/cache-service';

export function useQuestions(currentUser: string) {
  const [questions, setQuestions] = useState<Question[]>(() => {
    // Intentar cargar desde caché primero
    const cached = cacheService.get<Question[]>(CacheKeys.QUESTIONS);
    if (cached) {
      console.log('⚡ [useQuestions] Loaded from cache -', cached.length, 'questions');
      return cached;
    }
    
    // Si no hay caché, cargar desde localStorage
    const data = storageService.getQuestions();
    cacheService.set(CacheKeys.QUESTIONS, data, CacheStrategies.STANDARD);
    console.log('📚 [useQuestions] Initial load - Loaded', data.length, 'questions');
    return data;
  });

  const loadQuestions = () => {
    const data = storageService.getQuestions();
    cacheService.set(CacheKeys.QUESTIONS, data, CacheStrategies.STANDARD);
    console.log('📚 [useQuestions] loadQuestions - Loaded', data.length, 'questions');
    setQuestions(data);
  };

  const createQuestion = (data: {
    title: string;
    description: string;
    categoryId: string;
    tags: string;
    roadmapId?: string;
    roadmapResourceId?: string;
    milestoneId?: string;
  }) => {
    if (!data.title || !data.categoryId) {
      toast.error('Por favor completa los campos requeridos');
      return false;
    }

    const question: Question = {
      id: Date.now().toString(),
      title: data.title,
      description: data.description,
      categoryId: data.categoryId,
      author: currentUser,
      createdAt: new Date().toISOString(),
      upvotes: 0,
      answers: [],
      tags: data.tags.split(',').map(t => t.trim()).filter(Boolean),
      solved: false,
      roadmapId: data.roadmapId,
      roadmapResourceId: data.roadmapResourceId,
      milestoneId: data.milestoneId,
    };

    const updatedQuestions = [...questions, question];
    storageService.saveQuestions(updatedQuestions);
    cacheService.invalidate(CacheKeys.QUESTIONS);
    cacheService.invalidatePattern(/^questions:category:/);
    console.log('➕ [useQuestions] createQuestion - Saved and updating state');
    setQuestions(updatedQuestions);
    toast.success('Pregunta creada exitosamente');
    return true;
  };

  const upvoteQuestion = (questionId: string) => {
    const updatedQuestions = questions.map(q =>
      q.id === questionId ? { ...q, upvotes: q.upvotes + 1 } : q
    );
    storageService.saveQuestions(updatedQuestions);
    console.log('👍 [useQuestions] upvoteQuestion - Updating state');
    setQuestions(updatedQuestions);
    toast.success('Voto registrado');
  };

  const addAnswer = (questionId: string, content: string, parentAnswerId?: string) => {
    const newAnswer: Answer = {
      id: Date.now().toString(),
      content,
      author: currentUser,
      createdAt: new Date().toISOString(),
      upvotes: 0,
      replies: [],
    };

    // Función recursiva para añadir respuesta en cualquier nivel
    const addReplyToAnswer = (answers: Answer[]): Answer[] => {
      return answers.map(answer => {
        if (answer.id === parentAnswerId) {
          return {
            ...answer,
            replies: [...(answer.replies || []), newAnswer]
          };
        }
        if (answer.replies && answer.replies.length > 0) {
          return {
            ...answer,
            replies: addReplyToAnswer(answer.replies)
          };
        }
        return answer;
      });
    };

    const updatedQuestions = questions.map(q => {
      if (q.id === questionId) {
        // Si es una respuesta a otra respuesta (reply)
        if (parentAnswerId) {
          return { ...q, answers: addReplyToAnswer(q.answers) };
        }
        // Si es una respuesta directa a la pregunta
        return { ...q, answers: [...q.answers, newAnswer] };
      }
      return q;
    });

    storageService.saveQuestions(updatedQuestions);
    cacheService.invalidate(CacheKeys.QUESTIONS);
    if (parentAnswerId) {
      cacheService.invalidate(CacheKeys.questionDetail(questionId));
    }
    console.log('💬 [useQuestions] addAnswer - Added answer, updating state');
    setQuestions(updatedQuestions);
    toast.success('Respuesta agregada');
    return newAnswer;
  };

  const deleteQuestion = (questionId: string) => {
    const updatedQuestions = questions.filter(q => q.id !== questionId);
    storageService.saveQuestions(updatedQuestions);
    cacheService.invalidate(CacheKeys.QUESTIONS);
    cacheService.invalidate(CacheKeys.questionDetail(questionId));
    cacheService.invalidatePattern(/^questions:category:/);
    console.log('🗑️ [useQuestions] deleteQuestion - Updating state');
    setQuestions(updatedQuestions);
    toast.success('Pregunta eliminada exitosamente');
  };

  const filterQuestions = (searchQuery: string, selectedCategory: string) => {
    return questions.filter(q => {
      const matchesSearch =
        q.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        q.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === 'all' || q.categoryId === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  };

  return {
    questions,
    createQuestion,
    upvoteQuestion,
    addAnswer,
    deleteQuestion,
    filterQuestions,
    loadQuestions,
  };
}
