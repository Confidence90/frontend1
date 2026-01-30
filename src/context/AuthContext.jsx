// AuthContext.jsx - VERSION CORRIGÉE POUR LA PERSISTANCE
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authService } from '../services/apiService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [state, setState] = useState(() => {
    // 🔥 CORRECTION: Initialiser DIRECTEMENT depuis le storage
    try {
      const token = localStorage.getItem('access_token') || sessionStorage.getItem('access_token');
      const userStr = localStorage.getItem('user') || sessionStorage.getItem('user');
      
      if (token && userStr) {
        const user = JSON.parse(userStr);
        console.log('🚀 AuthProvider - Initialisation depuis storage:', user.email);
        return {
          user,
          isAuthenticated: true,
          loading: false
        };
      }
    } catch (error) {
      console.error('❌ Erreur initialisation auth:', error);
    }
    
    return {
      user: null,
      isAuthenticated: false,
      loading: true
    };
  });

  // 🔥 CORRECTION: Fonction robuste pour lire l'état actuel
  const getCurrentAuthState = useCallback(() => {
    try {
      const token = localStorage.getItem('access_token') || sessionStorage.getItem('access_token');
      const userStr = localStorage.getItem('user') || sessionStorage.getItem('user');
      
     
      
      if (token && userStr) {
        const user = JSON.parse(userStr);
        return { user, isAuthenticated: true, loading: false };
      }
      
      return { user: null, isAuthenticated: false, loading: false };
    } catch (error) {
      console.error('❌ Erreur getCurrentAuthState:', error);
      return { user: null, isAuthenticated: false, loading: false };
    }
  }, []);

  // 🔥 CORRECTION: Synchroniser avec le storage au montage
  useEffect(() => {
    console.log('🔧 AuthProvider - Effet de montage');
    
    // Vérifier immédiatement
    const authState = getCurrentAuthState();
    console.log('📊 État initial vérifié:', authState);
    setState(authState);
    
    // Écouter les changements de storage (autres onglets)
    const handleStorageChange = (e) => {
      console.log('📦 Storage changé:', e.key);
      if (e.key === 'access_token' || e.key === 'user' || e.key === 'refresh_token') {
        const newState = getCurrentAuthState();
        console.log('🔄 Mise à jour depuis storage change:', newState);
        setState(newState);
      }
    };
    
    // Écouter nos propres événements
    const handleAuthChange = () => {
      console.log('🎯 Événement authStateChange reçu');
      const newState = getCurrentAuthState();
      console.log('🔄 Mise à jour depuis event:', newState);
      setState(newState);
    };
    
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('authStateChange', handleAuthChange);
    
    // Vérifier périodiquement (safety net)
    const interval = setInterval(() => {
      const currentState = getCurrentAuthState();
      if (currentState.isAuthenticated !== state.isAuthenticated) {
        console.log('🔄 Safety check - État changé:', currentState);
        setState(currentState);
      }
    }, 1000);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('authStateChange', handleAuthChange);
      clearInterval(interval);
    };
  }, [getCurrentAuthState]);

  // 🔥 CORRECTION: loginFromResponse optimisée
  const loginFromResponse = useCallback((resData, remember = false) => {
    console.log('🔐 loginFromResponse avec remember:', remember);
    
    const userObj = {
      id: resData.id || resData.user_id,
      email: resData.email,
      full_name: resData.full_name || `${resData.first_name || ''} ${resData.last_name || ''}`.trim()
    };
    
    const storage = remember ? localStorage : sessionStorage;
    
    // Nettoyer TOUT d'abord
    console.log('🧹 Nettoyage des anciens storage...');
    ['access_token', 'refresh_token', 'user'].forEach(key => {
      localStorage.removeItem(key);
      sessionStorage.removeItem(key);
    });
    
    // Stocker
    storage.setItem('access_token', resData.access);
    storage.setItem('refresh_token', resData.refresh);
    storage.setItem('user', JSON.stringify(userObj));
    
    console.log('💾 Stocké dans:', remember ? 'localStorage' : 'sessionStorage');
    console.log('👤 User stocké:', userObj);
    
    // Mettre à jour l'état IMMÉDIATEMENT
    setState({
      user: userObj,
      isAuthenticated: true,
      loading: false
    });
    
    // 🔥 IMPORTANT: Déclencher l'événement après un délai
    setTimeout(() => {
      window.dispatchEvent(new CustomEvent('authStateChange'));
    }, 100);
    
    return userObj;
  }, []);

  const googleLogin = async (idToken, remember = false) => {
    console.log('🔑 googleLogin appelé avec remember:', remember);
    try {
      const response = await authService.loginWithGoogle({ id_token: idToken });
      return loginFromResponse(response.data, remember);
    } catch (error) {
      console.error('❌ Erreur googleLogin:', error);
      throw error;
    }
  };

  const logout = useCallback(() => {
    console.log('🚪 Logout appelé');
    
    // Nettoyer tout
    ['access_token', 'refresh_token', 'user'].forEach(key => {
      localStorage.removeItem(key);
      sessionStorage.removeItem(key);
    });
    
    setState({
      user: null,
      isAuthenticated: false,
      loading: false
    });
    
    // Déclencher événement
    window.dispatchEvent(new CustomEvent('authStateChange'));
  }, []);

  // 🔥 NOUVEAU: Fonction pour forcer la synchronisation
  const syncAuthState = useCallback(() => {
    console.log('🔄 syncAuthState appelée manuellement');
    const authState = getCurrentAuthState();
    console.log('📊 État synchronisé:', authState);
    setState(authState);
    return authState;
  }, [getCurrentAuthState]);

  return (
    <AuthContext.Provider value={{
      user: state.user,
      isAuthenticated: state.isAuthenticated,
      loading: state.loading,
      googleLogin,
      logout,
      syncAuthState, // 🔥 AJOUTÉ
      loginFromResponse
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};