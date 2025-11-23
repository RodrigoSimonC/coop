# 🔒 Configuración de Seguridad de Firestore

## ⚠️ IMPORTANTE: Configurar Reglas de Seguridad

### Paso 1: Ir a Firebase Console
https://console.firebase.google.com/project/colaborative-16e02/firestore/rules

### Paso 2: Copiar las reglas del archivo `firestore.rules`

### Paso 3: Publicar las reglas

Las reglas actuales permiten:
- ✅ **Lectura pública**: Todos pueden leer datos (para roadmaps compartidos)
- ✅ **Escritura limitada**: Solo el creador puede modificar/eliminar sus propios documentos
- ⚠️ **Sin Authentication**: Como no usas Firebase Auth, la seguridad es básica

## 🔐 Para Máxima Seguridad (Futuro)

Implementar Firebase Authentication:

1. **Email/Password**
2. **Google Sign-In**
3. **GitHub OAuth**

Luego actualizar reglas a:
```javascript
allow write: if request.auth != null && 
               request.auth.uid == resource.data.authorId;
```

## ✅ Cambios Implementados

### 1. **Borrado Correcto de Firestore**
- `deleteRoadmap()` ahora SÍ borra documentos de Firestore
- `deleteResource()` ahora SÍ borra documentos de Firestore
- `deleteQuestion()` ahora SÍ borra documentos de Firestore
- `deleteCategory()` implementado
- `deleteSubCategory()` implementado

### 2. **Estructura de Datos**
Cada documento debe tener:
```typescript
{
  id: string,
  createdBy: string, // username del creador
  author: string,    // username del autor
  createdAt: string,
  updatedAt: string,
  // ... otros campos
}
```

### 3. **Reglas de Seguridad**
- Lectura: Pública (todos pueden ver)
- Escritura: Solo el creador puede modificar/eliminar

## 🚀 Desplegar Reglas

### Opción 1: Desde Firebase Console (Recomendado)
1. Abre: https://console.firebase.google.com/project/colaborative-16e02/firestore/rules
2. Copia el contenido de `firestore.rules`
3. Pega en el editor
4. Haz clic en "Publicar"

### Opción 2: Desde Firebase CLI
```bash
# Instalar Firebase CLI
npm install -g firebase-tools

# Login
firebase login

# Inicializar proyecto
firebase init firestore

# Desplegar reglas
firebase deploy --only firestore:rules
```

## 🧪 Probar Firebase

Abre: http://localhost:3000/test-firebase

Esto te dirá si:
- ✅ Firebase está conectado
- ✅ Puedes escribir en Firestore
- ✅ Puedes leer de Firestore
- ❌ Si hay errores de permisos

## 📊 Monitorear Uso (Free Tier)

Firebase Free Tier incluye:
- 📖 **50,000 lecturas/día**
- ✍️ **20,000 escrituras/día**
- 🗑️ **20,000 eliminaciones/día**
- 💾 **1 GB de almacenamiento**

Monitorea en: https://console.firebase.google.com/project/colaborative-16e02/usage

## 🐛 Problemas Comunes

### "Missing or insufficient permissions"
- **Causa**: Reglas de Firestore no configuradas
- **Solución**: Copia las reglas de `firestore.rules` a Firebase Console

### "ERR_BLOCKED_BY_CLIENT"
- **Causa**: Ad blocker bloqueando Firebase
- **Solución**: Desactiva uBlock Origin, AdBlock o extensiones similares

### Documentos no se borran
- **Causa**: Hooks usaban `saveAll()` en lugar de `delete()`
- **Solución**: ✅ Ya arreglado en este commit

## 📝 Notas

- **Sin Authentication**: La seguridad es básica. Cualquiera puede crear datos.
- **Producción**: Implementa Firebase Auth antes de hacer público el sitio.
- **Optimización**: El sistema de optimización está en `src/lib/` pero NO en el frontend (solo backend/lógica).
