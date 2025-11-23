# 🎬 Importar Roadmaps desde Videos con Timestamps

## 📋 Descripción

Sistema para importar roadmaps completos desde videos largos (ej. cursos de YouTube de 7+ horas) usando timestamps.

## 🎯 Casos de Uso

- Cursos completos de YouTube divididos por timestamps
- Bootcamps en video con secciones marcadas
- Conferencias largas con múltiples temas
- Tutoriales extensos con capítulos

## 📝 Formato de Texto con Timestamps

### Estructura Básica

```
🔶 Sección 1
HH:MM:SS Título del hito 1
HH:MM:SS Título del hito 2

🔷 Sección 2
HH:MM:SS Título del hito 3
HH:MM:SS Título del hito 4
```

### Ejemplo Real

```
🔶 Continuación de curso
02:16:14 Bucle for
02:27:26 while
02:32:39 do while
02:36:11 Controles de flujo (break, continue, return)
02:41:08 Arreglos matrices vectores

🔷 PRÁCTICA 2
02:55:21 PRACTICA 2: Juego del ahorcado
03:16:41 Configuración de GIT
03:17:43 Repositorio externo en GITHUB
03:21:43 README.md

🔶 Continuación de curso
03:26:02 POO Programación orientada a objetos
03:30:53 Clases, atributos y métodos
03:51:58 Constructores
04:05:53 Características de la POO
04:11:03 Encapsulamiento: getters y setters
04:20:17 Herencia
04:30:37 static
04:35:56 Clase Abstracta
04:43:59 Interfaces
05:00:09 Manejo de errores: try catch
05:08:16 Exceptions
05:18:19 Colecciones
05:29:28 Hashset, Treeset y LinkedHashSet
05:40:31 ArrayList, LinkedList, Vector
05:47:02 HashMap, TreeMap, LinkedMap

🔷 PRÁCTICA 3
05:58:19 Conceptos introductorios para la práctica 3
06:17:32 PRACTICA 3: API REST con CRUD
06:19:30 Spring Initializr
06:23:47 POM
06:25:10 Maven Repository
06:34:14 Entities
06:38:00 JPA Repositories
06:40:24 Controllers
06:58:30 Application properties
06:59:45 .env (variables de entorno)
07:04:30 Docker
07:12:00 PostgreSQL
07:14:48 Postman
07:16:55 Códigos HTTP
07:21:53 Subir a repositorio Github
07:26:55 Despliegue en Railway
```

### Reglas de Formato

1. **Iconos de Sección** (opcional):
   - 🔶 = Sección de contenido teórico
   - 🔷 = Sección de práctica
   - Sin icono también funciona

2. **Timestamps**:
   - Formato: `HH:MM:SS` o `MM:SS`
   - Ejemplos: `02:16:14`, `45:30`, `1:30:45`

3. **Títulos**:
   - Cualquier texto después del timestamp
   - Se detecta automáticamente el fin del segmento (siguiente timestamp)

## 📦 Formato JSON Completo

```json
{
  "title": "Curso Java Completo - De Cero a Experto",
  "description": "Aprende Java desde fundamentos hasta Spring Boot con proyectos prácticos",
  "videoUrl": "https://www.youtube.com/watch?v=W86KTBSiX2o",
  "categoryId": "programming",
  "subCategoryId": "java",
  "timestampText": "🔶 Continuación de curso\n02:16:14 Bucle for\n02:27:26 while\n\n🔷 PRÁCTICA 2\n02:55:21 PRACTICA 2: Juego del ahorcado"
}
```

### Campos Requeridos

- `title`: Título del roadmap
- `videoUrl`: URL del video completo
- `categoryId`: ID de la categoría
- `timestampText`: Texto con los timestamps

### Campos Opcionales

- `description`: Descripción del roadmap
- `subCategoryId`: ID de la subcategoría

## 🚀 Cómo Usar

### Opción 1: Interfaz de Texto

1. Click en **"Importar"** en la pestaña de Roadmaps
2. Selecciona tab **"Texto con Timestamps"**
3. Completa:
   - Título del roadmap
   - URL del video
   - Categoría
   - Pega el texto con timestamps
4. Click en **"Validar Timestamps"**
5. Si es válido, click en **"Importar Roadmap"**

### Opción 2: Importar JSON

1. Click en **"Importar"** en la pestaña de Roadmaps
2. Selecciona tab **"JSON Completo"**
3. Pega tu JSON
4. Click en **"Validar JSON"**
5. Si es válido, click en **"Importar desde JSON"**

## ✨ Características

### Auto-detección

- Detecta automáticamente inicio y fin de cada segmento
- Calcula duración de cada hito
- Genera enlaces directos a YouTube con timestamp

### Secciones

- Las secciones con iconos (🔶/🔷) se crean como milestones sin recursos
- Útil para organizar visualmente el roadmap

### Enlaces a Video

- Cada hito tiene enlace directo al timestamp del video
- Formato: `https://youtube.com/watch?v=ID&t=XXXs`
- Click en el recurso abre el video en el timestamp exacto

## 🎓 Ejemplo Completo: Curso Java

**Video Original**: 7+ horas de duración

**Resultado Importado**:
- 40+ hitos individuales
- 4 secciones organizadas
- Cada hito con timestamp exacto
- Navegación directa a cada tema

## 🔧 Validación

El sistema valida:
- ✅ Formato de timestamps correcto
- ✅ Al menos 1 hito encontrado
- ✅ Campos requeridos completos
- ✅ JSON bien formado (si se usa)

## 💡 Tips

1. **Copia desde YouTube**: Muchos videos largos ya tienen timestamps en la descripción
2. **Organiza por Secciones**: Usa 🔶 y 🔷 para dividir teoría/práctica
3. **Nombres Descriptivos**: Los títulos de los hitos aparecerán en el roadmap
4. **Revisa el Preview**: Usa "Validar" antes de importar

## 🐛 Troubleshooting

**"No se encontraron timestamps válidos"**
- Verifica formato: debe ser `HH:MM:SS Título` o `MM:SS Título`
- Asegúrate de tener al menos un timestamp

**"JSON mal formado"**
- Usa un validador JSON online
- Copia el ejemplo y modifica los valores

**"Faltan campos requeridos"**
- Completa: title, videoUrl, categoryId
- timestampText debe tener contenido

## 📚 Recursos Adicionales

- Video de ejemplo: [Curso Java Completo](https://www.youtube.com/watch?v=W86KTBSiX2o)
- Formato de timestamps: HH:MM:SS o MM:SS
- Máximo recomendado: 100 hitos por roadmap
