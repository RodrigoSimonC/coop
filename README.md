# 🚀 Plataforma Colaborativa de Aprendizaje

Plataforma educativa colaborativa construida con Next.js 15, React 19 y Firebase.

## ✨ Características Principales

- 🔐 **Autenticación Custom** - Sistema de usuarios con username/password (sin Firebase Auth)
- 🔄 **Tiempo Real** - Actualizaciones en vivo con Firestore onSnapshot
- 🔔 **Notificaciones** - Sistema de menciones con @username
- 🗺️ **Roadmaps** - Rutas de aprendizaje con hitos y recursos
- 📚 **Recursos** - Compartir links, videos, documentos, código
- ❓ **Preguntas** - Sistema de Q&A con respuestas anidadas
- 🎯 **Desafíos** - Retos técnicos para roadmaps
- 🎬 **Importar desde Video** - Crear roadmaps desde videos largos con timestamps

## 🎬 Nueva Funcionalidad: Importar Roadmaps

Importa roadmaps completos desde videos largos (ej. cursos de YouTube de 7+ horas) usando JSON estructurado.

**Ver documentación completa:** [`docs/FORMATO_JSON.md`](docs/FORMATO_JSON.md)

### Ejemplo Rápido

```json
{
  "RoadMapTitle": "Curso Python",
  "RoadMapDescription": "Python desde cero",
  "categoryId": "programming",
  "MainvideoUrl": "https://youtu.be/VIDEO_ID",
  "hitos": [
    {
      "title": "Introducción",
      "hoursSpent": 0.5,
      "resurce": {
        "title": "Introducción a Python",
        "type": "Video",
        "videoUrl": "https://youtu.be/VIDEO_ID",
        "TimestampInicio": "00:00:00",
        "TimestampFin": "00:30:00"
      }
    }
  ]
}
```

El sistema crea automáticamente:
- ✅ Roadmap completo con todos los hitos
- ✅ Enlaces directos a cada timestamp del video
- ✅ Duración calculada por segmento

## 🚀 Getting Started

### Desarrollo

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
