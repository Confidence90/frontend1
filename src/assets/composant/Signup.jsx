import React, { useState, useEffect , useCallback} from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { GoogleLogin } from '@react-oauth/google';
import { FaEye, FaEyeSlash, FaCheck, FaShoppingBag, FaArrowRight, FaSpinner, FaStore, FaFacebookF, FaGoogle } from 'react-icons/fa';
import CustomGoogleButton from '../../components/CustomGoogleButton'; 
// Import des services centralisés
import { authService } from '../../services/apiService';
import { GOOGLE_CLIENT_ID } from '@/config/keys';


const Signup = () => {
  const navigate = useNavigate();
  const clientId = GOOGLE_CLIENT_ID;
  const facebookAppId = import.meta.env.VITE_FACEBOOK_APP_ID;
  
  // Ajoutez ces états avec les autres useStates :
const [googleLoading, setGoogleLoading] = useState(false);
const [facebookLoading, setFacebookLoading] = useState(false);
  const [touched, setTouched] = useState({});
  const [fieldErrors, setFieldErrors] = useState({});
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    password: '',
    password2: '',
    country_code: '+223',
    phone: '',
    location: '',
    is_seller: false,
  });
  
// Remplacez handleGoogleSuccess par handleGoogleLogin :

const handleGoogleLogin = useCallback(async (response) => {
  if (!response || !response.credential) {
    toast.error('Réponse Google invalide');
    return;
  }

  try {
    setGoogleLoading(true);
    console.log('🎯 Début connexion Google depuis Signup...');
    
    // 1. Envoyer au backend
    const res = await authService.loginWithGoogle({
      id_token: response.credential
    });
    
    if (res.data.access && res.data.refresh) {
      // Stocker les tokens
      localStorage.setItem('access_token', res.data.access);
      localStorage.setItem('refresh_token', res.data.refresh);
      
      if (res.data.email) {
        localStorage.setItem('email', res.data.email);
      }

      // 🔥 REDIRECTION INTELLIGENTE SELON LE RÔLE
      if (res.data.role === 'seller' || res.data.is_seller) {
        navigate('/vendor/dashboard');
        toast.success(`Connexion Google réussie! Bienvenue dans votre espace vendeur`);
      } else {
        navigate('/');
        toast.success(`Connexion Google réussie!`);
      }
    } else {
      throw new Error('Réponse invalide du serveur');
    }
  } catch (err) {
    console.error('❌ Erreur Google Sign-In:', err);
    const errorMessage =
      err.response?.data?.error ||
      err.response?.data?.detail ||
      'Échec de la connexion Google';
    toast.error(errorMessage);
    
    // Si c'est une nouvelle inscription, rediriger vers l'inscription normale
    if (err.response?.status === 404) {
      toast.info('Compte non trouvé. Veuillez vous inscrire d\'abord.');
      // Vous pourriez pré-remplir le formulaire avec les infos Google
    }
  } finally {
    setGoogleLoading(false);
  }
}, [navigate]);



  const [isSellerRegistration, setIsSellerRegistration] = useState(false);
  const [showPassword, setShowPassword] = useState({
    password: false,
    password2: false,
  });
  const [passwordStrength, setPasswordStrength] = useState({
    width: '0%',
    color: 'bg-gray-200',
    requirements: {
      length: false,
      number: false,
      special: false,
      uppercase: false,
      lowercase: false,
    },
  });
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const CITY_CHOICES = [
    "Bamako", "Sikasso", "Kayes", "Mopti", "Ségou", "Gao", 
    "Tombouctou", "Kidal", "Koutiala", "San", "Kita", "Bougouni",
    "Nioro du Sahel", "Nara", "Banamba", "Kolondiéba", "Yorosso",
    "Bla", "Markala", "Bandiagara", "Diré", "Goundam", "Douentza",
    "Ténenkou", "Macina", "Niono", "Ké-Macina", "Sokolo", "Yélimané",
    "Diéma", "Kéniéba", "Bafoulabé", "Oussoubidiagna", "Kangaba",
    "Kati", "Koulikoro", "Ménaka", "Ansongo", "Bourèm", "Tessalit"
  ].sort();

  const validations = {
    first_name: {
      pattern: /^[a-zA-ZÀ-ÿ\s'-]+$/,
      message: 'Le prénom ne doit contenir que des lettres, espaces, tirets et apostrophes'
    },
    last_name: {
      pattern: /^[a-zA-ZÀ-ÿ\s'-]+$/,
      message: 'Le nom ne doit contenir que des lettres, espaces, tirets et apostrophes'
    },
    email: {
      pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      message: 'Format d\'email invalide'
    },
    phone: {
      pattern: /^\d+$/,
      message: 'Le téléphone ne doit contenir que des chiffres'
    }
  };

  const handleSellerChange = (e) => {
    const isSeller = e.target.checked;
    setFormData(prev => ({ ...prev, is_seller: isSeller }));
    setIsSellerRegistration(isSeller);
    
    if (isSeller) {
      toast.info('Vous allez être redirigé vers la configuration vendeur après inscription');
    }
  };

  const validateField = (name, value) => {
    if (!validations[name]) return null;
    
    if (name === 'phone') {
      if (!/^\d*$/.test(value)) {
        return 'Seuls les chiffres sont autorisés';
      }
      if (value && value.length < 8) {
        return 'Le numéro doit contenir au moins 8 chiffres';
      }
      return null;
    }

    if (name === 'email') {
      if (value && !validations.email.pattern.test(value)) {
        return 'Format d\'email invalide (ex: exemple@domaine.com)';
      }
      return null;
    }

    if (value && !validations[name].pattern.test(value)) {
      return validations[name].message;
    }
    return null;
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    setTouched(prev => ({ ...prev, [name]: true }));
  };

  const { first_name, last_name, email, password, password2, country_code, phone, location } = formData;

  // Charger le SDK Facebook
  useEffect(() => {
    const loadFacebookSDK = () => {
      if (document.getElementById('facebook-jssdk')) return;
      const script = document.createElement('script');
      script.id = 'facebook-jssdk';
      script.src = 'https://connect.facebook.net/en_US/sdk.js';
      script.async = true;
      script.onload = () => {
        window.FB.init({
          appId: facebookAppId,
          cookie: false,
          xfbml: true,
          version: 'v20.0',
        });
      };
      document.body.appendChild(script);
    };
    loadFacebookSDK();
  }, [facebookAppId]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    // 🔥 CONTRAINTE : Seulement des chiffres pour le téléphone
    let fieldValue = value;
    if (name === 'phone') {
      fieldValue = value.replace(/\D/g, '');
    }
    
    // 🔥 CONTRAINTE : Seulement des lettres pour nom/prénom
    if (name === 'first_name' || name === 'last_name') {
      fieldValue = value.replace(/[^a-zA-ZÀ-ÿ\s'-]/g, '');
    }

    setFieldErrors((prev) => ({ ...prev, [name]: undefined }));
    setError('');
    
    const finalValue = type === 'checkbox' ? checked : fieldValue;
    
    if (name !== 'is_seller') {
      setFormData((prev) => ({ ...prev, [name]: finalValue }));
    }

    // Validation en temps réel
    const error = validateField(name, finalValue);
    if (error) {
      setFieldErrors(prev => ({ ...prev, [name]: error }));
    }

    if (name === 'password') {
      checkPasswordStrength(finalValue);
    }
  };

  const checkPasswordStrength = (password) => {
    let strength = 0;
    const requirements = {
      length: password.length >= 8,
      number: /[0-9]/.test(password),
      special: /[!@#$%^&*]/.test(password),
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password),
    };

    Object.values(requirements).forEach(req => {
      if (req) strength += 20;
    });

    let color;
    if (strength <= 20) color = 'bg-red-500';
    else if (strength <= 40) color = 'bg-orange-500';
    else if (strength <= 60) color = 'bg-yellow-500';
    else if (strength <= 80) color = 'bg-blue-500';
    else color = 'bg-green-500';

    setPasswordStrength({ width: `${strength}%`, color, requirements });
  };

  const togglePasswordVisibility = (field) => {
    setShowPassword({ ...showPassword, [field]: !showPassword[field] });
  };

  const validateForm = () => {
    const errors = {};
    
    // Validation des champs requis
    if (!first_name.trim()) errors.first_name = 'Le prénom est obligatoire';
    else if (validateField('first_name', first_name)) errors.first_name = validateField('first_name', first_name);
    
    if (!last_name.trim()) errors.last_name = 'Le nom est obligatoire';
    else if (validateField('last_name', last_name)) errors.last_name = validateField('last_name', last_name);
    
    if (!email.trim()) errors.email = 'L\'email est obligatoire';
    else if (validateField('email', email)) errors.email = validateField('email', email);
    
    if (!phone.trim()) errors.phone = 'Le téléphone est obligatoire';
    else if (validateField('phone', phone)) errors.phone = validateField('phone', phone);
    else if (phone.length < 8) errors.phone = 'Le numéro doit contenir au moins 8 chiffres';
    
    if (!password) errors.password = 'Le mot de passe est obligatoire';
    else if (password.length < 8) errors.password = 'Le mot de passe doit contenir au moins 8 caractères';
    
    if (!password2) errors.password2 = 'Veuillez confirmer le mot de passe';
    else if (password !== password2) errors.password2 = 'Les mots de passe ne correspondent pas';

    if (!location) errors.location = 'Veuillez sélectionner votre ville';

    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!termsAccepted) {
      toast.error('Veuillez accepter les conditions générales');
      return;
    }

    const formErrors = validateForm();
    if (Object.keys(formErrors).length > 0) {
      setFieldErrors(formErrors);
      toast.error('Veuillez corriger les erreurs dans le formulaire');
      return;
    }

    if (password !== password2) {
      toast.error('Les mots de passe ne correspondent pas');
      return;
    }

    if (!email || !first_name || !last_name || !password || !password2 || !phone) {
      toast.error('Tous les champs obligatoires doivent être remplis');
      return;
    }

    if (!/^\d{8,}$/.test(phone)) {
      toast.error('Le numéro doit contenir au moins 8 chiffres');
      return;
    }

    setIsSubmitting(true);
    
    try {
      const payload = {
        first_name: first_name.trim(),
        last_name: last_name.trim(),
        email: email.trim(),
        password,
        password2,
        country_code,
        phone: phone.trim(),
        location: location?.trim() || '',
        is_seller_pending: formData.is_seller,
      };

      const response = await authService.register(payload);
      
      localStorage.setItem('registrationEmail', email);
      
      if (formData.is_seller) {
        // Stocker l'info que c'est un vendeur pour après la vérification OTP
        localStorage.setItem('is_seller_registration', 'true');
        localStorage.setItem('pending_seller_data', JSON.stringify({
          first_name: first_name.trim(),
          last_name: last_name.trim(),
          email: email.trim().toLowerCase(),
          phone: phone.trim(),
          location: location.trim(),
        }));

        navigate(`/otp/verify?email=${encodeURIComponent(email)}&type=seller`);
        toast.success('Code OTP envoyé! Validez votre email pour configurer votre boutique');
      } else {
        navigate(`/otp/verify?email=${encodeURIComponent(email)}`);
        toast.success(response.data.message || 'Compte créé avec succès');
      }
    } catch (error) {
      console.error('Erreur:', error.response?.data);
      const errorMessage =
        error.response?.data?.error ||
        error.response?.data?.message ||
        'Une erreur est survenue lors de la création du compte';
      toast.error(errorMessage);
      if (error.response?.data?.errors) {
        setFieldErrors(error.response.data.errors);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // 🔥 MODIFICATION : Gestion de la connexion sociale avec redirection par rôle
  const handleSocialLoginSuccess = (userData, platform) => {
    localStorage.setItem('access_token', userData.access);
    localStorage.setItem('refresh_token', userData.refresh);
    
    if (userData.email) {
      localStorage.setItem('email', userData.email);
    }

    // 🔥 REDIRECTION INTELLIGENTE SELON LE RÔLE
    if (userData.role === 'seller' || userData.is_seller) {
      navigate('/vendor/dashboard');
      toast.success(`Connexion ${platform} réussie! Bienvenue dans votre espace vendeur`);
    } else {
      navigate('/');
      toast.success(`Connexion ${platform} réussie!`);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      const res = await authService.loginWithGoogle({
        id_token: credentialResponse.credential
      });
      
      if (res.data.access && res.data.refresh) {
        handleSocialLoginSuccess(res.data, 'Google');
      } else {
        throw new Error('Réponse invalide du serveur');
      }
    } catch (err) {
      console.error('Erreur Google Sign-In:', err);
      const errorMessage =
        err.response?.data?.error ||
        err.response?.data?.detail ||
        'Échec de la connexion Google';
      toast.error(errorMessage);
    }
  };

  const isFieldValid = (fieldName, value) => {
    if (!touched[fieldName]) return null;
    return !validateField(fieldName, value) && value.trim() !== '';
  };

// Mettez à jour handleFacebookSuccess :
const handleFacebookSuccess = async () => {
  if (!window.FB) {
    toast.error('SDK Facebook non chargé');
    return;
  }
  
  try {
    setFacebookLoading(true);
    // Lancer la connexion Facebook
    window.FB.login(
      async (response) => {
        if (response.status === 'connected') {
          const accessToken = response.authResponse.accessToken;
          
          try {
            const res = await authService.loginWithFacebook({
              access_token: accessToken
            });
            
            if (res.data.access && res.data.refresh) {
              // Même logique que Google
              localStorage.setItem('access_token', res.data.access);
              localStorage.setItem('refresh_token', res.data.refresh);
              
              if (res.data.email) {
                localStorage.setItem('email', res.data.email);
              }

              // 🔥 REDIRECTION PAR RÔLE
              if (res.data.role === 'seller' || res.data.is_seller) {
                navigate('/vendor/dashboard');
                toast.success(`Connexion Facebook réussie! Bienvenue dans votre espace vendeur`);
              } else {
                navigate('/');
                toast.success(`Connexion Facebook réussie!`);
              }
            } else {
              throw new Error('Réponse invalide du serveur');
            }
          } catch (err) {
            console.error('❌ Erreur Facebook Sign-In:', err);
            const errorMessage =
              err.response?.data?.error ||
              err.response?.data?.detail ||
              'Échec de la connexion Facebook';
            toast.error(errorMessage);
          }
        } else {
          toast.error('Connexion Facebook annulée');
        }
      },
      { scope: 'email,public_profile' }
    );
  } catch (err) {
    console.error('❌ Erreur Facebook Sign-In:', err);
    toast.error('Échec de la connexion Facebook');
  } finally {
    setFacebookLoading(false);
  }
};

  

  // Liste des indicatifs téléphoniques
  const COUNTRY_CHOICES = [
    // Afrique
    { code: '+213', name: 'Algérie (+213)' }, { code: '+229', name: 'Bénin (+229)' }, 
    { code: '+226', name: 'Burkina Faso (+226)' }, { code: '+237', name: 'Cameroun (+237)' },
    { code: '+238', name: 'Cap-Vert (+238)' }, { code: '+236', name: 'Centrafrique (+236)' },
    { code: '+235', name: 'Tchad (+235)' }, { code: '+269', name: 'Comores (+269)' },
    { code: '+242', name: 'Congo-Brazzaville (+242)' }, { code: '+243', name: 'RD Congo (+243)' },
    { code: '+225', name: 'Côte d\'Ivoire (+225)' }, { code: '+240', name: 'Guinée équatoriale (+240)' },
    { code: '+241', name: 'Gabon (+241)' }, { code: '+220', name: 'Gambie (+220)' },
    { code: '+233', name: 'Ghana (+233)' }, { code: '+224', name: 'Guinée (+224)' },
    { code: '+245', name: 'Guinée-Bissau (+245)' }, { code: '+254', name: 'Kenya (+254)' },
    { code: '+266', name: 'Lesotho (+266)' }, { code: '+231', name: 'Libéria (+231)' },
    { code: '+218', name: 'Libye (+218)' }, { code: '+261', name: 'Madagascar (+261)' },
    { code: '+265', name: 'Malawi (+265)' }, { code: '+223', name: 'Mali (+223)' },
    { code: '+222', name: 'Mauritanie (+222)' }, { code: '+230', name: 'Maurice (+230)' },
    { code: '+262', name: 'Mayotte (+262)' }, { code: '+212', name: 'Maroc (+212)' },
    { code: '+258', name: 'Mozambique (+258)' }, { code: '+264', name: 'Namibie (+264)' },
    { code: '+227', name: 'Niger (+227)' }, { code: '+234', name: 'Nigéria (+234)' },
    { code: '+250', name: 'Rwanda (+250)' }, { code: '+239', name: 'Sao Tomé-et-Principe (+239)' },
    { code: '+221', name: 'Sénégal (+221)' }, { code: '+248', name: 'Seychelles (+248)' },
    { code: '+232', name: 'Sierra Leone (+232)' }, { code: '+252', name: 'Somalie (+252)' },
    { code: '+27', name: 'Afrique du Sud (+27)' }, { code: '+211', name: 'Soudan du Sud (+211)' },
    { code: '+249', name: 'Soudan (+249)' }, { code: '+255', name: 'Tanzanie (+255)' },
    { code: '+228', name: 'Togo (+228)' }, { code: '+216', name: 'Tunisie (+216)' },
    { code: '+256', name: 'Ouganda (+256)' }, { code: '+260', name: 'Zambie (+260)' },
    { code: '+263', name: 'Zimbabwe (+263)' },

    // Europe
    { code: '+33', name: 'France (+33)' }, { code: '+32', name: 'Belgique (+32)' },
    { code: '+41', name: 'Suisse (+41)' }, { code: '+44', name: 'Royaume-Uni (+44)' },
    { code: '+49', name: 'Allemagne (+49)' }, { code: '+34', name: 'Espagne (+34)' },
    { code: '+39', name: 'Italie (+39)' }, { code: '+351', name: 'Portugal (+351)' },
  ];

  return (
    <div className="bg-gray-50 min-h-screen flex items-center justify-center p-4">
      <div className="max-w-4xl w-full bg-white rounded-2xl shadow-xl overflow-hidden flex flex-col md:flex-row transform hover:shadow-2xl transition duration-500">
        {/* Illustration Section */}
        <div className="bg-gradient-to-br from-indigo-600 to-purple-700 text-white p-8 md:w-1/2 flex flex-col justify-center items-center text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full opacity-10">
            <div className="absolute top-20 left-20 w-32 h-32 rounded-full bg-white"></div>
            <div className="absolute bottom-10 right-10 w-40 h-40 rounded-full bg-white"></div>
            <div className="absolute top-1/3 right-20 w-24 h-24 rounded-full bg-white"></div>
          </div>
          <div className="relative z-10 mb-8">
            <div className="w-20 h-20 bg-gradient-to-br from-indigo-600 to-purple-700 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg animate-pulse">
              <FaShoppingBag className="text-3xl" />
            </div>
            <h1 className="text-3xl font-bold mb-2">Rejoignez notre communauté</h1>
            <p className="opacity-90 max-w-md">
              Créez votre compte et bénéficiez de 10% de réduction sur votre première commande + un cadeau surprise !
            </p>
          </div>
          <div className="relative z-10 w-full max-w-xs animate-float">
            <img
              src="https://cdn.dribbble.com/users/1787505/screenshots/11300794/media/3b5b1e9d0b3d3e68c7a7d9b9f5a5a5e9.png"
              alt="Shopping illustration"
              className="w-full h-auto"
            />
          </div>
          <div className="relative z-10 mt-8 flex space-x-4">
            <div className="w-3 h-3 bg-white rounded-full opacity-60"></div>
            <div className="w-3 h-3 bg-white rounded-full opacity-30"></div>
            <div className="w-3 h-3 bg-white rounded-full opacity-10"></div>
          </div>
          <p className="relative z-10 mt-6 text-sm opacity-80">
            Déjà membre?{' '}
            <Link to="/login" className="font-semibold underline hover:opacity-90 transition">
              Connectez-vous
            </Link>
          </p>
        </div>

        {/* Form Section */}
        <div className="p-8 md:w-1/2">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800">Créer un compte</h2>
            <div className="flex space-x-2">
              <div className="w-2 h-2 bg-indigo-400 rounded-full"></div>
              <div className="w-2 h-2 bg-indigo-300 rounded-full"></div>
              <div className="w-2 h-2 bg-indigo-200 rounded-full"></div>
            </div>
          </div>

          {/* 🔥 BANNIÈRE SPÉCIALE VENDEUR */}
          {isSellerRegistration && (
            <div className="mb-4 p-3 bg-blue-50 border border-blue-200 text-blue-700 rounded-lg flex items-center">
              <FaStore className="mr-2 text-blue-600" />
              <span className="text-sm font-medium">
                Inscription vendeur - Vous serez redirigé vers la configuration de votre boutique
              </span>
            </div>
          )}

          {(error || Object.keys(fieldErrors).length > 0) && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg">
              {error && <p className="font-medium">{error}</p>}
              {Object.entries(fieldErrors).map(([field, message]) => (
                <p key={field}>{message}</p>
              ))}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex space-x-4">
              <div className="w-1/2 relative">
                <label htmlFor="first_name" className="block text-sm font-medium text-gray-700 mb-1">
                  Prénom
                </label>
                <input
                  type="text"
                  id="first_name"
                  name="first_name"
                  required
                  value={first_name}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-200 transition duration-200"
                  placeholder="Votre prénom"
                />
                <div
                  className={`absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none transition duration-200 ${
                    first_name ? 'opacity-100' : 'opacity-0'
                  }`}
                >
                  <FaCheck className="text-green-500" />
                </div>
              </div>
              <div className="w-1/2 relative">
                <label htmlFor="last_name" className="block text-sm font-medium text-gray-700 mb-1">
                  Nom
                </label>
                <input
                  type="text"
                  id="last_name"
                  name="last_name"
                  required
                  value={last_name}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-200 transition duration-200"
                  placeholder="Votre nom"
                />
                <div
                  className={`absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none transition duration-200 ${
                    last_name ? 'opacity-100' : 'opacity-0'
                  }`}
                >
                  <FaCheck className="text-green-500" />
                </div>
              </div>
            </div>

            <div className="relative">
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <input
                type="email"
                id="email"
                name="email"
                required
                value={email}
                onChange={handleChange}
                className={`w-full px-4 py-3 border ${
                  fieldErrors.email ? 'border-red-500' : 'border-gray-300'
                } rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-200 transition duration-200`}
                placeholder="exemple@domaine.com"
              />
              {fieldErrors.email && <p className="mt-1 text-sm text-red-600">{fieldErrors.email}</p>}
              <div
                className={`absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none transition duration-200 ${
                  email ? 'opacity-100' : 'opacity-0'
                }`}
              >
                <FaCheck className="text-green-500" />
              </div>
            </div>

            <div className="flex space-x-4">
              <div className="w-1/3 relative">
                <label htmlFor="country_code" className="block text-sm font-medium text-gray-700 mb-1">
                  Indicatif
                </label>
                <select
                  id="country_code"
                  name="country_code"
                  value={country_code}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-200 transition duration-200"
                >
                  {COUNTRY_CHOICES.map((country) => (
                    <option key={country.code} value={country.code}>
                      {country.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="w-2/3 relative">
                <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
                  Téléphone
                </label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  required
                  value={phone}
                  onChange={handleChange}
                  className={`w-full px-4 py-3 border ${
                    fieldErrors.phone ? 'border-red-500' : 'border-gray-300'
                  } rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-200 transition duration-200`}
                  placeholder="77777777"
                />
                {fieldErrors.phone && <p className="mt-1 text-sm text-red-600">{fieldErrors.phone}</p>}
                <div
                  className={`absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none transition duration-200 ${
                    phone ? 'opacity-100' : 'opacity-0'
                  }`}
                >
                  <FaCheck className="text-green-500" />
                </div>
              </div>
            </div>

            <div className="relative">
              <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-1">
                Localisation (Ville)
              </label>
              <select
                id="location"
                name="location"
                value={location}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-200 transition duration-200"
              >
                <option value="">Sélectionnez une ville</option>
                {CITY_CHOICES.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
              <div
                className={`absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none transition duration-200 ${
                  location ? 'opacity-100' : 'opacity-0'
                }`}
              >
                <FaCheck className="text-green-500" />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                Mot de passe
              </label>
              <div className="relative">
                <input
                  type={showPassword.password ? 'text' : 'password'}
                  id="password"
                  name="password"
                  required
                  value={password}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-200 transition duration-200"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  className="absolute right-3 top-3 text-gray-500 hover:text-gray-700 transition"
                  onClick={() => togglePasswordVisibility('password')}
                >
                  {showPassword.password ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
              {fieldErrors.password && <p className="mt-1 text-sm text-red-600">{fieldErrors.password}</p>}
              {password && (
                <div className="mt-2">
                  <div className="flex mb-1">
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className={`h-full rounded-full transition-all duration-300 ${passwordStrength.color}`} 
                        style={{ width: passwordStrength.width }}
                      ></div>
                    </div>
                  </div>
                  <div className="text-xs text-gray-500 grid grid-cols-2 gap-1">
                    <span className="inline-flex items-center">
                      {passwordStrength.requirements.length ? (
                        <FaCheck className="text-green-500 mr-1 text-xs" />
                      ) : (
                        <span className="w-2 h-2 rounded-full bg-gray-300 mr-1"></span>
                      )}
                      8+ caractères
                    </span>
                    <span className="inline-flex items-center">
                      {passwordStrength.requirements.number ? (
                        <FaCheck className="text-green-500 mr-1 text-xs" />
                      ) : (
                        <span className="w-2 h-2 rounded-full bg-gray-300 mr-1"></span>
                      )}
                      Chiffre
                    </span>
                    <span className="inline-flex items-center">
                      {passwordStrength.requirements.special ? (
                        <FaCheck className="text-green-500 mr-1 text-xs" />
                      ) : (
                        <span className="w-2 h-2 rounded-full bg-gray-300 mr-1"></span>
                      )}
                      Caractère spécial
                    </span>
                    <span className="inline-flex items-center">
                      {passwordStrength.requirements.uppercase ? (
                        <FaCheck className="text-green-500 mr-1 text-xs" />
                      ) : (
                        <span className="w-2 h-2 rounded-full bg-gray-300 mr-1"></span>
                      )}
                      Majuscule
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Confirmation mot de passe */}
            <div className="relative">
              <label htmlFor="password2" className="block text-sm font-medium text-gray-700 mb-1">
                Confirmer le mot de passe *
              </label>
              <div className="relative">
                <input
                  type={showPassword.password2 ? 'text' : 'password'}
                  id="password2"
                  name="password2"
                  required
                  value={password2}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={`w-full px-4 py-3 border ${
                    fieldErrors.password2 ? 'border-red-500' : 
                    password2 && password === password2 ? 'border-green-500' : 'border-gray-300'
                  } rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-200 transition duration-200`}
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  className="absolute right-10 top-3 text-gray-500 hover:text-gray-700 transition"
                  onClick={() => togglePasswordVisibility('password2')}
                >
                  {showPassword.password2 ? <FaEyeSlash /> : <FaEye />}
                </button>
                <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                  {password2 && password === password2 && !fieldErrors.password2 && (
                    <FaCheck className="text-green-500" />
                  )}
                </div>
              </div>
              {fieldErrors.password2 && (
                <p className="mt-1 text-sm text-red-600">{fieldErrors.password2}</p>
              )}
            </div>

            <div className="space-y-3">
              <div className="flex items-start">
                <div className="flex items-center h-5">
                  <input
                    type="checkbox"
                    id="terms"
                    name="terms"
                    required
                    checked={termsAccepted}
                    onChange={(e) => setTermsAccepted(e.target.checked)}
                    className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                  />
                </div>
                <div className="ml-3 text-sm">
                  <label htmlFor="terms" className="text-gray-700">
                    J'accepte les{' '}
                    <a href="#" className="text-indigo-600 hover:underline font-medium">
                      conditions générales
                    </a>{' '}
                    et la{' '}
                    <a href="#" className="text-indigo-600 hover:underline font-medium">
                      politique de confidentialité
                    </a>
                  </label>
                </div>
              </div>

              <div className="flex items-start">
                <div className="flex items-center h-5">
                  <input
                    type="checkbox"
                    id="is_seller"
                    name="is_seller"
                    checked={formData.is_seller}
                    onChange={handleSellerChange}
                    className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                  />
                </div>
                <div className="ml-3 text-sm">
                  <label htmlFor="is_seller" className="text-gray-700">
                    Je souhaite m'inscrire en tant que vendeur
                  </label>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-gradient-to-r from-indigo-600 to-purple-700 text-white py-3 px-4 rounded-lg font-medium hover:opacity-90 transition duration-200 flex items-center justify-center shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 disabled:opacity-70"
            >
              {isSubmitting ? (
                <>
                  <FaSpinner className="animate-spin mr-2" />
                  <span>Création du compte...</span>
                </>
              ) : (
                <>
                  <span>S'inscrire gratuitement</span>
                  <FaArrowRight className="ml-2" />
                </>
              )}
            </button>

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">Ou s'inscrire avec</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              
             <CustomGoogleButton
    onClick={handleGoogleLogin}
    disabled={isSubmitting || googleLoading}
    isLoading={googleLoading}
  />
  <button
    type="button"
    className="social-btn flex items-center justify-center py-2 px-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition transform hover:-translate-y-0.5 active:translate-y-0 h-[42px]"
    onClick={handleFacebookSuccess}
    disabled={isSubmitting || facebookLoading}
  >
    {facebookLoading ? (
      <FaSpinner className="animate-spin mr-2 text-blue-600" />
    ) : (
      <FaFacebookF className="text-blue-600 mr-2" />
    )}
    <span className="text-sm font-medium text-gray-700">Facebook</span>
  </button>
             
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Signup;