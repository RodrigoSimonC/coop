/**
 * Sistema de autenticación simple con Firestore
 * NO usa Firebase Authentication - solo Cloud Firestore
 */

import { doc, getDoc, setDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { db } from './firebase-config';

export interface User {
  id: string;
  username: string;
  passwordHash: string; // Hash simple (NO usar en producción real)
  createdAt: string;
  lastLogin: string;
}

const USERS_COLLECTION = 'users';

/**
 * Hash simple para contraseña (NO seguro para producción)
 * En producción usar bcrypt o similar
 */
const simpleHash = (password: string): string => {
  let hash = 0;
  for (let i = 0; i < password.length; i++) {
    const char = password.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return hash.toString(36);
};

/**
 * Registrar nuevo usuario
 */
export const registerUser = async (username: string, password: string): Promise<{ success: boolean; error?: string }> => {
  try {
    // Validaciones
    if (!username || username.length < 3) {
      return { success: false, error: 'El nombre de usuario debe tener al menos 3 caracteres' };
    }
    if (!password || password.length < 4) {
      return { success: false, error: 'La contraseña debe tener al menos 4 caracteres' };
    }

    // Verificar si el usuario ya existe
    const usersRef = collection(db, USERS_COLLECTION);
    const q = query(usersRef, where('username', '==', username.toLowerCase()));
    const snapshot = await getDocs(q);

    if (!snapshot.empty) {
      return { success: false, error: 'Este nombre de usuario ya está en uso' };
    }

    // Crear usuario
    const userId = `user_${Date.now()}`;
    const newUser: User = {
      id: userId,
      username: username.toLowerCase(),
      passwordHash: simpleHash(password),
      createdAt: new Date().toISOString(),
      lastLogin: new Date().toISOString(),
    };

    await setDoc(doc(db, USERS_COLLECTION, userId), newUser);

    // Guardar en localStorage
    localStorage.setItem('currentUser', JSON.stringify({
      id: userId,
      username: username.toLowerCase(),
    }));

    return { success: true };
  } catch (error) {
    console.error('Error registering user:', error);
    return { success: false, error: 'Error al registrar usuario' };
  }
};

/**
 * Iniciar sesión
 */
export const loginUser = async (username: string, password: string): Promise<{ success: boolean; error?: string }> => {
  try {
    // Buscar usuario
    const usersRef = collection(db, USERS_COLLECTION);
    const q = query(usersRef, where('username', '==', username.toLowerCase()));
    const snapshot = await getDocs(q);

    if (snapshot.empty) {
      return { success: false, error: 'Usuario no encontrado' };
    }

    const userDoc = snapshot.docs[0];
    const userData = userDoc.data() as User;

    // Verificar contraseña
    const passwordHash = simpleHash(password);
    if (userData.passwordHash !== passwordHash) {
      return { success: false, error: 'Contraseña incorrecta' };
    }

    // Actualizar último login
    await setDoc(doc(db, USERS_COLLECTION, userData.id), {
      ...userData,
      lastLogin: new Date().toISOString(),
    });

    // Guardar en localStorage
    localStorage.setItem('currentUser', JSON.stringify({
      id: userData.id,
      username: userData.username,
    }));

    return { success: true };
  } catch (error) {
    console.error('Error logging in:', error);
    return { success: false, error: 'Error al iniciar sesión' };
  }
};

/**
 * Cerrar sesión
 */
export const logoutUser = () => {
  localStorage.removeItem('currentUser');
  window.location.reload(); // Recargar para limpiar estado
};

/**
 * Obtener usuario actual
 */
export const getCurrentUser = (): { id: string; username: string } | null => {
  if (typeof window === 'undefined') return null;
  
  const stored = localStorage.getItem('currentUser');
  if (!stored) return null;
  
  try {
    return JSON.parse(stored);
  } catch {
    return null;
  }
};

/**
 * Verificar si hay sesión activa
 */
export const isAuthenticated = (): boolean => {
  return getCurrentUser() !== null;
};
