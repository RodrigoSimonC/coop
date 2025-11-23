'use client';

import { useState, useEffect } from 'react';
import { storageService } from '@/lib/storage-service';
import { firestoreService } from '@/lib/firestore-service';
import { Question, Answer } from '@/types/learning';
import { toast } from 'sonner';
import { cacheService, CacheKeys, CacheStrategies } from '@/lib/cache-service';
import { db } from '@/lib/firebase-config';
import { collection, onSnapshot } from 'firebase/firestore';

export function useQuestions(currentUser: string) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 🔥 Listener en tiempo real de Firestore
    const unsubscribe = onSnapshot(
      collection(db, 'questions'),
      (snapshot) => {
        const data = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id })) as Question[];
        console.log('🔄 [useQuestions] Real-time update -', data.length, 'questions');
        setQuestions(data);
        storageService.setQuestions(data);
        cacheService.set(CacheKeys.QUESTIONS, data, CacheStrategies.STANDARD);
        setLoading(false);
      },
      (error) => {
        console.error('❌ Error in questions listener:', error);
        setLoading(false);
      }
    );

    // Cleanup al desmontar
    return () => unsubscribe();
  }, []);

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
    
    // ✅ Guardar directamente en Firestore
    firestoreService.saveQuestion(question).then(() => {
      console.log('✅ Question saved to Firestore:', question.id);
    }).catch(error => {
      console.error('❌ Error saving question to Firestore:', error);
      toast.error('Error al guardar pregunta en Firestore');
    });
    
    storageService.setQuestions(updatedQuestions); // Solo actualizar cache local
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
    
    // ✅ Guardar solo la pregunta modificada en Firestore
    const updatedQuestion = updatedQuestions.find(q => q.id === questionId);
    if (updatedQuestion) {
      firestoreService.saveQuestion(updatedQuestion).catch(error => {
        console.error('❌ Error updating question vote:', error);
      });
    }
    
    storageService.setQuestions(updatedQuestions); // Solo cache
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

    // ✅ Guardar solo la pregunta modificada en Firestore
    const updatedQuestion = updatedQuestions.find(q => q.id === questionId);
    if (updatedQuestion) {
      firestoreService.saveQuestion(updatedQuestion).catch(error => {
        console.error('❌ Error saving answer:', error);
      });
    }
    
    storageService.setQuestions(updatedQuestions); // Solo cache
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
    const question = questions.find(q => q.id === questionId);
    const currentUser = firestoreService.getCurrentUser();
    
    if (!question) {
      toast.error('Pregunta no encontrada');
      return;
    }
    
    if (question.author !== currentUser) {
      toast.error('Solo el creador puede eliminar esta pregunta');
      return;
    }
    
    const updatedQuestions = questions.filter(q => q.id !== questionId);
    storageService.deleteQuestion(questionId); // ✅ Ahora SÍ borra de Firestore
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
    loading,
    createQuestion,
    upvoteQuestion,
    addAnswer,
    deleteQuestion,
    filterQuestions,
  };
}
