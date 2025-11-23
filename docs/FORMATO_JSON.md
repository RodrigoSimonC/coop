# 📦 Importar Roadmap - Formato JSON

## 🎯 Estructura del JSON

```json
{
  "RoadMapTitle": "Título del roadmap",
  "RoadMapDescription": "Descripción del roadmap",
  "categoryId": "ID de la categoría",
  "subCategoryId": null,
  "weekDuration": "8",
  "MainvideoUrl": "https://youtu.be/VIDEO_ID",
  "hitos": [
    {
      "title": "Título del hito",
      "hoursSpent": 0.5,
      "resurce": {
        "title": "Título del recurso",
        "description": "Descripción del contenido",
        "type": "Video",
        "videoUrl": "https://youtu.be/VIDEO_ID",
        "TimestampInicio": "00:15:30",
        "TimestampFin": "00:45:00"
      }
    }
  ]
}
```

## 📋 Campos Requeridos

### Nivel Roadmap
- ✅ **RoadMapTitle** (string): Título del roadmap
- ✅ **RoadMapDescription** (string): Descripción
- ✅ **categoryId** (string): ID de categoría existente
- ✅ **MainvideoUrl** (string): URL del video principal
- ✅ **hitos** (array): Lista de hitos (mínimo 1)

### Nivel Hito
- ✅ **title** (string): Título del hito
- ✅ **resurce** (object): Recurso de video

### Nivel Recurso
- ✅ **title** (string): Título del recurso
- ✅ **type** (string): Tipo (normalmente "Video")
- ✅ **videoUrl** (string): URL del video
- ✅ **TimestampInicio** (string): Timestamp inicio (formato: HH:MM:SS)

## 🔧 Campos Opcionales

### Nivel Roadmap
- **subCategoryId** (string | null): ID de subcategoría
- **weekDuration** (string): Duración estimada en semanas

### Nivel Hito
- **hoursSpent** (number): Horas estimadas del hito

### Nivel Recurso
- **description** (string): Descripción del recurso
- **TimestampFin** (string): Timestamp fin (formato: HH:MM:SS)

## ✅ Ejemplo Completo

```json
{
  "RoadMapTitle": "Curso Python Completo",
  "RoadMapDescription": "Aprende Python desde cero hasta proyectos avanzados",
  "categoryId": "programming",
  "subCategoryId": null,
  "weekDuration": "6",
  "MainvideoUrl": "https://youtu.be/8DvywoWv6gI",
  "hitos": [
    {
      "title": "Introducción a Python",
      "hoursSpent": 0.5,
      "resurce": {
        "title": "Introducción a Python",
        "description": "Conceptos básicos de Python y configuración",
        "type": "Video",
        "videoUrl": "https://youtu.be/8DvywoWv6gI",
        "TimestampInicio": "00:00:00",
        "TimestampFin": "00:30:00"
      }
    },
    {
      "title": "Variables y tipos de datos",
      "hoursSpent": 0.75,
      "resurce": {
        "title": "Variables y tipos de datos",
        "description": "Aprende sobre tipos de datos en Python",
        "type": "Video",
        "videoUrl": "https://youtu.be/8DvywoWv6gI",
        "TimestampInicio": "00:30:00",
        "TimestampFin": "01:15:00"
      }
    },
    {
      "title": "Estructuras de control",
      "hoursSpent": 1.0,
      "resurce": {
        "title": "Estructuras de control",
        "description": "If, else, bucles for y while",
        "type": "Video",
        "videoUrl": "https://youtu.be/8DvywoWv6gI",
        "TimestampInicio": "01:15:00",
        "TimestampFin": "02:15:00"
      }
    },
    {
      "title": "Funciones en Python",
      "hoursSpent": 0.8,
      "resurce": {
        "title": "Funciones en Python",
        "description": "Definición y uso de funciones",
        "type": "Video",
        "videoUrl": "https://youtu.be/8DvywoWv6gI",
        "TimestampInicio": "02:15:00",
        "TimestampFin": "03:03:00"
      }
    }
  ]
}
```

## 🚀 Cómo Importar

1. Ve a **Roadmaps** → Click en **"Importar"**
2. Pega tu JSON en el área de texto
3. Click en **"Validar JSON"**
4. Si es válido ✅, click en **"Importar Roadmap"**
5. ¡Listo! Tu roadmap con todos los hitos está creado 🎉

## 💡 Tips

### Formato de Timestamps
```
"00:15:30"  ✅ Correcto (HH:MM:SS)
"15:30"     ✅ Correcto (MM:SS)
"1:15:30"   ✅ Correcto (H:MM:SS)
"0:15:30"   ✅ Correcto (H:MM:SS)
```

### Cálculo de hoursSpent
```javascript
// Si TimestampInicio = "00:30:00" y TimestampFin = "01:15:00"
// Diferencia: 45 minutos
// hoursSpent: 0.75 (45/60)
```

### URLs de Video Soportadas
```
https://youtu.be/VIDEO_ID              ✅
https://youtube.com/watch?v=VIDEO_ID   ✅
https://www.youtube.com/watch?v=ID     ✅
```

## ⚠️ Errores Comunes

### "Falta campo requerido: RoadMapTitle"
❌ Mal:
```json
{
  "title": "Mi roadmap"
}
```
✅ Bien:
```json
{
  "RoadMapTitle": "Mi roadmap"
}
```

### "Falta campo requerido: hitos"
❌ Mal:
```json
{
  "RoadMapTitle": "...",
  "milestones": [...]
}
```
✅ Bien:
```json
{
  "RoadMapTitle": "...",
  "hitos": [...]
}
```

### "Hito X: falta el recurso (resurce)"
❌ Mal:
```json
{
  "title": "Mi hito",
  "resource": { ... }
}
```
✅ Bien:
```json
{
  "title": "Mi hito",
  "resurce": { ... }
}
```

### "Debe haber al menos un hito"
❌ Mal:
```json
{
  "hitos": []
}
```
✅ Bien:
```json
{
  "hitos": [
    { ... }
  ]
}
```

## 🔍 Validación

El sistema valida automáticamente:
- ✅ JSON bien formado (sintaxis)
- ✅ Campos requeridos presentes
- ✅ Estructura correcta de hitos
- ✅ Al menos 1 hito en el array
- ✅ Cada hito tiene un recurso
- ✅ Cada recurso tiene timestamps

## 📁 Archivos de Ejemplo

- **test.json** - Ejemplo básico con 5 hitos
- **ejemplo-java.json** - Ejemplo de curso Java con 6 hitos
- Todos en la carpeta `docs/`

## 🎯 Resultado

Después de importar, tendrás:
- ✅ Roadmap completo creado
- ✅ Todos los hitos con orden correcto
- ✅ Recursos de video con timestamps
- ✅ Enlaces directos a cada segmento del video
- ✅ Duración estimada por hito
- ✅ Tu nombre de usuario como autor
