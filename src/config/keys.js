// Clés PUBLIQUES des services tiers (publiables côté navigateur), surchargeables par .env.
// Les clés secrètes ne doivent jamais apparaître dans le frontend.
import { loadStripe } from '@stripe/stripe-js';

export const STRIPE_PUBLISHABLE_KEY = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || 'pk_test_51RGQ0tQPiTasEOUoLzfyMSAFUH9UTCSSnna0ubGD8BvpMdx0iEMWFQvAwaTG9BklzfABbaoJK23bRn5cIhuLd0eo00UJ7az9t9';
export const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '210947493919-eto8beihurhug7b86ol6c1l5b1psrci9.apps.googleusercontent.com';

// Une seule instance Stripe pour toute l'application.
export const stripePromise = loadStripe(STRIPE_PUBLISHABLE_KEY);
