/**
 * Utilidades para manejar videos con timestamps
 */

/**
 * Convierte timestamp de formato "HH:MM:SS" o "MM:SS" a segundos
 */
export function timestampToSeconds(timestamp: string): number {
  const parts = timestamp.split(':').map(Number);
  
  if (parts.length === 3) {
    // HH:MM:SS
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  } else if (parts.length === 2) {
    // MM:SS
    return parts[0] * 60 + parts[1];
  } else if (parts.length === 1) {
    // Solo segundos
    return parts[0];
  }
  
  return 0;
}

/**
 * Convierte segundos a formato "HH:MM:SS"
 */
export function secondsToTimestamp(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  
  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  
  return `${minutes}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Agrega timestamp a URL de YouTube
 */
export function addTimestampToYouTubeUrl(url: string, timestamp: string): string {
  if (!url || !timestamp) return url;
  
  const seconds = timestampToSeconds(timestamp);
  
  // Detectar si es URL de YouTube
  if (url.includes('youtube.com') || url.includes('youtu.be')) {
    const separator = url.includes('?') ? '&' : '?';
    return `${url}${separator}t=${seconds}s`;
  }
  
  return url;
}

/**
 * Extrae el ID de video de YouTube de una URL
 */
export function getYouTubeVideoId(url: string): string | null {
  if (!url) return null;
  
  // youtube.com/watch?v=VIDEO_ID
  const standardMatch = url.match(/[?&]v=([^&]+)/);
  if (standardMatch) return standardMatch[1];
  
  // youtu.be/VIDEO_ID
  const shortMatch = url.match(/youtu\.be\/([^?&]+)/);
  if (shortMatch) return shortMatch[1];
  
  // youtube.com/embed/VIDEO_ID
  const embedMatch = url.match(/youtube\.com\/embed\/([^?&]+)/);
  if (embedMatch) return embedMatch[1];
  
  return null;
}

/**
 * Genera URL de thumbnail de YouTube
 */
export function getYouTubeThumbnail(url: string): string | null {
  const videoId = getYouTubeVideoId(url);
  if (!videoId) return null;
  
  return `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`;
}

/**
 * Formatea duración de segmento de video
 */
export function formatVideoDuration(start: string, end?: string): string {
  if (!end) {
    return `Desde ${start}`;
  }
  
  return `${start} - ${end}`;
}

/**
 * Detecta si una URL es de YouTube
 */
export function isYouTubeUrl(url: string): boolean {
  return url.includes('youtube.com') || url.includes('youtu.be');
}

/**
 * Crea un embed URL de YouTube con timestamp
 */
export function createYouTubeEmbedUrl(url: string, timestamp?: string): string {
  const videoId = getYouTubeVideoId(url);
  if (!videoId) return url;
  
  let embedUrl = `https://www.youtube.com/embed/${videoId}`;
  
  if (timestamp) {
    const seconds = timestampToSeconds(timestamp);
    embedUrl += `?start=${seconds}`;
  }
  
  return embedUrl;
}
