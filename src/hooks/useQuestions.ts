'use client';

import { useState, useEffect } from 'react';
import { storageService } from '@/lib/storage-service';
import { Question, Answer } from '@/types/learning';
import { toast } from 'sonner';

export function useQuestions(currentUser: string) {
  const [questions, setQuestions] = useState<Question[]>([]);

  useEffect(() => {
    loadQuestions();
  }, []);

  const loadQuestions = () => {
    setQuestions(storageService.getQuestions());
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
    setQuestions(updatedQuestions);
    storageService.saveQuestions(updatedQuestions);
    toast.success('Pregunta creada exitosamente');
    return true;
  };

  const upvoteQuestion = (questionId: string) => {
    const updatedQuestions = questions.map(q =>
      q.id === questionId ? { ...q, upvotes: q.upvotes + 1 } : q
    );
    setQuestions(updatedQuestions);
    storageService.saveQuestions(updatedQuestions);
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
    setQuestions(updatedQuestions);
    storageService.saveQuestions(updatedQuestions);
    toast.success('Respuesta agregada');
    return answer;
  };

  const deleteQuestion = (questionId: string) => {
    const updatedQuestions = questions.filter(q => q.id !== questionId);
    setQuestions(updatedQuestions);
    storageService.saveQuestions(updatedQuestions);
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
