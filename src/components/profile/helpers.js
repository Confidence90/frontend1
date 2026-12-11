// Fonctions et constantes partagées par la page profil et ses sous-composants.
import { staticService } from '@/services/apiService';

/** URL d'une image (avatar ou annonce) servie par l'API. */
export const getImageUrl = (imagePath, type = 'listing') =>
  type === 'avatar'
    ? staticService.getAvatarUrl(imagePath)
    : staticService.getListingImageUrl(imagePath);

const STATUS_COLORS = {
  confirmed: 'bg-green-100 text-green-800',
  completed: 'bg-green-100 text-green-800',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
  canceled: 'bg-red-100 text-red-800',
  failed: 'bg-red-100 text-red-800',
  pending: 'bg-yellow-100 text-yellow-800',
  processing: 'bg-yellow-100 text-yellow-800',
  shipped: 'bg-blue-100 text-blue-800',
  shipping: 'bg-blue-100 text-blue-800',
  refunded: 'bg-indigo-100 text-indigo-800',
};

const STATUS_LABELS = {
  confirmed: 'Confirmée',
  completed: 'Terminée',
  pending: 'En attente',
  processing: 'En traitement',
  shipped: 'Expédiée',
  shipping: 'Expédiée',
  delivered: 'Livrée',
  cancelled: 'Annulée',
  canceled: 'Annulée',
  refunded: 'Remboursée',
  failed: 'Échouée',
};

/** Classes Tailwind du badge de statut d'une commande. */
export const getStatusColor = (status) =>
  STATUS_COLORS[status?.toLowerCase()] || 'bg-gray-100 text-gray-800';

/** Libellé français du statut d'une commande. */
export const getStatusText = (status) =>
  STATUS_LABELS[status?.toLowerCase()] || status || 'En attente';

/** Indicatifs téléphoniques proposés dans le formulaire de profil. */
export const COUNTRY_CHOICES = [
  { code: '+223', name: 'Mali (+223)' },
  { code: '+221', name: 'Sénégal (+221)' },
  { code: '+226', name: 'Burkina Faso (+226)' },
  { code: '+225', name: "Côte d'Ivoire (+225)" },
  { code: '+228', name: 'Togo (+228)' },
  { code: '+229', name: 'Bénin (+229)' },
];
