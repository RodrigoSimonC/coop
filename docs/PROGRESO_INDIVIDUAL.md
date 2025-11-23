# 👤 Sistema de Progreso Individual por Usuario

## 🎯 Cambio Importante

**Antes:** El progreso de hitos (completado/pendiente) se guardaba en el roadmap mismo → **todos los usuarios veían el mismo progreso**

**Ahora:** Cada usuario tiene su propio progreso independiente → **tu progreso es privado**

## 🔄 Cómo Funciona

### Nueva Colección: `userProgress`

```typescript
{
  id: "userId_roadmapId",          // Ej: "user123_roadmap456"
  userId: "user123",
  roadmapId: "roadmap456",
  completedMilestones: [           // Array de IDs de hitos completados
    "milestone1",
    "milestone2"
  ],
  lastUpdated: "2025-11-18T..."
}
```

### Servicio: `user-progress-service.ts`

```typescript
// Marcar/desmarcar un hito
toggleMilestoneCompletion(userId, roadmapId, milestoneId)

// Obtener progreso
getUserRoadmapProgress(userId, roadmapId)

// Listener en tiempo real
subscribeToUserProgress(userId, roadmapId, callback)

// Verificar si está completado
isMilestoneCompleted(progress, milestoneId)

// Porcentaje de completado
getRoadmapCompletionPercentage(progress, totalMilestones)
```

### Hook: `useUserProgress`

```typescript
const userProgress = useUserProgress(userId, roadmapId);

// Métodos disponibles:
userProgress.toggleMilestone(milestoneId)
userProgress.isCompleted(milestoneId)
userProgress.getCompletedCount()
userProgress.getCompletionPercentage(totalMilestones)
userProgress.resetProgress()
```

## 📱 Componentes Actualizados

### 1. `RoadmapDetailDialog.tsx`
- Usa `useUserProgress` en lugar de `milestone.completed`
- Cada usuario ve su propio progreso
- Checkboxes funcionan individualmente

### 2. `RoadmapCard.tsx`
- Muestra "Tu progreso" en lugar de progreso global
- Barra de progreso basada en completados del usuario
- Contador individual

### 3. `useRoadmaps.ts`
- `toggleMilestone()` marcado como **DEPRECATED**
- Ya no modifica el roadmap global
- Muestra warning si se intenta usar

## ✅ Beneficios

1. **Privacidad**: Tu progreso no afecta a otros usuarios
2. **Personalización**: Cada quien avanza a su ritmo
3. **Persistencia**: Tu progreso se guarda en Firestore
4. **Tiempo Real**: Cambios se sincronizan automáticamente
5. **Multi-dispositivo**: Tu progreso se ve en cualquier dispositivo donde inicies sesión

## 🔒 Seguridad (Firestore Rules)

```javascript
match /userProgress/{progressId} {
  allow read: if true;  // Todos pueden ver progreso
  allow create: if true;
  allow update: if request.resource.data.userId == resource.data.userId; // Solo el dueño
  allow delete: if request.resource.data.userId == resource.data.userId; // Solo el dueño
}
```

## 🚀 Uso en la App

### Marcar un hito como completado

1. Abre un roadmap
2. Click en el checkbox del hito
3. ✅ Solo TÚ verás ese hito como completado
4. Otros usuarios verán su propio progreso

### Ver tu progreso

- **RoadmapCard**: Barra de progreso muestra tus hitos completados
- **RoadmapDetailDialog**: 
  - Header: "X/Y Hitos Completados" (tuyos)
  - Timeline: Nodos verdes = tus hitos completados
  - Badge "Completado" solo en tus hitos

## 🔧 Migración de Datos Antiguos

Los roadmaps creados antes todavía tienen `milestone.completed` en su estructura, pero **ya no se usa**.

El nuevo sistema ignora esos valores y usa la colección `userProgress` en su lugar.

## 📊 Ejemplo de Datos

```
Roadmap "Curso Java":
  - milestone1: "Variables"
  - milestone2: "POO"
  - milestone3: "Spring Boot"

Usuario A (userProgress):
  completedMilestones: ["milestone1"]  ← Solo ve milestone1 completado

Usuario B (userProgress):
  completedMilestones: ["milestone1", "milestone2"]  ← Ve 1 y 2 completados

Usuario C (sin registro en userProgress):
  completedMilestones: []  ← No ve ninguno completado
```

## 🐛 Troubleshooting

**"No se actualiza mi progreso"**
- Verifica que estés logueado
- El progreso requiere `userId` válido

**"Veo el progreso de otro usuario"**
- Imposible: cada documento en `userProgress` está vinculado a un `userId` específico

**"Perdí mi progreso"**
- Tu progreso está en Firestore bajo tu `userId`
- Mientras uses el mismo usuario, tu progreso persiste

## 🎓 Próximas Mejoras Sugeridas

1. **Estadísticas**: Panel con todos tus roadmaps y progreso global
2. **Logros**: Badges por completar X% de roadmaps
3. **Compartir**: Compartir tu progreso con otros usuarios
4. **Exportar**: Descargar tu progreso como JSON/PDF
5. **Gráficas**: Visualización de tu progreso en el tiempo
