import { useEffect, useState } from 'react';
import axios from 'axios';
import { API_BASE_URL, mediaUrl } from '@/config/api';

const PLACEHOLDER_IMAGE = 'https://source.unsplash.com/random/600x400/?property';

/** Annonce de l'API -> données affichées par les cartes des pages catégorie. */
const toCard = (item, fallbackType) => ({
  id: item.id,
  title: item.title,
  description: item.description,
  price: parseFloat(item.price) || 0,
  // L'API renvoie le nom de la sous-catégorie (ou null si l'annonce est dans la catégorie parente).
  type: item.subcategory || fallbackType,
  image: mediaUrl(item.images?.[0]?.image) || PLACEHOLDER_IMAGE,
  location: item.location || 'Localisation non précisée',
  isFeatured: item.is_featured || false,
  bedrooms: item.bedrooms || 0,
  bathrooms: item.bathrooms || 0,
  area: item.area ? `${item.area}m²` : '0m²',
  // Chambres / salles de bain / surface n'ont de sens que pour certaines annonces (immobilier).
  hasSpecs: Boolean(item.bedrooms || item.bathrooms || item.area),
});

/**
 * Charge une catégorie (avec ses sous-catégories) et ses annonces.
 * Une erreur sur les annonces n'empêche pas d'afficher la catégorie.
 */
export default function useCategoryListings(apiName, fallbackType) {
  const [category, setCategory] = useState(null);
  const [subcategories, setSubcategories] = useState([]);
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const { data } = await axios.get(
          `${API_BASE_URL}/api/categories/categories/${encodeURIComponent(apiName)}/`
        );
        if (cancelled) return;
        setCategory(data);
        setSubcategories(data?.subcategories || []);

        try {
          const res = await axios.get(`${API_BASE_URL}/api/listings/listings/`, {
            params: { category: apiName },
          });
          const items = res.data?.results ?? res.data ?? [];
          if (!cancelled) setListings(items.map((item) => toCard(item, fallbackType)));
        } catch (listingsError) {
          console.error('Erreur lors du chargement des annonces:', listingsError);
          if (!cancelled) setListings([]);
        }
      } catch (err) {
        console.error('Erreur lors du chargement de la catégorie:', err);
        if (!cancelled) {
          setError(err.message || 'Erreur lors du chargement des données');
          setSubcategories([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [apiName, fallbackType]);

  return { category, subcategories, listings, loading, error };
}
