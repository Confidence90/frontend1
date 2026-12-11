// Adresse du backend Django, définie par VITE_API_URL (fichier .env) ; localhost en développement.
export const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8000').replace(/\/+$/, '');

// Chemin d'un média renvoyé par l'API (ex. /media/avatars/x.jpg) -> URL absolue.
export const mediaUrl = (path) => (!path || path.startsWith('http') ? path : `${API_BASE_URL}${path}`);
