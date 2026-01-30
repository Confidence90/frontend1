// components/AuthChecker.jsx
import React, { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

const AuthChecker = () => {
  const { isAuthenticated, user, syncAuthState } = useAuth();
  
  useEffect(() => {
    console.log('🔍 AuthChecker monté');
    
    // Vérifier immédiatement
    syncAuthState();
    
    // Vérifier sur focus de la fenêtre
    const handleFocus = () => {
      console.log('🎯 Fenêtre focus, vérification auth...');
      syncAuthState();
    };
    
    window.addEventListener('focus', handleFocus);
    
    return () => {
      window.removeEventListener('focus', handleFocus);
    };
  }, [syncAuthState]);
  
  useEffect(() => {
    console.log('📊 AuthChecker - État actuel:', {
      isAuthenticated,
      user: user?.email,
      timestamp: new Date().toISOString()
    });
  }, [isAuthenticated, user]);
  
  // Vérifier les incohérences
  useEffect(() => {
    const checkInconsistency = () => {
      const token = localStorage.getItem('access_token') || sessionStorage.getItem('access_token');
      const userStr = localStorage.getItem('user') || sessionStorage.getItem('user');
      
      if (isAuthenticated && (!token || !userStr)) {
        console.error('🚨 INCOHÉRENCE: React dit authentifié mais storage vide!');
        console.log('React:', { isAuthenticated, user });
        console.log('Storage:', { token: !!token, userStr: !!userStr });
      }
      
      if (!isAuthenticated && (token || userStr)) {
        console.error('🚨 INCOHÉRENCE: Storage dit authentifié mais React dit non!');
        console.log('React:', { isAuthenticated });
        console.log('Storage:', { token: token?.substring(0, 20), userStr });
      }
    };
    
    checkInconsistency();
  }, [isAuthenticated, user]);
  
  return null; // Ce composant ne rend rien
};

export default AuthChecker;