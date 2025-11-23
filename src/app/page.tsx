'use client';

import { useState, useEffect } from 'react';
import HomeApp from '@/components/home/HomeApp';
import AuthDialog from '@/components/auth/AuthDialog';
import { isAuthenticated } from '@/lib/auth-service';

export default function Home() {
  const [authenticated, setAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setAuthenticated(isAuthenticated());
    setLoading(false);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Cargando...</p>
        </div>
      </div>
    );
  }

  if (!authenticated) {
    return <AuthDialog onSuccess={() => setAuthenticated(true)} />;
  }

  return <HomeApp />;
}
