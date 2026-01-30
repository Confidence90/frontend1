// components/DebugApiConfig.jsx
import React, { useEffect } from 'react';
import { authService } from '../services/apiService';

const DebugApiConfig = () => {
  useEffect(() => {
    console.log('🔍 Debug API Configuration');
    console.log('API URL actuelle:', window.location.href);
    
    // Test des endpoints
    const testEndpoints = async () => {
      console.log('Testing API endpoints...');
      
      // Test login endpoint
      try {
        console.log('Login endpoint: /api/users/login/');
        
        // Test avec des données factices
        const testData = { email: 'test@test.com', password: 'test123' };
        
        console.log('Service authService.login existe?', typeof authService.login);
        
        if (authService.login) {
          console.log('authService.login est une fonction');
        } else {
          console.error('❌ authService.login est undefined!');
        }
      } catch (error) {
        console.error('❌ Erreur test login:', error);
      }
    };
    
    testEndpoints();
  }, []);

  return (
    <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg my-4">
      <h3 className="font-bold text-yellow-800 mb-2">🔧 Debug API Config</h3>
      <p className="text-sm text-yellow-700">
        Vérifiez la console pour les détails de configuration API
      </p>
    </div>
  );
};

export default DebugApiConfig;