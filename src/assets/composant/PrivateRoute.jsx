// PrivateRoute.jsx - VERSION CORRIGÉE
import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const PrivateRoute = ({ children }) => {
  // 🔥 CORRECTION: Utiliser syncAuthState au lieu de checkAuth
  const { isAuthenticated, loading, syncAuthState } = useAuth();
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    console.log('🛡️ PrivateRoute monté - état:', { isAuthenticated, loading });
    
    // 🔥 CORRECTION: Appeler syncAuthState
    syncAuthState && syncAuthState();
    
    // Retry après un délai si toujours en loading
    if (loading && retryCount < 3) {
      const timer = setTimeout(() => {
        console.log(`🔄 Retry ${retryCount + 1} pour PrivateRoute`);
        syncAuthState && syncAuthState();
        setRetryCount(prev => prev + 1);
      }, 500);
      
      return () => clearTimeout(timer);
    }
  }, [loading, syncAuthState, retryCount]);

  if (loading && retryCount < 3) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Vérification de l'authentification...</p>
        </div>
      </div>
    );
  }

  console.log('🔒 PrivateRoute décision:', { 
    isAuthenticated, 
    loading, 
    redirect: !isAuthenticated 
  });

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default PrivateRoute;