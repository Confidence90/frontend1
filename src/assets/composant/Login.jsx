// Login.jsx - Version améliorée
import React, { useState, useRef,useEffect, useCallback } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FaFacebook, FaSpinner, FaArrowRight } from 'react-icons/fa';
import CustomGoogleButton from '../../components/CustomGoogleButton'; // Importez le composant
import DebugApiConfig from '../../components/DebugApiConfig';
import { facebookService } from '../../services/facebookService';
// Import des services centralisés
import { authService } from '../../services/apiService';
import { useAuth } from '../../context/AuthContext';
import { GOOGLE_CLIENT_ID } from '@/config/keys';

const Login = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [lastRequestTime, setLastRequestTime] = useState(0);
  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  //const [rememberMe, setRememberMe] = useState(false);
  const { googleLogin, login } = useAuth();
  const [googleLoading, setGoogleLoading] = useState(false);
  const [facebookLoading, setFacebookLoading] = useState(false); 
  const [rememberMe, setRememberMe] = useState(() => {
    // 🔥 RESTAURER depuis localStorage si existant
    const saved = localStorage.getItem('rememberMe');
    return saved === 'true';
  });
    useEffect(() => {
    localStorage.setItem('rememberMe', rememberMe.toString());
  }, [rememberMe]);
  // Référence pour rememberMe
  const rememberMeRef = useRef(rememberMe);
  
  React.useEffect(() => {
    rememberMeRef.current = rememberMe;
  }, [rememberMe]);

  const handleOnChange = (e) => {
    const { name, value } = e.target;
    setLoginData((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => ({ ...prev, [name]: undefined }));
    setError('');
  };

  
  // Handler pour Google avec gestion d'état améliorée
  // Handler pour Google avec gestion d'état améliorée
// Login.jsx - handleGoogleLogin modifié
const handleGoogleLogin = useCallback(async (response) => {
  if (!response || !response.credential) {
    toast.error('Réponse Google invalide');
    return;
  }

  try {
    setGoogleLoading(true);
    console.log('🔑 RememberMe value:', rememberMeRef.current);
    console.log('🔑 RememberMe checkbox state:', rememberMe);
    console.log('🎯 Début connexion Google...');
    const forceRemember = true; // Changez ceci pour tester
    // 1. Login
    await googleLogin(response.credential, forceRemember,rememberMeRef.current);
    
    console.log('✅ Google login réussi');
    
    // 2. 🔥 FORCER la synchronisation
    setTimeout(() => {
      if (window.syncAuthState) {
        window.syncAuthState();
      }
    }, 50);
    
    // 3. Toast
    toast.success('Connexion avec Google réussie !');
    
    // 4. 🔥 ATTENDRE que l'état soit bien synchronisé
    await new Promise(resolve => setTimeout(resolve, 300));
    
    // 5. Vérifier l'état avant de naviguer
    const token = localStorage.getItem('access_token') || sessionStorage.getItem('access_token');
    const userStr = localStorage.getItem('user') || sessionStorage.getItem('user');
    
    console.log('🔍 Vérification avant navigation:', {
      token: !!token,
      userStr: !!userStr
    });
    
    if (token && userStr) {
      console.log('📍 Navigation vers /');
      navigate('/', { replace: true });
    } else {
      console.error('❌ Pas de token/user après login!');
      toast.error('Erreur de connexion, veuillez réessayer');
    }
    
  } catch (error) {
    console.error('❌ Erreur Google login:', error);
    toast.error(error.response?.data?.error || 'Échec de la connexion avec Google');
  } finally {
    setGoogleLoading(false);
  }
}, [googleLogin, navigate]);
  useEffect(() => {
    if (import.meta.env.VITE_FACEBOOK_APP_ID) {
      facebookService.init().then(() => {
        console.log('✅ Facebook SDK initialisé');
      }).catch(error => {
        console.error('❌ Erreur initialisation Facebook:', error);
      });
    }
  }, []);

  const handleFacebookLogin = async () => {
    try {
      setFacebookLoading(true);
      
      // 1. Login avec Facebook SDK
      const accessToken = await facebookService.login();
      
      // 2. Envoyer le token à votre backend
      const response = await authService.loginWithFacebook({
        access_token: accessToken
      });

      // 3. Traiter la réponse (similaire à Google)
      const user = {
        id: response.data.id,
        email: response.data.email,
        full_name: response.data.full_name,
      };

      const storage = rememberMe ? localStorage : sessionStorage;
      storage.setItem('access_token', response.data.access);
      storage.setItem('refresh_token', response.data.refresh);
      storage.setItem('user', JSON.stringify(user));

      toast.success('Connexion avec Facebook réussie !');
      navigate('/');
      
    } catch (error) {
      console.error('❌ Erreur Facebook login:', error);
      toast.error(error.message || 'Échec de la connexion avec Facebook');
    } finally {
      setFacebookLoading(false);
    }
  };

  // 🔥 Gestion du callback Facebook
  const handleFacebookCallback = useCallback(async () => {
    const code = searchParams.get('code');
    const state = searchParams.get('state');
    const savedState = localStorage.getItem('facebook_auth_state');
    
    if (!code) return;
    
    // Vérifier l'état pour éviter CSRF
    if (state !== savedState) {
      toast.error('Requête de sécurité invalide');
      localStorage.removeItem('facebook_auth_state');
      return;
    }

    try {
      setFacebookLoading(true);
      console.log('🔄 Traitement du code Facebook...');
      
      // Envoyer le code au serveur
      const res = await authService.loginWithFacebook({ code });
      
      if (res.status === 200) {
        const storage = rememberMeRef.current ? localStorage : sessionStorage;
        
        storage.setItem('access_token', res.data.access || res.data.token);
        storage.setItem('refresh_token', res.data.refresh || '');
        storage.setItem(
          'user',
          JSON.stringify({
            id: res.data.id,
            email: res.data.email,
            full_name: res.data.full_name,
          })
        );
        
        localStorage.removeItem('facebook_auth_state');
        toast.success('Connexion avec Facebook réussie !');
        
        // Déclencher l'événement d'authentification
        window.dispatchEvent(new Event('authChange'));
        
        // Naviguer vers la page d'accueil
        navigate('/', { replace: true });
      }
    } catch (error) {
      console.error('❌ Erreur Facebook:', error);
      toast.error(error.response?.data?.error || 'Échec de la connexion avec Facebook');
    } finally {
      setFacebookLoading(false);
    }
  }, [searchParams, navigate]);

  // Écouter le retour Facebook
  useEffect(() => {
    handleFacebookCallback();
  }, [handleFacebookCallback]);

  

  const handleSubmit = async (e) => {
    e.preventDefault();
    

    const now = Date.now();
    if (now - lastRequestTime < 2000) {
      setError('Veuillez patienter avant de réessayer');
      return;
    }
    setLastRequestTime(now);

    const { email, password } = loginData;

    // Validation
    if (!email || !password) {
      setError('Veuillez remplir tous les champs obligatoires');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setFieldErrors((prev) => ({ ...prev, email: 'Email invalide' }));
      return;
    }

    if (password.length < 8) {
      setFieldErrors({ password: 'Le mot de passe doit contenir au moins 8 caractères' });
      return;
    }

    setIsSubmitting(true);
    setError('');
    setFieldErrors({});

    try {
      const res = await authService.login(loginData);

      const user = {
        id: res.data.id,
        email: res.data.email,
        full_name: res.data.full_name,
      };

      const storage = rememberMe ? localStorage : sessionStorage;

      storage.setItem('access_token', res.data.access);
      storage.setItem('refresh_token', res.data.refresh);
      storage.setItem('user', JSON.stringify(user));

      toast.success('Connexion réussie');
      window.dispatchEvent(new Event('authChange'));
      navigate('/');
    } catch (error) {
      console.error('Erreur connexion:', error);
      
      if (error.response) {
        const { status, data } = error.response;
        if (status === 400) {
          if (data.errors) {
            setFieldErrors(data.errors);
          } else if (typeof data === 'string' && data.includes('Email ou mot de passe incorrect')) {
            setError('Email ou mot de passe incorrect');
          } else if (data.password) {
            setFieldErrors((prev) => ({ ...prev, password: data.password }));
          } else if (data.message) {
            setError(data.message);
          } else {
            setError('Identifiants incorrects');
          }
        } else if (status === 401) {
          setError('Email ou mot de passe incorrect');
        } else if (status === 403) {
          setError('Compte non activé. Vérifiez vos emails.');
        } else if (status === 429) {
          setError('Trop de tentatives. Veuillez patienter.');
        } else {
          setError('Une erreur est survenue lors de la connexion.');
        }
      } else if (error.request) {
        setError('Le serveur ne répond pas. Veuillez réessayer plus tard.');
      } else {
        setError('Une erreur inattendue est survenue');
      }
    } finally {
      setIsSubmitting(false);
    }
  };
    useEffect(() => {
    console.log('🔍 Vérification des services API:');
    console.log('authService:', authService);
    console.log('authService.login:', typeof authService.login);
    console.log('authService.loginWithGoogle:', typeof authService.loginWithGoogle);
    console.log('authService.loginWithFacebook:', typeof authService.loginWithFacebook); 
   
    
    // Tester la construction d'URL
    const testUrl = authService.loginWithGoogle ? 'Service disponible' : 'Service UNDEFINED!';
    console.log('Google login service:', testUrl);
  }, []);

  return (
    <div className="bg-gray-50 min-h-screen flex items-center justify-center p-4">
      
      <div className="max-w-4xl w-full bg-white rounded-2xl shadow-xl overflow-hidden flex flex-col md:flex-row">
        <div className="bg-gradient-to-br from-indigo-600 to-purple-700 text-white p-8 md:w-1/2 flex flex-col justify-center items-center text-center">
          <h1 className="text-3xl font-bold mb-2">Content de vous revoir</h1>
          <p className="opacity-90 max-w-md">
            Connectez-vous pour continuer votre shopping et profiter de nos offres !
          </p>
          <img
            src="https://cdn.dribbble.com/users/1787505/screenshots/11300794/media/3b5b1e9d0b3d3e68c7a7d9b9f5a5a5e9.png"
            alt="Shopping illustration"
            className="mt-8 w-full max-w-xs"
          />
        </div>

        <div className="p-8 md:w-1/2">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Connexion</h2>
          
          {error && (
            <div className="mb-4 p-3 bg-red-100 border border-red-200 text-red-700 rounded-lg">
              {error}
            </div>
          )}
          
          {/* Debug info optionnel */}
          {process.env.NODE_ENV === 'development' && (
            <div className="mb-4 p-2 bg-blue-50 border border-blue-100 text-blue-700 text-xs rounded text-center">
              Google Client ID: {GOOGLE_CLIENT_ID ? '✓ Configuré' : '✗ Manquant'}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                type="email"
                name="email"
                value={loginData.email}
                onChange={handleOnChange}
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-purple-200 transition ${
                  fieldErrors.email 
                    ? 'border-red-500 focus:border-red-500' 
                    : 'border-gray-300 focus:border-purple-500'
                }`}
                placeholder="exemple@domaine.com"
              />
              {fieldErrors.email && (
                <p className="mt-1 text-red-600 text-sm">{fieldErrors.email}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Mot de passe</label>
              <input
                type="password"
                name="password"
                value={loginData.password}
                onChange={handleOnChange}
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-purple-200 transition ${
                  fieldErrors.password 
                    ? 'border-red-500 focus:border-red-500' 
                    : 'border-gray-300 focus:border-purple-500'
                }`}
                placeholder="••••••••"
              />
              {fieldErrors.password && (
                <p className="mt-1 text-red-600 text-sm">{fieldErrors.password}</p>
              )}
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={() => setRememberMe(!rememberMe)}
                  className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
                />
                <span className="text-sm text-gray-600">Se souvenir de moi</span>
              </label>
              <Link 
                to="/forget-password" 
                className="text-sm text-indigo-600 hover:text-indigo-800 hover:underline transition"
              >
                Mot de passe oublié ?
              </Link>
            </div>

            <button
              type="submit"
              disabled={isSubmitting || isLoading}
              className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-3 px-4 rounded-lg font-medium hover:opacity-90 transition duration-200 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <FaSpinner className="animate-spin mr-2" />
                  Connexion...
                </>
              ) : (
                <>
                  <span>Se connecter</span>
                  <FaArrowRight className="ml-2" />
                </>
              )}
            </button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-white text-gray-500">Ou continuer avec</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
             {/* Utilisation du bouton Google personnalisé */}
            <CustomGoogleButton
              onClick={handleGoogleLogin}
              disabled={isLoading}
              isLoading={googleLoading}
            />
            <button
              onClick={handleFacebookLogin}
              type="button"
              disabled={facebookLoading || isLoading}
              className="social-btn flex items-center justify-center py-2 px-4 bg-blue-600 text-white border border-gray-300 rounded-lg hover:bg-gray-50 transition transform hover:-translate-y-0.5 active:translate-y-0 h-[42px]"
            >
              {facebookLoading ? (
                <FaSpinner className="animate-spin mr-2" size={18} />
              ) : (
                <FaFacebook className="mr-2" size={18} />
              )}
              <span className="text-sm font-medium">Facebook</span>
            </button>
            
           
          </div>

          <p className="text-sm text-center mt-6 text-gray-600">
            Pas encore de compte ?{' '}
            <Link 
              to="/register" 
              className="text-indigo-600 hover:text-indigo-800 hover:underline font-medium transition"
            >
              Créer un compte
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;