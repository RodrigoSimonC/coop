/**
 * Sistema de notificaciones local para menciones
 */

import { db } from '@/lib/firebase-config';
import { collection, query, where, onSnapshot, Timestamp } from 'firebase/firestore';

export interface Notification {
  id: string;
  type: 'mention';
  message: string;
  sourceType: 'question' | 'resource' | 'answer' | 'comment';
  sourceId: string;
  sourceTitle: string;
  mentionedBy: string;
  read: boolean;
  createdAt: Date;
}

type NotificationCallback = (notifications: Notification[]) => void;

class NotificationService {
  private listeners: Map<string, () => void> = new Map();
  private notificationsCache: Map<string, Notification[]> = new Map();

  /**
   * Escuchar menciones en tiempo real para un usuario
   */
  subscribeToMentions(username: string, callback: NotificationCallback): () => void {
    if (!username) return () => {};

    // Limpiar listener anterior si existe
    this.unsubscribe(username);

    const notifications: Notification[] = [];

    // Listener para preguntas donde fue mencionado
    const questionsQuery = query(
      collection(db, 'questions'),
      where('description', '>=', `@${username}`),
      where('description', '<=', `@${username}\uf8ff`)
    );

    // Listener para respuestas (answers dentro de questions)
    const answersListener = onSnapshot(
      collection(db, 'questions'),
      (snapshot) => {
        const mentionsInAnswers: Notification[] = [];
        
        snapshot.docs.forEach(doc => {
          const question = doc.data();
          if (question.answers && Array.isArray(question.answers)) {
            question.answers.forEach((answer: any) => {
              if (answer.content && answer.content.includes(`@${username}`) && answer.author !== username) {
                mentionsInAnswers.push({
                  id: `answer-${doc.id}-${answer.id}`,
                  type: 'mention',
                  message: `${answer.author} te mencionó en una respuesta`,
                  sourceType: 'answer',
                  sourceId: doc.id,
                  sourceTitle: question.title || 'Pregunta',
                  mentionedBy: answer.author,
                  read: false,
                  createdAt: answer.createdAt?.toDate ? answer.createdAt.toDate() : new Date(answer.createdAt),
                });
              }
            });
          }
        });

        this.updateNotifications(username, mentionsInAnswers, callback);
      }
    );

    // Listener para comentarios en recursos
    const commentsListener = onSnapshot(
      collection(db, 'resources'),
      (snapshot) => {
        const mentionsInComments: Notification[] = [];
        
        snapshot.docs.forEach(doc => {
          const resource = doc.data();
          if (resource.comments && Array.isArray(resource.comments)) {
            resource.comments.forEach((comment: any) => {
              if (comment.content && comment.content.includes(`@${username}`) && comment.author !== username) {
                mentionsInComments.push({
                  id: `comment-${doc.id}-${comment.id}`,
                  type: 'mention',
                  message: `${comment.author} te mencionó en un comentario`,
                  sourceType: 'comment',
                  sourceId: doc.id,
                  sourceTitle: resource.title || 'Recurso',
                  mentionedBy: comment.author,
                  read: false,
                  createdAt: comment.createdAt?.toDate ? comment.createdAt.toDate() : new Date(comment.createdAt),
                });
              }
            });
          }
        });

        this.updateNotifications(username, mentionsInComments, callback);
      }
    );

    // Guardar cleanup function
    const cleanup = () => {
      answersListener();
      commentsListener();
    };

    this.listeners.set(username, cleanup);
    return cleanup;
  }

  private updateNotifications(username: string, newNotifications: Notification[], callback: NotificationCallback) {
    // Combinar con notificaciones existentes y eliminar duplicados
    const existing = this.notificationsCache.get(username) || [];
    const combined = [...existing, ...newNotifications];
    
    // Eliminar duplicados por ID
    const unique = Array.from(
      new Map(combined.map(n => [n.id, n])).values()
    );

    // Ordenar por fecha (más reciente primero)
    unique.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

    this.notificationsCache.set(username, unique);
    callback(unique);
  }

  /**
   * Marcar notificación como leída
   */
  markAsRead(username: string, notificationId: string) {
    const notifications = this.notificationsCache.get(username) || [];
    const updated = notifications.map(n => 
      n.id === notificationId ? { ...n, read: true } : n
    );
    this.notificationsCache.set(username, updated);
    
    // Guardar en localStorage
    this.saveToLocalStorage(username, updated);
  }

  /**
   * Marcar todas como leídas
   */
  markAllAsRead(username: string) {
    const notifications = this.notificationsCache.get(username) || [];
    const updated = notifications.map(n => ({ ...n, read: true }));
    this.notificationsCache.set(username, updated);
    this.saveToLocalStorage(username, updated);
  }

  /**
   * Obtener contador de no leídas
   */
  getUnreadCount(username: string): number {
    const notifications = this.notificationsCache.get(username) || [];
    return notifications.filter(n => !n.read).length;
  }

  /**
   * Desuscribirse de notificaciones
   */
  unsubscribe(username: string) {
    const cleanup = this.listeners.get(username);
    if (cleanup) {
      cleanup();
      this.listeners.delete(username);
    }
  }

  /**
   * Guardar estado en localStorage
   */
  private saveToLocalStorage(username: string, notifications: Notification[]) {
    try {
      const readIds = notifications.filter(n => n.read).map(n => n.id);
      localStorage.setItem(`notifications_read_${username}`, JSON.stringify(readIds));
    } catch (error) {
      console.error('Error saving notifications to localStorage:', error);
    }
  }

  /**
   * Cargar estado desde localStorage
   */
  loadFromLocalStorage(username: string): string[] {
    try {
      const stored = localStorage.getItem(`notifications_read_${username}`);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Error loading notifications from localStorage:', error);
      return [];
    }
  }
}

export const notificationService = new NotificationService();
