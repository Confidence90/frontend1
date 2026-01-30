// hooks/useAuthPersist.js
import { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

export const useAuthPersist = () => {
  const { syncAuthState, isAuthenticated, user } = useAuth();
  
  useEffect(() => {
    console.log('🔄 useAuthPersist - Vérification au montage');
    
    // Synchroniser au montage
    const state = syncAuthState();
    console.log('📊 État après sync:', state);
    
    // Vérifier périodiquement
    const interval = setInterval(() => {
      const token = localStorage.getItem('access_token') || sessionStorage.getItem('access_token');
      if (isAuthenticated && !token) {
        console.warn('⚠️ Incohérence détectée: authentifié mais pas de token');
        syncAuthState();
      }
    }, 2000);
    
    return () => clearInterval(interval);
  }, [syncAuthState, isAuthenticated]);
  
  return { isAuthenticated, user };
};