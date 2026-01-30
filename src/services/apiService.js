// services/apiService.js - VERSION CORRIGÉE
import axios from 'axios';
import API_URLS from '../config/apiUrls';

// Détection de l'URL de base pour Axios
const getBaseURL = () => {
  if (typeof window !== 'undefined' && window.location.hostname === 'localhost') {
    return 'http://localhost:8000';
  }
  return 'https://votre-api-production.com';
};

// Configuration Axios globale
const apiClient = axios.create({
  baseURL: getBaseURL(),
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercepteur pour les requêtes
// services/apiService.js - VERSION CORRIGÉE
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token') || 
                  sessionStorage.getItem('access_token');
    
    // Routes qui ne nécessitent PAS de token
    const noAuthRequired = [
      '/api/users/login/',
      '/api/users/register/',
      '/api/users/google/login/',
      '/api/users/facebook/login/',
      '/api/users/github-login/',
      '/api/users/refresh-token/',
      '/api/users/verify-otp/',
      '/api/users/reset-password/',
      '/api/users/request-reset-password/',
      '/api/categories/',
      '/api/listings/listings/',
      '/api/users/regions/',
    ];
    
    // Vérifier si cette route nécessite un token
    const requiresAuth = !noAuthRequired.some(route => 
      config.url?.includes(route)
    );
    
    if (token && requiresAuth) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    return config;
  },
  (error) => Promise.reject(error)
);

// Intercepteur pour les réponses
/*apiClient.interceptors.request.use(
  (config) => {
    // Lire les tokens de manière cohérente
    const token = localStorage.getItem('access_token') || 
                  sessionStorage.getItem('access_token');
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    return config;
  },
  (error) => Promise.reject(error)
);*/

// 🔥 CORRECTION : UNE SEULE DÉFINITION DES SERVICES
export const authService = {
  login: (credentials) => apiClient.post(API_URLS.AUTH.LOGIN, credentials),
  loginWithGoogle: (data) => apiClient.post(API_URLS.AUTH.GOOGLE_LOGIN, data),  // ✅ Utilise API_URLS
  loginWithGithub: (data) => apiClient.post(API_URLS.AUTH.GITHUB_LOGIN, data),
  register: (data) => apiClient.post(API_URLS.AUTH.REGISTER, data),
  loginWithFacebook: (data) => apiClient.post(API_URLS.AUTH.FACEBOOK_LOGIN, data),    
  getProfile: () => apiClient.get(API_URLS.AUTH.PROFILE),
  updateProfile: (data) => apiClient.put(API_URLS.AUTH.PROFILE, data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  refreshToken: (data) => apiClient.post(API_URLS.AUTH.REFRESH_TOKEN, data),
   changePassword: (data) => apiClient.post(`${BASE_URL}/users/change-password/`, data),
  changePassword: (data) => apiClient.post(API_URLS.AUTH.CHANGE_PASSWORD, data),
  deleteAccount: (data) => apiClient.post(API_URLS.AUTH.DELETE_ACCOUNT, data),
  deactivateAccount: (data) => apiClient.post(API_URLS.AUTH.DEACTIVATE_ACCOUNT, data),
  reactivateAccount: (data) => apiClient.post(API_URLS.AUTH.REACTIVATE_ACCOUNT, data),
};
export const invoicesService = {
  generateInvoice: (orderId) => apiClient.get(`/api/commandes/${orderId}/facture/`, {
    responseType: 'blob' // Important pour les fichiers
  }),
  
  downloadInvoice: (orderId) => apiClient.get(`/api/commandes/${orderId}/telecharger-facture/`, {
    responseType: 'blob'
  }),
};

export const cartService = {
  getCart: () => apiClient.get(API_URLS.CART.BASE),
  updateCartItem: (itemId, data) => apiClient.patch(API_URLS.CART.ITEM(itemId), data),
  removeFromCart: (itemId) => apiClient.delete(API_URLS.CART.ITEM(itemId)),
};

export const ordersService = {
  getMyOrders: () => apiClient.get('/api/commandes/mes/'),
  getMyOrdersAsBuyer: () => apiClient.get('/api/commandes/mes/'), // ou votre endpoint spécifique
  getMyOrdersAsSeller: () => apiClient.get('/api/commandes/vendor/'), // pour les vendeurs
  createOrder: (data) => apiClient.post(API_URLS.ORDERS.BASE, data),
  getOrderDetail: (orderId) => apiClient.get(`${API_URLS.ORDERS.BASE}${orderId}/`),

 
};

export const paymentsService = {
  createPaymentIntent: (data) => apiClient.post(API_URLS.PAYMENTS.BASE, data),
  getSummary: () => apiClient.get(API_URLS.PAYMENTS.SUMMARY),
};

export const reviewsService = {
  // Avis sur un produit
  createListingReview: (listingId, data) => apiClient.post(`/api/reviews/listing/${listingId}/`, data),
  
  // Avis sur un vendeur
  createUserReview: (userId, data) => apiClient.post('/api/reviews/user-review/', data),
  
  // Récupérer les avis d'un utilisateur
  getUserReviews: (userId) => apiClient.get(`/api/reviews/user/${userId}/`),
  
  // Vérifier si l'utilisateur peut évaluer
  canReviewUser: (userId) => apiClient.get(`/api/reviews/can-review/${userId}/`),
  
  // Récupérer les avis d'une annonce
  getListingReviews: (listingId) => apiClient.get(`/api/reviews/listing/${listingId}/all/`),
  
  // Mettre à jour un avis existant
  updateReview: (reviewId, data) => apiClient.put(`/api/reviews/${reviewId}/`, data),
  
  // Supprimer un avis
  deleteReview: (reviewId) => apiClient.delete(`/api/reviews/${reviewId}/`),
};

export const favoritesService = {
  getFavorites: () => apiClient.get(API_URLS.FAVORITES.BASE),
  removeFavorite: (listingId) => apiClient.delete(API_URLS.FAVORITES.REMOVE(listingId)),
};

export const discussionsService = {
  getDiscussions: () => apiClient.get(API_URLS.DISCUSSIONS.BASE),
  getDiscussion: (discussionId) => apiClient.get(API_URLS.DISCUSSIONS.DETAIL(discussionId)),
  sendMessage: (data) => apiClient.post(API_URLS.DISCUSSIONS.MESSAGES, data),
};

export const staticService = {
  getAvatarUrl: (avatarPath) => API_URLS.STATIC.AVATAR(avatarPath),
  getListingImageUrl: (imagePath) => API_URLS.STATIC.LISTING_IMAGE(imagePath),
};


export default apiClient;