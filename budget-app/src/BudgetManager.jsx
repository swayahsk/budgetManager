import React, { useEffect, useState } from 'react';
import { supabase } from './supabase.js';
import Login from './Login.jsx';
import BudgetManager from './BudgetManager.jsx';

export default function App() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Gérer le hash de l'URL (magic link)
    const handleAuthCallback = async () => {
      // Vérifier si on a un hash avec des tokens
      const hashParams = new URLSearchParams(window.location.hash.substring(1));
      const accessToken = hashParams.get('access_token');
      const refreshToken = hashParams.get('refresh_token');
      const type = hashParams.get('type');

      // Si on a des tokens dans l'URL (retour du magic link)
      if (accessToken && refreshToken && type === 'magiclink') {
        console.log('Magic link détecté, création de la session...');
        
        try {
          const { data, error } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });

          if (error) {
            console.error('Erreur lors de la création de session:', error);
            alert('Erreur de connexion: ' + error.message);
          } else {
            console.log('Session créée avec succès:', data.session?.user?.email);
            setSession(data.session);
            // Nettoyer l'URL
            window.history.replaceState({}, document.title, window.location.pathname);
          }
        } catch (err) {
          console.error('Erreur:', err);
        }
        
        setLoading(false);
        return;
      }

      // Vérifier les query params (autre format possible)
      const queryParams = new URLSearchParams(window.location.search);
      const token = queryParams.get('token');
      const tokenType = queryParams.get('type');

      if (token && tokenType) {
        console.log('Token dans query params détecté...');
        try {
          const { data, error } = await supabase.auth.verifyOtp({
            token_hash: token,
            type: tokenType === 'magiclink' ? 'magiclink' : 'email',
          });

          if (error) {
            console.error('Erreur OTP:', error);
          } else {
            console.log('OTP vérifié:', data.session?.user?.email);
            setSession(data.session);
            window.history.replaceState({}, document.title, window.location.pathname);
          }
        } catch (err) {
          console.error('Erreur:', err);
        }
        
        setLoading(false);
        return;
      }

      // Sinon, vérifier la session existante
      const { data: { session } } = await supabase.auth.getSession();
      console.log('Session existante:', session?.user?.email || 'Aucune');
      setSession(session);
      setLoading(false);
    };

    handleAuthCallback();

    // Écouter les changements d'authentification
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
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
          <p className="mt-4 text-gray-600">Connexion en cours...</p>
        </div>
      </div>
    );
  }

  // Si connecté, afficher le budget manager, sinon la page de connexion
  return session ? <BudgetManager user={session.user} /> : <Login />;
}