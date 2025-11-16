
import { Category, SubCategory } from '@/types/learning';

export const initialCategories: Category[] = [
  {
    id: '1',
    name: 'Programación',
    description: 'Desarrollo de software, lenguajes y frameworks',
    icon: 'Code',
    color: '#3b82f6',
  },
  {
    id: '2',
    name: 'Diseño',
    description: 'Diseño gráfico, UX/UI y herramientas creativas',
    icon: 'Palette',
    color: '#ec4899',
  },
  {
    id: '3',
    name: 'Marketing',
    description: 'Marketing digital, SEO y estrategias de contenido',
    icon: 'TrendingUp',
    color: '#10b981',
  },
  {
    id: '4',
    name: 'Ciencia de Datos',
    description: 'Análisis de datos, machine learning y estadística',
    icon: 'BarChart',
    color: '#f59e0b',
  },
  {
    id: '5',
    name: 'Negocios',
    description: 'Emprendimiento, gestión y finanzas',
    icon: 'Briefcase',
    color: '#8b5cf6',
  },
];

export const initialSubCategories: SubCategory[] = [
  { id: '1-1', categoryId: '1', name: 'JavaScript', description: 'Lenguaje de programación web' },
  { id: '1-2', categoryId: '1', name: 'Python', description: 'Lenguaje versátil y popular' },
  { id: '1-3', categoryId: '1', name: 'React', description: 'Biblioteca para interfaces de usuario' },
  { id: '1-4', categoryId: '1', name: 'Node.js', description: 'JavaScript en el servidor' },
  { id: '2-1', categoryId: '2', name: 'UI/UX', description: 'Diseño de experiencia de usuario' },
  { id: '2-2', categoryId: '2', name: 'Figma', description: 'Herramienta de diseño colaborativo' },
  { id: '2-3', categoryId: '2', name: 'Ilustración', description: 'Arte digital y vectorial' },
  { id: '3-1', categoryId: '3', name: 'SEO', description: 'Optimización para motores de búsqueda' },
  { id: '3-2', categoryId: '3', name: 'Redes Sociales', description: 'Marketing en plataformas sociales' },
  { id: '3-3', categoryId: '3', name: 'Content Marketing', description: 'Estrategias de contenido' },
  { id: '4-1', categoryId: '4', name: 'Machine Learning', description: 'Aprendizaje automático' },
  { id: '4-2', categoryId: '4', name: 'Análisis de Datos', description: 'Procesamiento y visualización' },
  { id: '4-3', categoryId: '4', name: 'Big Data', description: 'Manejo de grandes volúmenes de datos' },
  { id: '5-1', categoryId: '5', name: 'Emprendimiento', description: 'Creación de startups' },
  { id: '5-2', categoryId: '5', name: 'Gestión de Proyectos', description: 'Metodologías ágiles' },
  { id: '5-3', categoryId: '5', name: 'Finanzas', description: 'Gestión financiera empresarial' },
];
