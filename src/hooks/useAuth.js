// Cette fichier n'est plus nécessaire si vous utilisez le contexte
// Vous pouvez le supprimer ou simplement réexporter le hook du contexte

import { useAuth } from '../context/AuthContext';
export { useAuth };
export default useAuth;
// hooks/useAuth.js
/*import { useState, useEffect, useCallback } from 'react';
import { authService } from '../services/apiService';

export const useAuth = () => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  const checkAuth = useCallback(() => {
    const token = localStorage.getItem('access_token') || 
                  sessionStorage.getItem('access_token');
    const userData = localStorage.getItem('user') || 
                     sessionStorage.getItem('user');
    
    if (token && userData) {
      try {
        setUser(JSON.parse(userData));
        setIsAuthenticated(true);
      } catch (error) {
        console.error('Erreur parsing user data:', error);
        logout();
      }
    } else {
      setIsAuthenticated(false);
      setUser(null);
    }
    
    setLoading(false);
  }, []);

  useEffect(() => {
    checkAuth();
    
    // Écouter les changements d'authentification
    const handleAuthChange = () => {
      checkAuth();
    };
    
    window.addEventListener('authStateChange', handleAuthChange);
    window.addEventListener('storage', handleAuthChange);
    
    return () => {
      window.removeEventListener('authStateChange', handleAuthChange);
      window.removeEventListener('storage', handleAuthChange);
    };
  }, [checkAuth]);

  const login = async (credentials) => {
    try {
      const response = await authService.login(credentials);
      const { access, refresh, ...userData } = response.data;
      
      // Stocker selon rememberMe
      const storage = credentials.rememberMe ? localStorage : sessionStorage;
      storage.setItem('access_token', access);
      storage.setItem('refresh_token', refresh);
      storage.setItem('user', JSON.stringify(userData));
      
      // Mettre à jour l'état
      setUser(userData);
      setIsAuthenticated(true);
      
      // Déclencher l'événement
      window.dispatchEvent(new CustomEvent('authStateChange', {
        detail: { isAuthenticated: true, user: userData }
      }));
      
      return { success: true };
    } catch (error) {
      return { success: false, error: error.response?.data };
    }
  };

  const logout = () => {
    // Supprimer de tous les stockages
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
    sessionStorage.removeItem('access_token');
    sessionStorage.removeItem('refresh_token');
    sessionStorage.removeItem('user');
    
    // Mettre à jour l'état
    setUser(null);
    setIsAuthenticated(false);
    
    // Déclencher l'événement
    window.dispatchEvent(new CustomEvent('authStateChange', {
      detail: { isAuthenticated: false, user: null }
    }));
  };

  return {
    user,
    isAuthenticated,
    loading,
    login,
    logout,
    checkAuth
  };
};*/