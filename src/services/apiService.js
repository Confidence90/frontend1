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
});

// Intercepteur pour les requêtes
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Intercepteur pour les réponses
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      try {
        const refresh = localStorage.getItem('refresh_token');
        if (!refresh) {
          throw new Error('No refresh token');
        }
        
        const response = await axios.post(API_URLS.AUTH.REFRESH_TOKEN, { refresh });
        const newToken = response.data.access;
        
        localStorage.setItem('access_token', newToken);
        apiClient.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
        originalRequest.headers['Authorization'] = `Bearer ${newToken}`;
        
        return apiClient(originalRequest);
      } catch (refreshError) {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }
    
    return Promise.reject(error);
  }
);

// Services par entité
export const authService = {
  login: (credentials) => apiClient.post(API_URLS.AUTH.LOGIN, credentials),
  loginWithGoogle: (data) => apiClient.post(API_URLS.AUTH.GOOGLE_LOGIN, data),
  loginWithGithub: (data) => apiClient.post(API_URLS.AUTH.GITHUB_LOGIN, data),
  register: (data) => apiClient.post(API_URLS.AUTH.REGISTER, data),
  loginWithFacebook: (data) => apiClient.post(API_URLS.AUTH.FACEBOOK_LOGIN, data),
  getProfile: () => apiClient.get(API_URLS.AUTH.PROFILE),
  updateProfile: (data) => apiClient.put(API_URLS.AUTH.PROFILE, data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  login: (credentials) => apiClient.post(API_URLS.AUTH.LOGIN, credentials),
  loginWithGoogle: (data) => apiClient.post(`${API_URLS.AUTH.BASE}google/login/`, data),
  loginWithGithub: (data) => apiClient.post(`${API_URLS.AUTH.BASE}github-login/`, data),
  getProfile: () => apiClient.get(API_URLS.AUTH.PROFILE),
  updateProfile: (data) => apiClient.put(API_URLS.AUTH.PROFILE, data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  refreshToken: (data) => apiClient.post(API_URLS.AUTH.REFRESH_TOKEN, data),
};

export const cartService = {
  getCart: () => apiClient.get(API_URLS.CART.BASE),
  updateCartItem: (itemId, data) => apiClient.patch(API_URLS.CART.ITEM(itemId), data),
  removeFromCart: (itemId) => apiClient.delete(API_URLS.CART.ITEM(itemId)),
};

export const ordersService = {
  getMyOrders: () => apiClient.get(API_URLS.ORDERS.MY_ORDERS),
  createOrder: (data) => apiClient.post(API_URLS.ORDERS.BASE, data),
};

export const paymentsService = {
  createPaymentIntent: (data) => apiClient.post(API_URLS.PAYMENTS.BASE, data),
  getSummary: () => apiClient.get(API_URLS.PAYMENTS.SUMMARY),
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