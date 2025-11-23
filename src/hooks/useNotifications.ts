'use client';

import { useState, useEffect } from 'react';
import { notificationService, Notification } from '@/lib/notification-service';
import { getCurrentUser } from '@/lib/auth-service';

export function useNotifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const currentUser = getCurrentUser();

  useEffect(() => {
    if (!currentUser) return;

    // Suscribirse a notificaciones en tiempo real
    const unsubscribe = notificationService.subscribeToMentions(
      currentUser.username,
      (newNotifications) => {
        // Cargar estado de leídas desde localStorage
        const readIds = notificationService.loadFromLocalStorage(currentUser.username);
        
        // Marcar las que ya fueron leídas
        const withReadState = newNotifications.map(n => ({
          ...n,
          read: readIds.includes(n.id) || n.read,
        }));

        setNotifications(withReadState);
        setUnreadCount(withReadState.filter(n => !n.read).length);
      }
    );

    return () => unsubscribe();
  }, [currentUser?.username]);

  const markAsRead = (notificationId: string) => {
    if (!currentUser) return;
    
    notificationService.markAsRead(currentUser.username, notificationId);
    setNotifications(prev => 
      prev.map(n => n.id === notificationId ? { ...n, read: true } : n)
    );
    setUnreadCount(prev => Math.max(0, prev - 1));
  };

  const markAllAsRead = () => {
    if (!currentUser) return;
    
    notificationService.markAllAsRead(currentUser.username);
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    setUnreadCount(0);
  };

  return {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
  };
}
