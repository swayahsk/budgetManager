import React, { useEffect, useState } from 'react';
import { supabase } from './supabase';

export default function AuthCallback() {
  const [status, setStatus] = useState('Connexion en cours...');

  useEffect(() => {
    const handleCallback = async () => {
      try {
        // Récupérer tous les paramètres possibles
        const hashParams = new URLSearchParams(window.location.hash.substring(1));
        const queryParams = new URLSearchParams(window.location.search);
        
        const accessToken = hashParams.get('access_token') || queryParams.get('access_token');
        const refreshToken = hashParams.get('refresh_token') || queryParams.get('refresh_token');
        const error = hashParams.get('error') || queryParams.get('error');
        const errorDescription = hashParams.get('error_description') || queryParams.get('error_description');

        console.log('Callback params:', { accessToken: !!accessToken, refreshToken: !!refreshToken, error });

        if (error) {
          setStatus('❌ Erreur: ' + errorDescription);
          setTimeout(() => window.location.href = '/', 3000);
          return;
        }

        if (accessToken && refreshToken) {
          setStatus('✅ Authentification réussie...');
          
          // Créer la session
          const { data, error: sessionError } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });

          if (sessionError) {
            console.error('Erreur session:', sessionError);
            setStatus('❌ Erreur: ' + sessionError.message);
            setTimeout(() => window.location.href = '/', 3000);
          } else {
            console.log('Session créée:', data.session?.user?.email);
            setStatus('✅ Redirection...');
            // Rediriger vers la page principale
            setTimeout(() => window.location.href = '/', 1000);
          }
        } else {
          setStatus('⚠️ Aucun token trouvé, redirection...');
          setTimeout(() => window.location.href = '/', 2000);
        }
      } catch (err) {
        console.error('Erreur callback:', err);
        setStatus('❌ Erreur technique: ' + err.message);
        setTimeout(() => window.location.href = '/', 3000);
      }
    };

    handleCallback();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 text-center max-w-md">
        <div className="inline-block animate-spin rounded-full h-16 w-16 border-b-2 border-indigo-600 mb-4"></div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">
          Connexion
        </h2>
        <p className="text-gray-600">
          {status}
        </p>
      </div>
    </div>
  );
}