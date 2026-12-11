// components/CustomGoogleButton.jsx - VERSION CORRIGÉE
import React, { useEffect, useRef, useState } from 'react';
import { FaGoogle, FaSpinner } from 'react-icons/fa';
import { GOOGLE_CLIENT_ID } from '@/config/keys';

const CustomGoogleButton = ({ onClick, disabled, isLoading }) => {
  const googleButtonRef = useRef(null);
  const [googleLoaded, setGoogleLoaded] = useState(false);

  useEffect(() => {
    const initializeGoogle = () => {
      try {
        const clientId = GOOGLE_CLIENT_ID;
        
        if (!clientId) {
          console.error('❌ Google Client ID manquant');
          console.log('VITE_GOOGLE_CLIENT_ID:', GOOGLE_CLIENT_ID);
          return;
        }

        console.log('🔧 Initialisation Google avec Client ID:', clientId);

        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: (response) => {
            console.log('✅ Réponse Google reçue:', response);
            
            // 🔥 CORRECTION: Envoyer le credential comme id_token
            if (onClick && response.credential) {
              // Créer un objet similaire à ce qu'attend le backend
              const backendResponse = {
                credential: response.credential,
                id_token: response.credential  // Dupliquer pour compatibilité
              };
              onClick(backendResponse);
            } else {
              console.error('❌ Pas de credential dans la réponse:', response);
            }
          },
          auto_select: false,
          cancel_on_tap_outside: true,
          context: 'signin',
          ux_mode: 'popup',
        });

        setGoogleLoaded(true);
        
        // Tenter de rendre le bouton immédiatement
        if (googleButtonRef.current && window.google?.accounts?.id) {
          window.google.accounts.id.renderButton(
            googleButtonRef.current,
            {
              type: 'standard',
              theme: 'outline',
              size: 'large',
              text: 'signin_with',
              width: 220,
              logo_alignment: 'left',
            }
          );
        }
      } catch (error) {
        console.error('❌ Erreur initialisation Google:', error);
      }
    };

    // Vérifier si Google est déjà chargé
    if (window.google?.accounts?.id) {
      initializeGoogle();
    } else {
      // Charger le script
      const scriptId = 'google-identity-script';
      
      if (!document.getElementById(scriptId)) {
        const script = document.createElement('script');
        script.id = scriptId;
        script.src = 'https://accounts.google.com/gsi/client';
        script.async = true;
        script.defer = true;
        
        script.onload = () => {
          console.log('✅ Script Google chargé');
          setTimeout(initializeGoogle, 100); // Petit délai
        };
        
        script.onerror = () => {
          console.error('❌ Erreur chargement script Google');
        };
        
        document.head.appendChild(script);
      }
    }
  }, [onClick]);

  const handleCustomButtonClick = () => {
    if (window.google?.accounts?.id && googleLoaded) {
      try {
        console.log('🎯 Déclenchement Google Sign-In');
        
        // Méthode 1: Utiliser prompt (popup)
        window.google.accounts.id.prompt((notification) => {
          console.log('📢 Notification Google:', notification);
          
          if (notification.isNotDisplayed()) {
            // Si le prompt échoue, utiliser renderButton
            console.log('⚠️ Prompt non affiché, utilisation du bouton');
            if (googleButtonRef.current) {
              const button = googleButtonRef.current.querySelector('div[role="button"]');
              if (button) {
                button.click();
              }
            }
          }
        });
      } catch (error) {
        console.error('❌ Erreur déclenchement Google:', error);
      }
    } else {
      console.error('❌ Google non chargé ou initialisé');
      console.log('google:', window.google);
      console.log('googleLoaded:', googleLoaded);
    }
  };

  return (
    <div className="relative">
      {/* Bouton personnalisé */}
      <button
        type="button"
        onClick={handleCustomButtonClick}
        disabled={disabled || isLoading || !googleLoaded}
        className="flex items-center justify-center w-full py-2.5 px-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed active:scale-95"
      >
        {isLoading ? (
          <>
            <FaSpinner className="animate-spin mr-2" />
            <span className="text-sm font-medium text-gray-700">Connexion...</span>
          </>
        ) : (
          <>
            <FaGoogle className="text-red-500 mr-2" size={18} />
            <span className="text-sm font-medium text-gray-700">Google</span>
          </>
        )}
      </button>

      {/* Bouton Google officiel (caché) */}
      <div 
        ref={googleButtonRef}
        className="absolute top-0 left-0 w-full h-full opacity-0 pointer-events-none"
        aria-hidden="true"
      />
      
      {/* Debug info */}
      {process.env.NODE_ENV === 'development' && (
        <div className="mt-1 text-xs text-gray-500">
         
        </div>
      )}
    </div>
  );
};

export default CustomGoogleButton;