'use client';

import { useEffect, useState } from 'react';
import { collection, addDoc, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase-config';

export default function TestFirebasePage() {
  const [status, setStatus] = useState<string>('Testing...');
  const [error, setError] = useState<string>('');
  const [data, setData] = useState<any[]>([]);

  useEffect(() => {
    testFirestore();
  }, []);

  const testFirestore = async () => {
    try {
      setStatus('🔄 Conectando a Firestore...');
      
      // Test 1: Verificar que db existe
      if (!db) {
        throw new Error('Firestore no está inicializado');
      }
      setStatus('✅ Firestore inicializado');

      // Test 2: Intentar escribir
      setStatus('🔄 Escribiendo documento de prueba...');
      const testRef = collection(db, 'test');
      const docRef = await addDoc(testRef, {
        message: 'Hello from Firebase!',
        timestamp: new Date().toISOString(),
        user: 'Test User'
      });
      setStatus(`✅ Documento creado: ${docRef.id}`);

      // Test 3: Intentar leer
      setStatus('🔄 Leyendo documentos...');
      const snapshot = await getDocs(testRef);
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setData(docs);
      setStatus(`✅ Firebase funciona! ${docs.length} documentos`);

    } catch (err: any) {
      console.error('Firebase Error:', err);
      setError(err.message || String(err));
      setStatus('❌ Error al conectar con Firebase');
    }
  };

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-2xl mx-auto space-y-6">
        <h1 className="text-3xl font-bold">🔥 Firebase Test</h1>
        
        <div className="border rounded-lg p-6 space-y-4">
          <div>
            <strong>Estado:</strong>
            <p className="text-lg mt-2">{status}</p>
          </div>

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
              <strong>Error:</strong>
              <p className="mt-2">{error}</p>
              
              {error.includes('Missing or insufficient permissions') && (
                <div className="mt-4 text-sm">
                  <p className="font-bold">⚠️ Problema de Permisos</p>
                  <p className="mt-2">Ve a Firebase Console → Firestore Database → Rules</p>
                  <pre className="mt-2 bg-black text-white p-2 rounded text-xs overflow-auto">
{`rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;
    }
  }
}`}
                  </pre>
                </div>
              )}

              {error.includes('BLOCKED') && (
                <div className="mt-4 text-sm">
                  <p className="font-bold">⚠️ Bloqueado por Ad Blocker</p>
                  <p className="mt-2">Desactiva uBlock Origin, AdBlock u otras extensiones</p>
                </div>
              )}
            </div>
          )}

          {data.length > 0 && (
            <div>
              <strong>Documentos en Firestore:</strong>
              <pre className="mt-2 bg-gray-100 p-4 rounded overflow-auto text-xs">
                {JSON.stringify(data, null, 2)}
              </pre>
            </div>
          )}
        </div>

        <button
          onClick={testFirestore}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          🔄 Reintentar Test
        </button>

        <div className="text-sm text-muted-foreground space-y-2">
          <p><strong>Instrucciones:</strong></p>
          <ol className="list-decimal list-inside space-y-1">
            <li>Desactiva Ad Blocker (uBlock, AdBlock)</li>
            <li>Ve a <a href="https://console.firebase.google.com/project/colaborative-16e02/firestore" target="_blank" className="text-blue-600 underline">Firebase Console</a></li>
            <li>Verifica que Firestore esté habilitado</li>
            <li>Configura las reglas de seguridad (arriba)</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
