/**
 * Utilidades para sistema de menciones @usuario
 */

import { db } from '@/lib/firebase-config';
import { collection, getDocs } from 'firebase/firestore';

export interface Mention {
  username: string;
  position: number;
}

// Cache de usuarios para evitar múltiples llamadas a Firestore
let cachedUsers: string[] = [];
let lastFetch = 0;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutos

/**
 * Obtener todos los usuarios desde Firestore
 */
async function fetchUsers(): Promise<string[]> {
  const now = Date.now();
  
  // Usar cache si es reciente
  if (cachedUsers.length > 0 && now - lastFetch < CACHE_DURATION) {
    return cachedUsers;
  }

  try {
    const usersRef = collection(db, 'users');
    const snapshot = await getDocs(usersRef);
    cachedUsers = snapshot.docs.map(doc => doc.data().username);
    lastFetch = now;
    return cachedUsers;
  } catch (error) {
    console.error('Error fetching users:', error);
    return cachedUsers; // Devolver cache anterior si hay error
  }
}

/**
 * Detectar menciones en un texto
 * Ejemplo: "Hola @Juan, revisa @Ana esto" → ["Juan", "Ana"]
 */
export function detectMentions(text: string): string[] {
  const mentionRegex = /@(\w+)/g;
  const mentions: string[] = [];
  let match;

  while ((match = mentionRegex.exec(text)) !== null) {
    mentions.push(match[1]);
  }

  return [...new Set(mentions)]; // Eliminar duplicados
}

/**
 * Resaltar menciones en texto con HTML
 * Convierte @usuario en <span class="mention">@usuario</span>
 */
export function highlightMentions(text: string): string {
  return text.replace(
    /@(\w+)/g,
    '<span class="mention bg-primary/10 text-primary px-1 rounded font-medium">@$1</span>'
  );
}

/**
 * Validar si un usuario existe
 */
export async function isValidUser(username: string): Promise<boolean> {
  const users = await fetchUsers();
  return users.some(
    user => user.toLowerCase() === username.toLowerCase()
  );
}

/**
 * Obtener sugerencias de usuarios para autocompletado
 */
export async function getUserSuggestions(query: string): Promise<string[]> {
  const allUsers = await fetchUsers();

  if (!query) return allUsers;

  const lowerQuery = query.toLowerCase();
  return allUsers.filter(user => 
    user.toLowerCase().includes(lowerQuery)
  );
}

/**
 * Extraer la última mención incompleta para autocompletado
 * Ejemplo: "Hola @Ju" → { query: "Ju", position: 6 }
 */
export function getLastMention(text: string, cursorPosition: number): { query: string; position: number } | null {
  const beforeCursor = text.substring(0, cursorPosition);
  const match = beforeCursor.match(/@(\w*)$/);
  
  if (match) {
    return {
      query: match[1],
      position: match.index! + 1, // +1 para saltar el @
    };
  }
  
  return null;
}

/**
 * Reemplazar la última mención con el username seleccionado
 */
export function replaceMention(text: string, cursorPosition: number, username: string): { newText: string; newCursorPosition: number } {
  const beforeCursor = text.substring(0, cursorPosition);
  const afterCursor = text.substring(cursorPosition);
  
  const match = beforeCursor.match(/@(\w*)$/);
  
  if (match) {
    const mentionStart = match.index!;
    const newText = text.substring(0, mentionStart) + `@${username} ` + afterCursor;
    const newCursorPosition = mentionStart + username.length + 2; // +2 para @ y espacio
    
    return { newText, newCursorPosition };
  }
  
  return { newText: text, newCursorPosition: cursorPosition };
}
