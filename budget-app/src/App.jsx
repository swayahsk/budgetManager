import React, { useEffect, useState } from 'react';
import { supabase } from './supabase.js';
import Login from './Login.jsx';
import BudgetManager from './BudgetManager.jsx';
import AuthCallback from './AuthCallback.jsx';

export default function App() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  // Détecter si on est sur la page de callback
  const isAuthCallback = window.location.hash.includes('access_token') || 
                         window.location.search.includes('access_token') ||
                         window.location.pathname === '/auth/callback';

  // Si on est sur la page callback, afficher directement AuthCallback
  if (isAuthCallback) {
    return <AuthCallback />;
  }

  useEffect(() => {
    // Récupérer la session au chargement
    supabase.auth.getSession().then(({ data: { session } }) => {
      console.log('Session initiale:', session?.user?.email || 'Aucune');
      setSession(session);
      setLoading(false);
    });

    // Écouter les changements d'authentification
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      console.log('Auth state changed:', event, session?.user?.email);
      
      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
        setSession(session);
      } else if (event === 'SIGNED_OUT') {
        setSession(null);
      }
      
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Afficher un loader pendant le chargement
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
          <p className="mt-4 text-gray-600">Chargement...</p>
        </div>
      </div>
    );
  }

  // Si connecté, afficher le budget manager, sinon la page de connexion
  return session ? <BudgetManager user={session.user} /> : <Login />;
}