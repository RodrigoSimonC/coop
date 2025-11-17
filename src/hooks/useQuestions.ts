'use client';

import { useState, useEffect } from 'react';
import { storageService } from '@/lib/storage-service';
import { Question, Answer } from '@/types/learning';
import { toast } from 'sonner';

export function useQuestions(currentUser: string) {
  const [questions, setQuestions] = useState<Question[]>(() => {
    const data = storageService.getQuestions();
    console.log('📚 [useQuestions] Initial load - Loaded', data.length, 'questions');
    return data;
  });

  const loadQuestions = () => {
    const data = storageService.getQuestions();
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

  const addAnswer = (questionId: string, content: string) => {
    const answer: Answer = {
      id: Date.now().toString(),
      content,
      author: currentUser,
      createdAt: new Date().toISOString(),
      upvotes: 0,
    };

    const updatedQuestions = questions.map(q =>
      q.id === questionId
        ? { ...q, answers: [...q.answers, answer] }
        : q
    );
    storageService.saveQuestions(updatedQuestions);
    console.log('💬 [useQuestions] addAnswer - Added answer, updating state with', updatedQuestions.find(q => q.id === questionId)?.answers.length, 'answers');
    setQuestions(updatedQuestions);
    toast.success('Respuesta agregada');
    return answer;
  };

  const deleteQuestion = (questionId: string) => {
    const updatedQuestions = questions.filter(q => q.id !== questionId);
    storageService.saveQuestions(updatedQuestions);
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
