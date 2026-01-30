// Configuration pour les environnements de développement et production
const getApiBaseUrl = () => {
  // En développement
  if (typeof window !== 'undefined' && window.location.hostname === 'localhost') {
    return 'http://localhost:8000';
  }
  // En production - remplacez par votre URL de production
  return 'https://votre-api-production.com';
};

const API_BASE_URL = getApiBaseUrl();
const API_VERSION = 'api';

const BASE_URL = `${API_BASE_URL}/${API_VERSION}`;

export const API_URLS = {
  // Authentication
  AUTH: {
    LOGIN: `${BASE_URL}/users/login/`,
    REGISTER: `${BASE_URL}/users/register/`,
    FACEBOOK_LOGIN: `${BASE_URL}/users/facebook/login/`,
    REFRESH_TOKEN: `${BASE_URL}/users/refresh-token/`,
    PROFILE: `${BASE_URL}/users/profile/`,
    GOOGLE_LOGIN: `${BASE_URL}/users/google/login/`,
    GITHUB_LOGIN: `${BASE_URL}/users/github-login/`,
    CHANGE_PASSWORD: `${BASE_URL}/users/change-password/`,
    DELETE_ACCOUNT: `${BASE_URL}/users/delete-account/`,
    DEACTIVATE_ACCOUNT: `${BASE_URL}/users/deactivate-account/`,
    REACTIVATE_ACCOUNT: `${BASE_URL}/users/reactivate-account/`,
  },
  
  // Categories
  CATEGORIES: {
    BASE: `${BASE_URL}/categories/`,
    CHILDREN: (categoryName) => `${BASE_URL}/categories/categories/${categoryName}/`,
  },
  
  // Cart
  CART: {
    BASE: `${BASE_URL}/paniers/panier/`,
    ITEM: (itemId) => `${BASE_URL}/paniers/panier/${itemId}/`,
  },
  
  // Orders
  ORDERS: {
    BASE: `${BASE_URL}/commandes/`,
    MY_ORDERS: `${BASE_URL}/commandes/mes/`,
  },
  
  // Payments
  PAYMENTS: {
    BASE: `${BASE_URL}/payments/`,
    SUMMARY: `${BASE_URL}/payments/summary/`,
  },
  
  // Favorites
  FAVORITES: {
    BASE: `${BASE_URL}/favorites/listings/`,
    REMOVE: (listingId) => `${BASE_URL}/favorites/listings/remove/${listingId}/`,
  },
  
  // Discussions
  DISCUSSIONS: {
    BASE: `${BASE_URL}/discussion/discussions/`,
    DETAIL: (discussionId) => `${BASE_URL}/discussion/discussions/${discussionId}/`,
    MESSAGES: `${BASE_URL}/discussion/messages/`,
  },
  
  // Static files
  STATIC: {
    AVATAR: (avatarPath) => {
      if (!avatarPath) return 'https://i.pravatar.cc/300';
      return avatarPath.startsWith('http') ? avatarPath : `${API_BASE_URL}${avatarPath}`;
    },
    LISTING_IMAGE: (imagePath) => {
      if (!imagePath) return 'https://via.placeholder.com/300';
      return imagePath.startsWith('http') ? imagePath : `${API_BASE_URL}${imagePath}`;
    },
  }
};

export default API_URLS;