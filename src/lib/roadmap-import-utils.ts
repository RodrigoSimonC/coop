/**
 * Utilidades para importar roadmaps desde texto con timestamps
 */

import { Roadmap, RoadmapMilestone, RoadmapResource } from '@/types/learning';

export interface ParsedSection {
  type: 'section' | 'milestone';
  title: string;
  timestamp: string;
  endTimestamp?: string;
  icon?: string;
}

export interface ImportRoadmapData {
  title: string;
  description: string;
  videoUrl: string;
  categoryId: string;
  subCategoryId?: string;
  sections: ParsedSection[];
}

export interface ImportHitoResource {
  title: string;
  description?: string;
  type: string;
  videoUrl: string;
  TimestampInicio: string;
  TimestampFin?: string;
}

export interface ImportHito {
  title: string;
  hoursSpent?: number;
  resurce: ImportHitoResource;
}

export interface ImportRoadmapJSON {
  RoadMapTitle: string;
  RoadMapDescription: string;
  categoryId: string;
  subCategoryId?: string | null;
  weekDuration?: string;
  MainvideoUrl: string;
  hitos: ImportHito[];
}

/**
 * Detecta el icono de la sección (🔶 o 🔷)
 */
function detectSectionIcon(line: string): string | undefined {
  if (line.includes('🔶')) return '🔶';
  if (line.includes('🔷')) return '🔷';
  return undefined;
}

/**
 * Limpia el título eliminando iconos
 */
function cleanTitle(title: string): string {
  return title
    .replace(/🔶/g, '')
    .replace(/🔷/g, '')
    .trim();
}

/**
 * Convierte timestamp de formato "HH:MM:SS" a segundos
 */
function timestampToSeconds(timestamp: string): number {
  const parts = timestamp.split(':').map(Number);
  
  if (parts.length === 3) {
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  } else if (parts.length === 2) {
    return parts[0] * 60 + parts[1];
  }
  
  return 0;
}

/**
 * Parsea un texto con timestamps en el formato:
 * 
 * 🔶 Continuación de curso
 * 02:16:14 Bucle for
 * 02:27:26 while
 * 
 * 🔷 PRÁCTICA 2
 * 02:55:21 PRACTICA 2: Juego del ahorcado
 */
export function parseTimestampText(text: string): ParsedSection[] {
  const lines = text.split('\n').filter(line => line.trim());
  const sections: ParsedSection[] = [];
  let currentSection: ParsedSection | null = null;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    
    // Detectar encabezado de sección (con icono pero sin timestamp al inicio)
    const icon = detectSectionIcon(line);
    const timestampMatch = line.match(/^(\d{1,2}:\d{2}:\d{2}|\d{1,2}:\d{2})\s+(.+)$/);
    
    if (icon && !timestampMatch) {
      // Es un encabezado de sección
      currentSection = {
        type: 'section',
        title: cleanTitle(line),
        timestamp: '0:00',
        icon
      };
      sections.push(currentSection);
    } else if (timestampMatch) {
      // Es un milestone con timestamp
      const [, timestamp, title] = timestampMatch;
      
      // Si hay sección previa, calcular endTimestamp
      if (sections.length > 0) {
        const prevSection = sections[sections.length - 1];
        if (!prevSection.endTimestamp) {
          prevSection.endTimestamp = timestamp;
        }
      }
      
      sections.push({
        type: 'milestone',
        title: title.trim(),
        timestamp,
        icon: currentSection?.icon
      });
    }
  }

  // Calcular endTimestamp para cada milestone (excepto el último)
  for (let i = 0; i < sections.length - 1; i++) {
    if (sections[i].type === 'milestone' && !sections[i].endTimestamp) {
      sections[i].endTimestamp = sections[i + 1].timestamp;
    }
  }

  return sections;
}

/**
 * Convierte ParsedSection[] a RoadmapMilestone[]
 */
export function sectionsToMilestones(
  sections: ParsedSection[],
  videoUrl: string
): RoadmapMilestone[] {
  const milestones: RoadmapMilestone[] = [];
  let currentMilestoneNumber = 1;

  for (const section of sections) {
    if (section.type === 'section') {
      // Sección como milestone sin recursos
      milestones.push({
        id: Date.now().toString() + Math.random(),
        title: section.title,
        description: `Sección: ${section.title}`,
        order: currentMilestoneNumber++,
        resources: [],
        skills: [],
        completed: false
      });
    } else {
      // Milestone normal con recurso de video
      const resource: RoadmapResource = {
        id: Date.now().toString() + Math.random(),
        title: section.title,
        url: videoUrl,
        type: 'video',
        description: `${section.title} (${section.timestamp}${section.endTimestamp ? ` - ${section.endTimestamp}` : ''})`,
        videoTimestamp: section.timestamp,
        videoEndTimestamp: section.endTimestamp,
        isVideoSegment: true,
        parentVideoUrl: videoUrl
      };

      milestones.push({
        id: Date.now().toString() + Math.random(),
        title: section.title,
        description: `Video: ${section.title}`,
        order: currentMilestoneNumber++,
        resources: [resource],
        skills: [],
        completed: false
      });
    }
  }

  return milestones;
}

/**
 * Importa un roadmap completo desde datos parseados
 */
export function createRoadmapFromImport(
  data: ImportRoadmapData,
  author: string
): Roadmap {
  const milestones = sectionsToMilestones(data.sections, data.videoUrl);

  return {
    id: Date.now().toString(),
    title: data.title,
    description: data.description,
    categoryId: data.categoryId,
    subCategoryId: data.subCategoryId,
    author,
    createdAt: new Date().toISOString(),
    milestones,
    prerequisites: [],
    goals: [],
    tags: [],
    isPublic: true
  };
}

/**
 * Valida que el texto tenga el formato correcto
 */
export function validateTimestampText(text: string): {
  valid: boolean;
  error?: string;
  sectionsCount?: number;
  milestonesCount?: number;
} {
  if (!text.trim()) {
    return { valid: false, error: 'El texto está vacío' };
  }

  const sections = parseTimestampText(text);
  
  if (sections.length === 0) {
    return { valid: false, error: 'No se encontraron timestamps válidos' };
  }

  const sectionCount = sections.filter(s => s.type === 'section').length;
  const milestoneCount = sections.filter(s => s.type === 'milestone').length;

  if (milestoneCount === 0) {
    return { valid: false, error: 'No se encontraron hitos (timestamps con títulos)' };
  }

  return {
    valid: true,
    sectionsCount: sectionCount,
    milestonesCount: milestoneCount
  };
}

/**
 * Convierte hitos del formato de importación a RoadmapMilestone[]
 */
export function hitosToMilestones(hitos: ImportHito[]): RoadmapMilestone[] {
  return hitos.map((hito, index) => {
    const resource: RoadmapResource = {
      id: Date.now().toString() + Math.random(),
      title: hito.resurce.title,
      url: hito.resurce.videoUrl,
      type: 'video',
      description: hito.resurce.description || hito.resurce.title,
      videoTimestamp: hito.resurce.TimestampInicio,
      videoEndTimestamp: hito.resurce.TimestampFin,
      isVideoSegment: true,
      parentVideoUrl: hito.resurce.videoUrl
    };

    return {
      id: Date.now().toString() + Math.random(),
      title: hito.title,
      description: hito.resurce.description || `Video: ${hito.title}`,
      order: index + 1,
      estimatedHours: hito.hoursSpent,
      resources: [resource],
      skills: [],
      completed: false
    };
  });
}

/**
 * Genera JSON de ejemplo para importar
 */
export function generateExampleJSON(): string {
  const example: ImportRoadmapJSON = {
    RoadMapTitle: "Curso Java Completo",
    RoadMapDescription: "Aprende Java desde cero hasta programación avanzada",
    categoryId: "programming",
    subCategoryId: null,
    weekDuration: "8",
    MainvideoUrl: "https://youtu.be/ejemplo",
    hitos: [
      {
        title: "Introducción a Java",
        hoursSpent: 0.5,
        resurce: {
          title: "Introducción a Java",
          description: "Conceptos básicos de Java",
          type: "Video",
          videoUrl: "https://youtu.be/ejemplo",
          TimestampInicio: "00:00:00",
          TimestampFin: "00:30:00"
        }
      },
      {
        title: "Variables y tipos de datos",
        hoursSpent: 0.75,
        resurce: {
          title: "Variables y tipos de datos",
          description: "Aprende sobre variables en Java",
          type: "Video",
          videoUrl: "https://youtu.be/ejemplo",
          TimestampInicio: "00:30:00",
          TimestampFin: "01:15:00"
        }
      }
    ]
  };

  return JSON.stringify(example, null, 2);
}

/**
 * Importa desde JSON con formato de hitos
 */
export function importFromJSON(jsonText: string, author: string): Roadmap {
  const data: ImportRoadmapJSON = JSON.parse(jsonText);
  
  if (!data.RoadMapTitle || !data.MainvideoUrl || !data.categoryId) {
    throw new Error('JSON inválido: faltan campos requeridos (RoadMapTitle, MainvideoUrl, categoryId)');
  }

  if (!data.hitos || data.hitos.length === 0) {
    throw new Error('JSON inválido: debe contener al menos un hito');
  }

  const milestones = hitosToMilestones(data.hitos);
  
  return {
    id: Date.now().toString(),
    title: data.RoadMapTitle,
    description: data.RoadMapDescription || '',
    categoryId: data.categoryId,
    subCategoryId: data.subCategoryId || undefined,
    estimatedWeeks: data.weekDuration ? parseInt(data.weekDuration) : undefined,
    author,
    createdAt: new Date().toISOString(),
    milestones,
    prerequisites: [],
    goals: [],
    tags: [],
    isPublic: true
  };
}

/**
 * Valida JSON con formato de hitos
 */
export function validateImportJSON(jsonText: string): {
  valid: boolean;
  error?: string;
  hitosCount?: number;
} {
  try {
    const data: ImportRoadmapJSON = JSON.parse(jsonText);
    
    if (!data.RoadMapTitle) {
      return { valid: false, error: 'Falta campo requerido: RoadMapTitle' };
    }
    
    if (!data.MainvideoUrl) {
      return { valid: false, error: 'Falta campo requerido: MainvideoUrl' };
    }
    
    if (!data.categoryId) {
      return { valid: false, error: 'Falta campo requerido: categoryId' };
    }
    
    if (!data.hitos || !Array.isArray(data.hitos)) {
      return { valid: false, error: 'Falta campo requerido: hitos (debe ser un array)' };
    }
    
    if (data.hitos.length === 0) {
      return { valid: false, error: 'Debe haber al menos un hito' };
    }
    
    // Validar estructura de cada hito
    for (let i = 0; i < data.hitos.length; i++) {
      const hito = data.hitos[i];
      
      if (!hito.title) {
        return { valid: false, error: `Hito ${i + 1}: falta el título` };
      }
      
      if (!hito.resurce) {
        return { valid: false, error: `Hito ${i + 1}: falta el recurso (resurce)` };
      }
      
      if (!hito.resurce.videoUrl) {
        return { valid: false, error: `Hito ${i + 1}: falta videoUrl en el recurso` };
      }
      
      if (!hito.resurce.TimestampInicio) {
        return { valid: false, error: `Hito ${i + 1}: falta TimestampInicio` };
      }
    }
    
    return {
      valid: true,
      hitosCount: data.hitos.length
    };
    
  } catch (error) {
    return { 
      valid: false, 
      error: error instanceof Error ? error.message : 'JSON mal formado' 
    };
  }
}
