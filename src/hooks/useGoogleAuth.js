// hooks/useGoogleAuth.js
import { useEffect, useState } from 'react';

const useGoogleAuth = () => {
  const [isGoogleLoaded, setIsGoogleLoaded] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadGoogleScript = () => {
      return new Promise((resolve, reject) => {
        // Vérifier si le script est déjà chargé
        if (window.google?.accounts?.id) {
          setIsGoogleLoaded(true);
          resolve();
          return;
        }

        const scriptId = 'google-identity-services';
        
        // Éviter de charger le script plusieurs fois
        if (document.getElementById(scriptId)) {
          // Attendre que le script se charge
          const checkLoaded = setInterval(() => {
            if (window.google?.accounts?.id) {
              clearInterval(checkLoaded);
              setIsGoogleLoaded(true);
              resolve();
            }
          }, 100);
          
          setTimeout(() => {
            clearInterval(checkLoaded);
            reject(new Error('Timeout chargement Google'));
          }, 5000);
          
          return;
        }

        // Créer et charger le script
        const script = document.createElement('script');
        script.id = scriptId;
        script.src = 'https://accounts.google.com/gsi/client';
        script.async = true;
        script.defer = true;
        
        script.onload = () => {
          if (window.google?.accounts?.id) {
            setIsGoogleLoaded(true);
            resolve();
          } else {
            reject(new Error('Google script chargé mais API non disponible'));
          }
        };
        
        script.onerror = () => {
          reject(new Error('Échec chargement Google script'));
        };
        
        document.head.appendChild(script);
      });
    };

    loadGoogleScript().catch((err) => {
      console.error('Erreur chargement Google:', err);
      setError(err.message);
    });
  }, []);

  return { isGoogleLoaded, error };
};

export default useGoogleAuth;