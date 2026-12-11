import React, { useEffect, useState, useRef } from 'react';
import { toast } from 'react-toastify';
import Modal from 'react-modal';
import { useNavigate, useSearchParams } from 'react-router-dom';
import ChangePasswordModal from '../../components/ChangePasswordModal';
// En haut du fichier Profile.js, ajoutez :

import DeleteAccountModal from '../../components/DeleteAccountModal';
// Import des services centralisés
import {
  authService,
  cartService,
  ordersService,
  favoritesService,
  discussionsService,
  staticService,
  paymentsService,
  reviewsService,
  invoicesService
} from '../../services/apiService';

import SelectAddress from '../../pages/SelectAddress';
import AddAddress from '../../pages/AddAddress';
import SelectDeliveryMethod from '../../pages/SelectDeliveryMethod';
import SelectPaymentMethod from '../../pages/SelectPaymentMethod';
import PaymentProcess from '../../pages/PaymentProcess';

Modal.setAppElement('#root');

const Profile = () => {
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ 
    full_name: '', 
    first_name: '', 
    last_name: '', 
    avatar: '', 
    email: '', 
    phone: '' 
  });
  const [file, setFile] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [discussions, setDiscussions] = useState([]);
  const [selectedDiscussion, setSelectedDiscussion] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [isLoadingDiscussions, setIsLoadingDiscussions] = useState(false);
  const [favoriteListings, setFavoriteListings] = useState([]);
  const [isLoadingFavorites, setIsLoadingFavorites] = useState(false);
  const messagesEndRef = useRef(null);
  const [cartItems, setCartItems] = useState([]);
  const [checkoutStep, setCheckoutStep] = useState(null);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [selectedDelivery, setSelectedDelivery] = useState(null);
  const [isLoadingCart, setIsLoadingCart] = useState(false);
  const [isUpdatingCart, setIsUpdatingCart] = useState(false);
  const [paymentProcessData, setPaymentProcessData] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isOrderDetailVisible, setIsOrderDetailVisible] = useState(false);
  const [isDownloadingInvoice, setIsDownloadingInvoice] = useState(false);
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);
  const [isDeleteAccountOpen, setIsDeleteAccountOpen] = useState(false);
  
  // États pour le responsive mobile
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [selectedItemForReview, setSelectedItemForReview] = useState(null);
  const [selectedSellerForReview, setSelectedSellerForReview] = useState(null);
  const [reviewData, setReviewData] = useState({
    rating: 0,
    comment: '',
    reviewType: 'product' // 'product' ou 'seller'
  });
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [hoveredRating, setHoveredRating] = useState(0);

  const openReviewModal = (orderItem, reviewType = 'product') => {
    if (reviewType === 'product') {
      setSelectedItemForReview({
        listing: orderItem.listing,
        orderId: selectedOrder?.id
      });
      setReviewData({
        rating: 0,
        comment: '',
        reviewType: 'product'
      });
    } else {
      setSelectedSellerForReview({
        seller: selectedOrder?.items?.[0]?.listing?.user,
        orderId: selectedOrder?.id
      });
      setReviewData({
        rating: 0,
        comment: '',
        reviewType: 'seller'
      });
    }
    setHoveredRating(0);
    setIsReviewModalOpen(true);
  };

  const handleReviewSubmit = async () => {
    if (!reviewData.rating) {
      toast.error('Veuillez sélectionner une note');
      return;
    }

    if (reviewData.comment.length < 5) {
      toast.error('Le commentaire doit contenir au moins 5 caractères');
      return;
    }

    setIsSubmittingReview(true);

    try {
      if (reviewData.reviewType === 'product' && selectedItemForReview) {
        // Avis sur un produit
        await reviewsService.createListingReview(
          selectedItemForReview.listing.id,
          {
            rating: reviewData.rating,
            comment: reviewData.comment
          }
        );
        toast.success('✅ Avis sur le produit publié avec succès !');
      } else if (reviewData.reviewType === 'seller' && selectedSellerForReview) {
        // Avis sur un vendeur
        await reviewsService.createUserReview(
          selectedSellerForReview.seller.id,
          {
            rating: reviewData.rating,
            comment: reviewData.comment
          }
        );
        toast.success('✅ Avis sur le vendeur publié avec succès !');
      }

      // Fermer la modale et réinitialiser
      setIsReviewModalOpen(false);
      setReviewData({ rating: 0, comment: '', reviewType: 'product' });
      setSelectedItemForReview(null);
      setSelectedSellerForReview(null);

    } catch (error) {
      console.error('Erreur lors de la publication de l\'avis:', error);
      const errorMessage = error.response?.data?.error || 
                          error.response?.data?.message || 
                          'Erreur lors de la publication de l\'avis';
      toast.error(`❌ ${errorMessage}`);
    } finally {
      setIsSubmittingReview(false);
    }
  };

  // Fonction utilitaire pour les images
  const getImageUrl = (imagePath, type = 'listing') => {
    if (type === 'avatar') {
      return staticService.getAvatarUrl(imagePath);
    }
    return staticService.getListingImageUrl(imagePath);
  };

  // Fonctions refactorisées avec les services
  const fetchProfile = async () => {
    setIsLoading(true);
    try {
      const response = await authService.getProfile();
      setUser(response.data);
      setFormData({
        full_name: `${response.data.first_name || ''} ${response.data.last_name || ''}`.trim(),
        first_name: response.data.first_name || '',
        last_name: response.data.last_name || '',
        avatar: response.data.avatar || '',
        email: response.data.email || '',
        phone: response.data.phone || '',
        country_code: response.data.country_code || '+223',
        location: response.data.location || ''
      });
      
      if (!response.data.first_name && !response.data.last_name) {
        toast.warn('Veuillez compléter votre prénom et nom dans le profil');
      }
    } catch (err) {
      if (err.response?.status !== 401) {
        toast.error('Erreur lors du chargement du profil');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const fetchOrders = async () => {
    setIsLoading(true);
    try {
      const response = await ordersService.getMyOrders();
       console.log('Commandes reçues:', response.data);
       const ordersData = response.data.results || response.data;
      setOrders(Array.isArray(ordersData) ? ordersData : []);
    } catch (err) {
      console.error('Erreur commandes:', err.response?.data || err.message);
      setOrders([]);
      if (err.response?.status !== 401) {
        toast.error('Impossible de charger les commandes');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const fetchCartItems = async () => {
    setIsLoadingCart(true);
    try {
      const response = await cartService.getCart();
      const cartData = response.data;
      if (cartData && cartData.items) {
        setCartItems(cartData.items);
      } else {
        setCartItems([]);
      }
    } catch (error) {
      console.error('Erreur lors du chargement du panier:', error);
      
      if (error.response?.status === 404) {
        setCartItems([]);
      } else if (error.response?.status !== 401) {
        toast.error('Erreur lors du chargement du panier');
      }
    } finally {
      setIsLoadingCart(false);
    }
  };

  const updateCartQuantity = async (itemId, newQuantity) => {
    if (newQuantity < 1) return;
    
    setIsUpdatingCart(true);
    try {
      await cartService.updateCartItem(itemId, { quantity: newQuantity });
      await fetchCartItems();
      toast.success('Quantité mise à jour');
    } catch (error) {
      console.error('Erreur mise à jour quantité:', error);
      toast.error('Erreur lors de la mise à jour');
    } finally {
      setIsUpdatingCart(false);
    }
  };

const handleDeactivateAccount = async () => {
  if (window.confirm('Êtes-vous sûr de vouloir désactiver votre compte ? Vous pourrez le réactiver plus tard.')) {
    try {
      const password = prompt('Entrez votre mot de passe pour confirmer :');
      if (!password) return;
      
      const response = await authService.deactivateAccount({ password });
      toast.success('✅ Compte désactivé avec succès');
      
      // Déconnexion
      setTimeout(() => {
        localStorage.clear();
        navigate('/');
      }, 2000);
      
    } catch (error) {
      console.error('Erreur désactivation compte:', error);
      toast.error(error.response?.data?.error || 'Erreur lors de la désactivation');
    }
  }
};

  const removeFromCart = async (itemId) => {
    setIsUpdatingCart(true);
    try {
      await cartService.removeFromCart(itemId);
      setCartItems(prev => prev.filter(item => item.id !== itemId));
      toast.success('Article retiré du panier');
    } catch (error) {
      console.error('Erreur suppression panier:', error);
      toast.error('Erreur lors de la suppression');
    } finally {
      setIsUpdatingCart(false);
    }
  };

  const fetchFavoriteListings = async () => {
    setIsLoadingFavorites(true);
    try {
      const response = await favoritesService.getFavorites();
      setFavoriteListings(response.data.results || []);
    } catch (error) {
      console.error('Erreur lors du chargement des favoris:', error);
      if (error.response?.status !== 401) {
        toast.error('Erreur lors du chargement des favoris');
      }
    } finally {
      setIsLoadingFavorites(false);
    }
  };

  const handleRemoveFavorite = async (listingId) => {
    try {
      await favoritesService.removeFavorite(listingId);
      setFavoriteListings(prev => prev.filter(fav => fav.listing.id !== listingId));
      toast.success('Annonce retirée des favoris');
    } catch (error) {
      console.error('Erreur lors de la suppression des favoris:', error);
      if (error.response?.status !== 401) {
        toast.error('Erreur lors de la suppression des favoris');
      }
    }
  };

  const fetchDiscussions = async () => {
    setIsLoadingDiscussions(true);
    try {
      const response = await discussionsService.getDiscussions();
      setDiscussions(response.data.results || []);
    } catch (error) {
      console.error('Erreur lors du chargement des discussions:', error);
      if (error.response?.status !== 401) {
        toast.error('Erreur lors du chargement des discussions');
      }
    } finally {
      setIsLoadingDiscussions(false);
    }
  };

  const fetchMessages = async (discussionId) => {
    setIsLoadingMessages(true);
    try {
      const response = await discussionsService.getDiscussion(discussionId);
      if (response.data && response.data.messages) {
        setMessages(response.data.messages);
        setSelectedDiscussion(response.data);
      }
    } catch (error) {
      console.error('Erreur détaillée:', error.response?.data);
      if (error.response?.status !== 401) {
        toast.error('Erreur lors du chargement des messages');
      }
    } finally {
      setIsLoadingMessages(false);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedDiscussion) return;

    try {
      // Le backend ajoute le message à une discussion existante via son identifiant.
      const payload = {
        discussion_id: selectedDiscussion.id,
        content: newMessage
      };

      const response = await discussionsService.sendMessage(payload);
      setMessages([...messages, response.data]);
      setNewMessage('');
      toast.success('Message envoyé');
    } catch (error) {
      console.error('Erreur détaillée:', error.response?.data);
      if (error.response?.status === 404) {
        toast.error('Annonce non trouvée');
      } else if (error.response?.status === 400) {
        toast.error('Données invalides');
      } else {
        toast.error('Erreur lors de l\'envoi du message');
      }
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    const form = new FormData();
    form.append('first_name', formData.first_name);
    form.append('last_name', formData.last_name);
    if (file) form.append('avatar', file);
    if (formData.phone) form.append('phone', formData.phone);
    if (formData.country_code) form.append('country_code', formData.country_code);
    if (formData.location) form.append('location', formData.location);

    try {
      await authService.updateProfile(form);
      toast.success("Profil mis à jour avec succès");
      setIsModalOpen(false);
      await fetchProfile();
      setFile(null);
    } catch (error) {
      console.error('Erreur mise à jour:', error.response?.data || error.message);
      toast.error(error.response?.data?.message || "Erreur lors de la mise à jour du profil");
    } finally {
      setIsLoading(false);
    }
  };

  // Logique de checkout (inchangée)
  const startCheckout = () => {
    console.log('🛒 Démarrage du checkout - Panier:', cartItems);
    console.log('💰 Total du panier:', calculateCartTotal());
    
    if (cartItems.length === 0) {
      toast.error('Votre panier est vide');
      return;
    }
    
    setCheckoutStep('select-address');
  };

  const handleAddressSelect = (address) => {
    setSelectedAddress(address);
    setCheckoutStep('select-delivery');
  };

  const handleDeliverySelect = (delivery) => {
    setSelectedDelivery(delivery);
    setCheckoutStep('select-payment');
  };

  const handlePaymentComplete = async (paymentResult) => {
    console.log('🔄 Résultat du paiement reçu:', paymentResult);
    
    try {
      if (!paymentResult) {
        throw new Error('Aucun résultat de paiement reçu');
      }

      if (paymentResult.confirmed) {
        console.log('✅ Paiement déjà confirmé, panier vidé');
        await finalizeOrder(paymentResult);
        return;
      }

      if (paymentResult.id && paymentResult.status === 'succeeded') {
        console.log('✅ Paiement Stripe réussi, confirmation en cours...');
        await finalizeOrder(paymentResult);
        return;
      }
      
    } catch (error) {
      console.error('❌ Erreur traitement paiement:', error);
      toast.error(`Erreur de paiement: ${error.message}`);
    }
  };

  const finalizeOrder = async (paymentResult) => {
    try {
      setCartItems([]);
      setCheckoutStep(null);
      setSelectedAddress(null);
      setSelectedDelivery(null);
      
      toast.success('🎉 Commande passée avec succès !');
      await fetchOrders();
      
    } catch (error) {
      console.error('❌ Erreur finalisation commande:', error);
      throw error;
    }
  };

  const createPaymentIntent = async (paymentMethodData) => {
    try {
      const requestData = {
        payment_method: paymentMethodData.payment_method,
      };

      console.log('📤 Création PaymentIntent:', requestData);
      
      const response = await paymentsService.createPaymentIntent(requestData);
      console.log('✅ Réponse API payments:', response.data);
      
      if (paymentMethodData.payment_method === 'card' && response.data.client_secret) {
        await processStripePayment(response.data);
      } else {
        toast.info(`Paiement ${paymentMethodData.payment_method} initié`);
      }

      return response.data;

    } catch (error) {
      console.error('❌ Erreur création PaymentIntent:', error);
      throw new Error(error.response?.data?.error || 'Erreur lors de la création du paiement');
    }
  };

  const processStripePayment = async (paymentData) => {
    try {
      console.log('💳 Traitement paiement Stripe:', paymentData);
      toast.info('Redirection vers Stripe...');
      
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      const fakeStripePayment = {
        id: paymentData.payment_intent_id,
        status: 'succeeded',
        amount: paymentData.total_amount,
        currency: 'xof'
      };
      
      await processSuccessfulOrder(fakeStripePayment);
      
    } catch (error) {
      console.error('❌ Erreur paiement Stripe:', error);
      throw error;
    }
  };

  const processSuccessfulOrder = async (paymentIntent) => {
    try {
      toast.info('Finalisation de votre commande...');
      
      const paymentIntentId = paymentIntent.id || paymentIntent.payment_intent_id;
      const amount = paymentIntent.amount || paymentIntent.total_amount;
      
      const orderData = {
        address_id: selectedAddress?.id,
        delivery_method_id: selectedDelivery?.id,
        payment_intent_id: paymentIntentId,
        total_amount: amount,
        items: cartItems.map(item => ({
          listing_id: item.listing?.id || item.id,
          quantity: item.quantity || 1,
          price: item.listing?.price || item.price
        }))
      };
      
      console.log('📦 Création commande:', orderData);
      
      setCartItems([]);
      setCheckoutStep(null);
      setSelectedAddress(null);
      setSelectedDelivery(null);
      
      toast.success('🎉 Commande passée avec succès !');
      await fetchOrders();
      
    } catch (error) {
      console.error('❌ Erreur création commande:', error);
      throw new Error('Erreur lors de la création de la commande');
    }
  };

  const handleBack = () => {
    if (checkoutStep === 'select-payment') {
      setCheckoutStep('select-delivery');
    } else if (checkoutStep === 'select-delivery') {
      setCheckoutStep('select-address');
    } else {
      setCheckoutStep(null);
    }
  };

  const calculateCartTotal = () => {
    return cartItems.reduce((total, item) => {
      const itemPrice = item.listing?.price || item.price || 0;
      const itemQuantity = item.quantity || 1;
      return total + (itemPrice * itemQuantity);
    }, 0);
  };

  // UseEffects
  useEffect(() => {
    let intervalId;
    
    if (activeTab === 'messages' && selectedDiscussion) {
      intervalId = setInterval(() => {
        fetchMessages(selectedDiscussion.id);
      }, 5000);
    }
    
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [activeTab, selectedDiscussion]);

  useEffect(() => {
    if (activeTab === 'messages') {
      fetchDiscussions();
    }
  }, [activeTab]);

  useEffect(() => {
    if (messagesEndRef.current && activeTab === 'messages') {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, activeTab]);

  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab && ['profile', 'orders', 'wishlist', 'settings', 'cart', 'payments', 'messages'].includes(tab)) {
      setActiveTab(tab);
    }
  }, [searchParams]);

  useEffect(() => {
    const checkAuthAndFetch = async () => {
      const token = localStorage.getItem('access_token');
      if (!token) {
        navigate('/login');
        return;
      }
      await fetchProfile();
      await fetchOrders();
    };

    checkAuthAndFetch();
  }, [navigate]);

  useEffect(() => {
    if (activeTab === 'wishlist') {
      fetchFavoriteListings();
    }
  }, [activeTab]);

  useEffect(() => {
    if (activeTab === 'cart') {
      console.log('Chargement du panier...');
      fetchCartItems();
    }
  }, [activeTab]);

  if (isLoading && !user) {
    return <div className="flex justify-center items-center h-screen">Chargement...</div>;
  }

  const getStatusColor = (status) => {
  switch (status?.toLowerCase()) {
    case 'confirmed':
    case 'completed':
    case 'delivered':
      return 'bg-green-100 text-green-800';
    case 'cancelled':
    case 'canceled':
      return 'bg-red-100 text-red-800';
    case 'pending':
    case 'processing':
      return 'bg-yellow-100 text-yellow-800';
    case 'shipped':
    case 'shipping':
      return 'bg-blue-100 text-blue-800';
    case 'refunded':
      return 'bg-indigo-100 text-indigo-800';
    case 'failed':
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};
   const getStatusText = (status) => {
  switch (status?.toLowerCase()) {
    case 'confirmed':
      return 'Confirmée';
    case 'completed':
      return 'Terminée';
    case 'pending':
      return 'En attente';
    case 'processing':
      return 'En traitement';
    case 'shipped':
    case 'shipping':
      return 'Expédiée';
    case 'delivered':
      return 'Livrée';
    case 'cancelled':
    case 'canceled':
      return 'Annulée';
    case 'refunded':
      return 'Remboursée';
    case 'failed':
      return 'Échouée';
    default:
      return status || 'En attente';
  }
};

const calculateTotalExpenses = () => {
    if (!orders || !Array.isArray(orders)) return 0;
    
    return orders.reduce((total, order) => {
      const orderAmount = parseFloat(order.total_price || order.total_amount || 0);
      return total + orderAmount;
    }, 0);
  };

  const showOrderDetails = (order) => {
  setSelectedOrder(order);
  setIsOrderDetailVisible(true);
  // Scroll vers le haut pour voir les détails
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

const hideOrderDetails = () => {
  setIsOrderDetailVisible(false);
  setSelectedOrder(null);
};


const downloadInvoice = async (orderId) => {
  try {
    setIsDownloadingInvoice(true);
    
    // Utiliser le service ordersService au lieu de invoicesService
    const response = await ordersService.downloadInvoice(orderId);
    
    // Créer un blob URL
    const blob = new Blob([response.data], { type: 'application/pdf' });
    const url = window.URL.createObjectURL(blob);
    
    // Créer un lien de téléchargement
    const link = document.createElement('a');
    link.href = url;
    link.download = `facture-${selectedOrder.order_number}.pdf`;
    
    // Simuler le clic
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Libérer l'URL
    window.URL.revokeObjectURL(url);
    
    toast.success('Facture téléchargée avec succès !');
    
  } catch (error) {
    console.error('Erreur téléchargement facture:', error);
    
    if (error.response?.status === 404) {
      toast.error('Facture non disponible pour cette commande');
    } else if (error.response?.status === 403) {
      toast.error('Vous n\'avez pas accès à cette facture');
    } else {
      toast.error('Erreur lors du téléchargement');
      // Fallback: générer une facture HTML simple
      generateClientSideInvoice(orderId);
    }
  } finally {
    setIsDownloadingInvoice(false);
  }
};

// Fonction de secours pour générer une facture côté client
const generateClientSideInvoice = (orderId) => {
  const order = selectedOrder || orders.find(o => o.id === orderId || o.order_number === orderId);
  
  if (!order) {
    toast.error('Impossible de trouver les détails de la commande');
    return;
  }
  
  try {
    // Créer le contenu HTML de la facture
    const invoiceContent = `
      <!DOCTYPE html>
      <html lang="fr">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Facture ${order.order_number || order.id}</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 40px; }
          .header { text-align: center; margin-bottom: 30px; }
          .info-section { margin-bottom: 20px; }
          .table { width: 100%; border-collapse: collapse; margin: 20px 0; }
          .table th, .table td { border: 1px solid #ddd; padding: 8px; text-align: left; }
          .table th { background-color: #f2f2f2; }
          .total { text-align: right; font-weight: bold; margin-top: 20px; }
          .footer { margin-top: 40px; font-size: 12px; color: #666; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>E-Sugu</h1>
          <h2>Facture</h2>
          <p>Numéro de facture: ${order.order_number || order.id}</p>
        </div>
        
        <div class="info-section">
          <p><strong>Date:</strong> ${new Date(order.created_at).toLocaleDateString('fr-FR')}</p>
          <p><strong>Statut:</strong> ${getStatusText(order.status)}</p>
        </div>
        
        <table class="table">
          <thead>
            <tr>
              <th>Produit</th>
              <th>Quantité</th>
              <th>Prix unitaire</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            ${order.items ? order.items.map(item => `
              <tr>
                <td>${item.listing?.title || 'Produit'}</td>
                <td>${item.quantity}</td>
                <td>${parseFloat(item.price || 0).toLocaleString('fr-FR')} FCFA</td>
                <td>${(parseFloat(item.price || 0) * item.quantity).toLocaleString('fr-FR')} FCFA</td>
              </tr>
            `).join('') : ''}
          </tbody>
        </table>
        
        <div class="total">
          <h3>Total: ${parseFloat(order.total_price || order.total_amount || 0).toLocaleString('fr-FR')} FCFA</h3>
        </div>
        
        <div class="footer">
          <p>Merci pour votre commande !</p>
          <p>E-Sugu - Votre boutique en ligne préférée</p>
          <p>Contact: support@e-sugu.com</p>
        </div>
      </body>
      </html>
    `;
    
    // Créer un blob avec le contenu HTML
    const blob = new Blob([invoiceContent], { type: 'text/html' });
    const url = window.URL.createObjectURL(blob);
    
    // Créer un lien de téléchargement
    const link = document.createElement('a');
    link.href = url;
    link.download = `facture-${order.order_number || order.id}.html`;
    
    // Ajouter au DOM, cliquer et supprimer
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Libérer l'URL
    window.URL.revokeObjectURL(url);
    
    toast.success('Facture générée avec succès !');
  } catch (error) {
    console.error('Erreur génération facture côté client:', error);
    toast.error('Impossible de générer la facture');
  }
};
  const COUNTRY_CHOICES = [
    { code: '+223', name: 'Mali (+223)' },
    { code: '+221', name: 'Sénégal (+221)' },
    { code: '+226', name: 'Burkina Faso (+226)' },
    { code: '+225', name: 'Côte d\'Ivoire (+225)' },
    { code: '+228', name: 'Togo (+228)' },
    { code: '+229', name: 'Bénin (+229)' },
  ];

  if (checkoutStep) {
    return (
      <div className="bg-gray-50 min-h-screen">
        {checkoutStep === 'add-address' && (
          <AddAddress 
            onNext={(newAddress) => {
              setCheckoutStep('select-address');
            }}
            onCancel={() => setCheckoutStep('select-address')}
            user={user}
          />
        )}
        {checkoutStep === 'select-address' && (
          <SelectAddress 
            onNext={handleAddressSelect}
            onBack={() => setCheckoutStep(null)}
            onAddNew={() => setCheckoutStep('add-address')}
          />
        )}
        {checkoutStep === 'select-delivery' && (
          <SelectDeliveryMethod 
            onNext={handleDeliverySelect}
            onBack={handleBack}
            selectedAddress={selectedAddress}
          />
        )}
        {checkoutStep === 'select-payment' && (
          <PaymentProcess 
            cartItems={cartItems}
            cartTotal={calculateCartTotal()}
            selectedAddress={selectedAddress}
            selectedDelivery={selectedDelivery}
            onBack={handleBack}
            onPaymentComplete={handlePaymentComplete}
          />
        )}
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen font-sans">
      {/* Header */}
      <header className="bg-gradient-to-r from-purple-600 to-indigo-700 text-white shadow-lg">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <i className="fas fa-shopping-bag text-2xl"></i>
            <span className="text-xl font-bold">E-Sugu</span>
          </div>
          <nav className="hidden md:flex space-x-6">
            <a href="/" className="hover:text-gray-200">Accueil</a>
            <a href="#" className="hover:text-gray-200">Boutique</a>
            <a href="#" className="hover:text-gray-200">Nouveautés</a>
            <a href="#" className="hover:text-gray-200">Contact</a>
          </nav>
          <div className="flex items-center space-x-4">
            <button className="hover:text-gray-200">
              <i className="fas fa-search"></i>
            </button>
            <button className="hover:text-gray-200">
              <i className="fas fa-heart"></i>
            </button>
            <button className="hover:text-gray-200 relative">
              <i className="fas fa-shopping-cart"></i>
              <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">3</span>
            </button>
            <button 
              className="md:hidden"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              <i className="fas fa-bars"></i>
            </button>
          </div>
        </div>
        
        {/* Menu mobile dropdown */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-indigo-800 px-4 py-3">
            <div className="flex flex-col space-y-3">
              <a href="/" className="hover:text-gray-200 py-2">Accueil</a>
              <a href="#" className="hover:text-gray-200 py-2">Boutique</a>
              <a href="#" className="hover:text-gray-200 py-2">Nouveautés</a>
              <a href="#" className="hover:text-gray-200 py-2">Contact</a>
            </div>
          </div>
        )}
      </header>

      {/* Profile Section */}
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row gap-8">
          {/* Sidebar - Visible sur desktop, masquée sur mobile */}
          <div className="hidden md:block w-full md:w-1/4">
            <div className="bg-white rounded-xl shadow-md overflow-hidden">
              <div className="bg-gradient-to-r from-purple-600 to-indigo-700 py-6 flex flex-col items-center">
                <div className="relative">
                  <img 
                    src={getImageUrl(user?.avatar, 'avatar')}
                    alt="Profile" 
                    className="border-4 border-white rounded-full h-24 w-24 object-cover shadow-lg"
                    onError={(e) => {
                      e.target.src = 'https://i.pravatar.cc/300';
                    }}
                  />
                  <button 
                    className="absolute bottom-0 right-0 bg-white rounded-full p-2 shadow-md"
                    onClick={() => setIsModalOpen(true)}
                  >
                    <i className="fas fa-camera text-purple-600"></i>
                  </button>
                </div>
                <h2 className="text-white font-bold text-xl mt-4">{user?.full_name || user?.username}</h2>
                <p className="text-purple-200">Membre depuis {new Date(user?.date_joined).getFullYear() || '2023'}</p>
              </div>
              <div className="p-6">
                <ul className="space-y-3">
                  <li>
                    <button 
                      onClick={() => setActiveTab('profile')}
                      className={`flex items-center space-x-3 w-full ${activeTab === 'profile' ? 'text-purple-600 font-medium' : 'text-gray-600 hover:text-purple-600'}`}
                    >
                      <i className="fas fa-user-circle w-6"></i>
                      <span>Mon Profil</span>
                    </button>
                  </li>
                  <li>
                    <button 
                      onClick={() => setActiveTab('orders')}
                      className={`flex items-center space-x-3 w-full ${activeTab === 'orders' ? 'text-purple-600 font-medium' : 'text-gray-600 hover:text-purple-600'}`}
                    >
                      <i className="fas fa-shopping-bag w-6"></i>
                      <span>Mes Commandes</span>
                    </button>
                  </li>
                  <li>
                    <button 
                      onClick={() => setActiveTab('wishlist')}
                      className={`flex items-center space-x-3 w-full ${activeTab === 'wishlist' ? 'text-purple-600 font-medium' : 'text-gray-600 hover:text-purple-600'}`}
                    >
                      <i className="fas fa-heart w-6"></i>
                      <span>Mes Favoris</span>
                    </button>
                  </li>
                  <li>
                    <button 
                      onClick={() => {
                        setActiveTab('messages');
                        setSearchParams({ tab: 'messages' });
                      }}
                      className={`flex items-center justify-between w-full ${activeTab === 'messages' ? 'text-purple-600 font-medium' : 'text-gray-600 hover:text-purple-600'}`}
                    >
                      <div className="flex items-center space-x-3">
                        <i className="fas fa-comments w-6"></i>
                        <span>Messages</span>
                      </div>
                      {discussions.some(d => 
                        d.messages && d.messages.some(m => !m.is_read && m.sender.id !== user?.id)
                      ) && (
                        <span className="bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                          {discussions.reduce((total, d) => {
                            if (d.messages) {
                              return total + d.messages.filter(m => !m.is_read && m.sender.id !== user?.id).length;
                            }
                            return total;
                          }, 0)}
                        </span>
                      )}
                    </button>
                  </li>
                  <li>
                    <button 
                      onClick={() => setActiveTab('cart')}
                      className={`flex items-center space-x-3 w-full ${activeTab === 'cart' ? 'text-purple-600 font-medium' : 'text-gray-600 hover:text-purple-600'}`}
                    >
                      <i className="fas fa-shopping-cart w-6"></i>
                      <span>Mon Panier</span>
                      {cartItems.length > 0 && (
                        <span className="bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                          {cartItems.length}
                        </span>
                      )}
                    </button>
                  </li>
                  <li>
                    <button 
                      onClick={() => setActiveTab('payments')}
                      className={`flex items-center space-x-3 w-full ${activeTab === 'payments' ? 'text-purple-600 font-medium' : 'text-gray-600 hover:text-purple-600'}`}
                    >
                      <i className="fas fa-credit-card w-6"></i>
                      <span>Moyens de Paiement</span>
                    </button>
                  </li>
                  <li>
                    <button 
                      onClick={() => setActiveTab('settings')}
                      className={`flex items-center space-x-3 w-full ${activeTab === 'settings' ? 'text-purple-600 font-medium' : 'text-gray-600 hover:text-purple-600'}`}
                    >
                      <i className="fas fa-cog w-6"></i>
                      <span>Paramètres</span>
                    </button>
                  </li>
                  <li className="pt-4 border-t">
                    <button 
                      onClick={() => {
                        localStorage.removeItem('access_token');
                        localStorage.removeItem('refresh_token');
                        navigate('/login');
                      }}
                      className="flex items-center space-x-3 text-red-500 hover:text-red-600 w-full"
                    >
                      <i className="fas fa-sign-out-alt w-6"></i>
                      <span>Déconnexion</span>
                    </button>
                  </li>
                </ul>
              </div>
            </div>

            {/* Stats */}
            <div className="bg-white rounded-xl shadow-md mt-6 p-6">
              <h3 className="font-bold text-lg mb-4">Statistiques</h3>
              <div className="space-y-4">
                <div className="bg-purple-50 rounded-lg p-4 hover:-translate-y-1 transition-transform">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-gray-500 text-sm">Commandes</p>
                      <p className="font-bold text-xl">{orders.length}</p>
                    </div>
                    <div className="bg-purple-100 p-3 rounded-full">
                      <i className="fas fa-shopping-bag text-purple-600"></i>
                    </div>
                  </div>
                </div>
                <div className="bg-blue-50 rounded-lg p-4 hover:-translate-y-1 transition-transform">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-gray-500 text-sm">Favoris</p>
                      <p className="font-bold text-xl">{favoriteListings.length}</p>
                    </div>
                    <div className="bg-blue-100 p-3 rounded-full">
                      <i className="fas fa-heart text-blue-600"></i>
                    </div>
                  </div>
                </div>
                <div className="bg-green-50 rounded-lg p-4 hover:-translate-y-1 transition-transform">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-gray-500 text-sm">Dépenses</p>
                      <p className="font-bold text-xl">
                        {calculateTotalExpenses().toLocaleString('fr-FR')} FCFA
                      </p>
                    </div>
                    <div className="bg-green-100 p-3 rounded-full">
                      <i className="fas fa-euro-sign text-green-600"></i>
                    </div>
                  </div>
                </div>
                <div className="bg-indigo-50 rounded-lg p-4 hover:-translate-y-1 transition-transform">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-gray-500 text-sm">Messages</p>
                      <p className="font-bold text-xl">
                        {discussions.reduce((total, d) => total + (d.messages?.length || 0), 0)}
                      </p>
                    </div>
                    <div className="bg-indigo-100 p-3 rounded-full">
                      <i className="fas fa-comments text-indigo-600"></i>
                    </div>
                  </div>
                </div>
                <div className="bg-orange-50 rounded-lg p-4 hover:-translate-y-1 transition-transform">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-gray-500 text-sm">Panier</p>
                      <p className="font-bold text-xl">{cartItems.length}</p>
                    </div>
                    <div className="bg-orange-100 p-3 rounded-full">
                      <i className="fas fa-shopping-cart text-orange-600"></i>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="w-full md:w-3/4">
            {/* Menu mobile - Bouton pour ouvrir la sidebar */}
            <div className="md:hidden mb-6">
              <button
                onClick={() => setIsMobileSidebarOpen(true)}
                className="flex items-center justify-center w-full bg-gradient-to-r from-purple-600 to-indigo-700 text-white py-3 rounded-lg font-medium"
              >
                <i className="fas fa-bars mr-2"></i>
                Menu du profil
              </button>
            </div>

            {/* Sidebar mobile - Overlay */}
            {isMobileSidebarOpen && (
  <div className="fixed inset-0 bg-black bg-opacity-50 z-50 md:hidden">
    <div className="absolute inset-y-0 left-0 w-3/4 bg-white shadow-xl">
      {/* Bouton de fermeture repositionné */}
      <div className="relative">
        <button
          onClick={() => setIsMobileSidebarOpen(false)}
          className="absolute top-4 right-4 text-white z-10"
        >
          <i className="fas fa-times text-xl"></i>
        </button>
      </div>
      
      {/* Section photo de profil - repositionnée en premier */}
      <div className="bg-gradient-to-r from-purple-600 to-indigo-700 pt-8 pb-6 flex flex-col items-center relative">
        {/* La photo AVANT les autres informations */}
        <div className="relative mb-4">
          <img 
            src={getImageUrl(user?.avatar, 'avatar')}
            alt="Profile" 
            className="border-4 border-white rounded-full h-24 w-24 object-cover shadow-lg"
            onError={(e) => {
              e.target.src = 'https://i.pravatar.cc/300';
            }}
          />
          <button 
            className="absolute bottom-0 right-0 bg-white rounded-full p-2 shadow-md hover:bg-gray-50 transition"
            onClick={() => {
              setIsModalOpen(true);
              setIsMobileSidebarOpen(false);
            }}
          >
            <i className="fas fa-camera text-purple-600"></i>
          </button>
        </div>
        
        {/* Les informations de l'utilisateur APRES la photo */}
        <h2 className="text-white font-bold text-xl mb-2">{user?.full_name || user?.username}</h2>
        <p className="text-purple-200 mb-2">{user?.email}</p>
        <p className="text-purple-200 text-sm">
          Membre depuis {new Date(user?.date_joined).getFullYear() || '2023'}
        </p>
      </div>
      
      {/* Menu de navigation */}
      <div className="p-6 overflow-y-auto h-[calc(100vh-250px)]">
        <ul className="space-y-3">
          <li>
            <button 
              onClick={() => {
                setActiveTab('profile');
                setIsMobileSidebarOpen(false);
              }}
              className={`flex items-center space-x-3 w-full ${activeTab === 'profile' ? 'text-purple-600 font-medium' : 'text-gray-600 hover:text-purple-600'}`}
            >
              <i className="fas fa-user-circle w-6"></i>
              <span>Mon Profil</span>
            </button>
          </li>
          <li>
            <button 
              onClick={() => {
                setActiveTab('orders');
                setIsMobileSidebarOpen(false);
              }}
              className={`flex items-center space-x-3 w-full ${activeTab === 'orders' ? 'text-purple-600 font-medium' : 'text-gray-600 hover:text-purple-600'}`}
            >
              <i className="fas fa-shopping-bag w-6"></i>
              <span>Mes Commandes</span>
            </button>
          </li>
          <li>
            <button 
              onClick={() => {
                setActiveTab('wishlist');
                setIsMobileSidebarOpen(false);
              }}
              className={`flex items-center space-x-3 w-full ${activeTab === 'wishlist' ? 'text-purple-600 font-medium' : 'text-gray-600 hover:text-purple-600'}`}
            >
              <i className="fas fa-heart w-6"></i>
              <span>Mes Favoris</span>
            </button>
          </li>
          <li>
            <button 
              onClick={() => {
                setActiveTab('messages');
                setSearchParams({ tab: 'messages' });
                setIsMobileSidebarOpen(false);
              }}
              className={`flex items-center justify-between w-full ${activeTab === 'messages' ? 'text-purple-600 font-medium' : 'text-gray-600 hover:text-purple-600'}`}
            >
              <div className="flex items-center space-x-3">
                <i className="fas fa-comments w-6"></i>
                <span>Messages</span>
              </div>
              {discussions.some(d => 
                d.messages && d.messages.some(m => !m.is_read && m.sender.id !== user?.id)
              ) && (
                <span className="bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {discussions.reduce((total, d) => {
                    if (d.messages) {
                      return total + d.messages.filter(m => !m.is_read && m.sender.id !== user?.id).length;
                    }
                    return total;
                  }, 0)}
                </span>
              )}
            </button>
          </li>
          <li>
            <button 
              onClick={() => {
                setActiveTab('cart');
                setIsMobileSidebarOpen(false);
              }}
              className={`flex items-center space-x-3 w-full ${activeTab === 'cart' ? 'text-purple-600 font-medium' : 'text-gray-600 hover:text-purple-600'}`}
            >
              <i className="fas fa-shopping-cart w-6"></i>
              <span>Mon Panier</span>
              {cartItems.length > 0 && (
                <span className="bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {cartItems.length}
                </span>
              )}
            </button>
          </li>
          <li>
            <button 
              onClick={() => {
                setActiveTab('settings');
                setIsMobileSidebarOpen(false);
              }}
              className={`flex items-center space-x-3 w-full ${activeTab === 'settings' ? 'text-purple-600 font-medium' : 'text-gray-600 hover:text-purple-600'}`}
            >
              <i className="fas fa-cog w-6"></i>
              <span>Paramètres</span>
            </button>
          </li>
          <li className="pt-4 border-t">
            <button 
              onClick={() => {
                localStorage.removeItem('access_token');
                localStorage.removeItem('refresh_token');
                navigate('/login');
              }}
              className="flex items-center space-x-3 text-red-500 hover:text-red-600 w-full"
            >
              <i className="fas fa-sign-out-alt w-6"></i>
              <span>Déconnexion</span>
            </button>
          </li>
        </ul>
      </div>
    </div>
  </div>
)}

            {/* Informations Personnelles - Affichées avant les statistiques sur mobile */}
            <div className="md:hidden mb-6">
              <div className="bg-white rounded-xl shadow-md p-6">
                <div className="flex items-center space-x-4 mb-4">
                  <img 
                    src={getImageUrl(user?.avatar, 'avatar')}
                    alt="Profile" 
                    className="border-4 border-purple-100 rounded-full h-20 w-20 object-cover shadow-lg"
                    onError={(e) => {
                      e.target.src = 'https://i.pravatar.cc/300';
                    }}
                  />
                  <div>
                    <h2 className="font-bold text-xl">{user?.full_name || user?.username}</h2>
                    <p className="text-gray-500 text-sm">{user?.email}</p>
                    <p className="text-purple-600 text-sm">Membre depuis {new Date(user?.date_joined).getFullYear() || '2023'}</p>
                  </div>
                </div>
                
                {/* Informations rapides */}
                <div className="grid grid-cols-2 gap-4 mt-4">
                  <div className="bg-purple-50 p-3 rounded-lg">
                    <p className="text-sm text-gray-600">Commandes</p>
                    <p className="font-bold text-lg">{orders.length}</p>
                  </div>
                  <div className="bg-blue-50 p-3 rounded-lg">
                    <p className="text-sm text-gray-600">Favoris</p>
                    <p className="font-bold text-lg">{favoriteListings.length}</p>
                  </div>
                  <div className="bg-green-50 p-3 rounded-lg">
                    <p className="text-sm text-gray-600">Dépenses</p>
                    <p className="font-bold text-lg">{calculateTotalExpenses().toLocaleString('fr-FR')} FCFA</p>
                  </div>
                  <div className="bg-orange-50 p-3 rounded-lg">
                    <p className="text-sm text-gray-600">Panier</p>
                    <p className="font-bold text-lg">{cartItems.length}</p>
                  </div>
                </div>
              </div>
            </div>

            
            <div className="bg-white rounded-xl shadow-md overflow-hidden">
              {/* Tabs */}
              <div className="border-b border-gray-200 overflow-x-auto">
                <div className="flex space-x-8 px-6 min-w-max">
                  <button 
                    onClick={() => setActiveTab('profile')}
                    className={`py-4 px-1 ${activeTab === 'profile' ? 'border-b-3 border-purple-600 text-purple-600 font-semibold' : 'text-gray-500 hover:text-purple-600'}`}
                  >
                    Profil
                  </button>
                  <button 
                    onClick={() => setActiveTab('orders')}
                    className={`py-4 px-1 ${activeTab === 'orders' ? 'border-b-3 border-purple-600 text-purple-600 font-semibold' : 'text-gray-500 hover:text-purple-600'}`}
                  >
                    Commandes
                  </button>
                  <button 
                    onClick={() => setActiveTab('wishlist')}
                    className={`py-4 px-1 ${activeTab === 'wishlist' ? 'border-b-3 border-purple-600 text-purple-600 font-semibold' : 'text-gray-500 hover:text-purple-600'}`}
                  >
                    Favoris
                  </button>
                  <button 
                    onClick={() => setActiveTab('cart')}
                    className={`py-4 px-1 ${activeTab === 'cart' ? 'border-b-3 border-purple-600 text-purple-600 font-semibold' : 'text-gray-500 hover:text-purple-600'}`}
                  >
                    Mon Panier
                  </button>
                  <button 
                    onClick={() => {
                      setActiveTab('messages');
                      setSearchParams({ tab: 'messages' });
                    }}
                    className={`py-4 px-1 ${activeTab === 'messages' ? 'border-b-3 border-purple-600 text-purple-600 font-semibold' : 'text-gray-500 hover:text-purple-600'}`}
                  >
                    Messages
                  </button>
                  <button 
                    onClick={() => setActiveTab('settings')}
                    className={`py-4 px-1 ${activeTab === 'settings' ? 'border-b-3 border-purple-600 text-purple-600 font-semibold' : 'text-gray-500 hover:text-purple-600'}`}
                  >
                    Paramètres
                  </button>
                </div>
              </div>

              

              {/* Section Panier */}
              {activeTab === 'cart' && (
                <div className="p-6">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-bold">Mon Panier</h3>
                    {cartItems.length > 0 && (
                      <div className="flex items-center space-x-4">
                        <span className="text-lg font-bold text-purple-600">
                          Total: {calculateCartTotal().toLocaleString()} FCFA
                        </span>
                        <button 
                          onClick={fetchCartItems}
                          className="text-purple-600 hover:text-purple-800 text-sm font-medium flex items-center"
                        >
                          <i className="fas fa-sync-alt mr-1"></i> Actualiser
                        </button>
                      </div>
                    )}
                  </div>
                  
                  {isLoadingCart ? (
                    <div className="text-center py-8">
                      <i className="fas fa-spinner fa-spin text-4xl text-purple-600 mb-4"></i>
                      <p className="text-gray-500">Chargement du panier...</p>
                    </div>
                  ) : cartItems.length > 0 ? (
                    <div className="space-y-6">
                      {cartItems.map((item) => {
                        const listing = item.listing || item;
                        const firstImage = listing.images && listing.images.length > 0 
                          ? listing.images[0].image 
                          : 'https://via.placeholder.com/300';
                        return (
                          <div key={item.id} className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                            <div className="flex flex-col md:flex-row md:items-center">
                              <div className="md:w-32 md:h-32 h-48 mb-4 md:mb-0 md:mr-4 flex-shrink-0">
                                <img 
                                  src={getImageUrl(firstImage)}
                                  alt={listing.title}
                                  className="w-full h-full object-cover rounded"
                                  onError={(e) => {
                                    e.target.src = 'https://via.placeholder.com/300';
                                  }}
                                />
                              </div>
                              
                              <div className="flex-1">
                                <h4 className="font-medium mb-2">{listing.title}</h4>
                                <p className="text-gray-600 text-sm mb-2 line-clamp-2">{listing.description}</p>
                                
                                <div className="flex flex-wrap items-center gap-4 mb-3">
                                  <span className="text-purple-600 font-bold">
                                    {parseFloat(listing.price).toLocaleString()} FCFA
                                  </span>
                                  <span className="text-xs bg-gray-100 px-2 py-1 rounded capitalize">
                                    {listing.condition === 'used' ? 'Occasion' : 'Neuf'}
                                  </span>
                                </div>
                                
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center space-x-3">
                                    <span className="text-sm font-medium text-gray-700">Quantité:</span>
                                    <div className="flex items-center space-x-2">
                                      <button
                                        onClick={() => updateCartQuantity(item.id, (item.quantity || 1) - 1)}
                                        disabled={isUpdatingCart || (item.quantity || 1) <= 1}
                                        className="h-9 w-9 rounded-full bg-purple-100 flex items-center justify-center hover:bg-purple-200 disabled:bg-gray-100 disabled:cursor-not-allowed transition-colors duration-200 group"
                                        title="Réduire la quantité"
                                      >
                                        <svg className="w-4 h-4 text-purple-600 group-disabled:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                                        </svg>
                                      </button>
                                      
                                      <span className="px-4 py-2 text-lg font-bold min-w-[50px] text-center bg-white border border-gray-200 rounded-lg">
                                        {item.quantity || 1}
                                      </span>
                                      
                                      <button
                                        onClick={() => updateCartQuantity(item.id, (item.quantity || 1) + 1)}
                                        disabled={isUpdatingCart}
                                        className="h-9 w-9 rounded-full bg-purple-100 flex items-center justify-center hover:bg-purple-200 disabled:bg-gray-100 disabled:cursor-not-allowed transition-colors duration-200 group"
                                        title="Augmenter la quantité"
                                      >
                                        <svg className="w-4 h-4 text-purple-600 group-disabled:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                        </svg>
                                      </button>
                                    </div>
                                  </div>
                                  
                                  <div className="flex items-center space-x-2">
                                    <span className="font-semibold">
                                      Sous-total: {((listing.price || 0) * (item.quantity || 1)).toLocaleString()} FCFA
                                    </span>
                                    <button 
                                      onClick={() => removeFromCart(item.id)}
                                      disabled={isUpdatingCart}
                                      className="text-red-500 hover:text-red-700 ml-2 disabled:opacity-50"
                                      title="Retirer du panier"
                                    >
                                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                      </svg>
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                      
                      <div className="bg-gray-50 rounded-lg p-6 mt-6">
                        <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                          <div>
                            <p className="text-lg font-semibold">
                              Total ({cartItems.length} article{cartItems.length > 1 ? 's' : ''}): 
                              <span className="text-purple-600 ml-2">{calculateCartTotal().toLocaleString()} FCFA</span>
                            </p>
                            <p className="text-green-600 text-sm mt-1">
                              <i className="fas fa-shipping-fast mr-1"></i>
                              Livraison gratuite
                            </p>
                          </div>
                          <button 
                            onClick={startCheckout}
                            className="mt-4 md:mt-0 bg-gradient-to-r from-purple-600 to-indigo-700 text-white px-8 py-3 rounded-lg hover:opacity-90 transition duration-300 font-medium"
                          >
                            <i className="fas fa-credit-card mr-2"></i>
                            Passer la commande
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <i className="fas fa-shopping-cart text-4xl text-gray-300 mb-4"></i>
                      <p className="text-gray-500">Votre panier est vide</p>
                      <button 
                        onClick={() => navigate('/shop')}
                        className="mt-4 bg-gradient-to-r from-purple-600 to-indigo-700 text-white px-6 py-2 rounded-lg hover:opacity-90 transition duration-300 font-medium"
                      >
                        <i className="fas fa-store mr-2"></i>
                        Découvrir nos produits
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Wishlist */}
              {activeTab === 'wishlist' && (
                <div className="p-6">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-bold">Mes Favoris</h3>
                    <button 
                      onClick={fetchFavoriteListings}
                      className="text-purple-600 hover:text-purple-800 text-sm font-medium flex items-center"
                    >
                      <i className="fas fa-sync-alt mr-1"></i> Actualiser
                    </button>
                  </div>
                  
                  {isLoadingFavorites ? (
                    <div className="text-center py-8">
                      <i className="fas fa-spinner fa-spin text-4xl text-purple-600 mb-4"></i>
                      <p className="text-gray-500">Chargement des favoris...</p>
                    </div>
                  ) : favoriteListings.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {favoriteListings.map((favorite) => {
                        const firstImage = favorite.listing.images && favorite.listing.images.length > 0 
                          ? favorite.listing.images[0].image 
                          : 'https://via.placeholder.com/300';
                        
                        return (
                          <div key={favorite.id} className="bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition-shadow">
                            <img 
                              src={getImageUrl(firstImage)}
                              alt={favorite.listing.title}
                              className="w-full h-48 object-cover"
                              onError={(e) => {
                                e.target.src = 'https://via.placeholder.com/300';
                              }}
                            />
                            <div className="p-4">
                              <h4 className="font-medium mb-2 line-clamp-1">{favorite.listing.title}</h4>
                              <p className="text-gray-600 text-sm mb-2 line-clamp-2">{favorite.listing.description}</p>
                              <div className="flex justify-between items-center">
                                <p className="text-purple-600 font-bold">{parseFloat(favorite.listing.price).toLocaleString()} FCFA</p>
                                <span className="text-xs bg-gray-100 px-2 py-1 rounded capitalize">
                                  {favorite.listing.condition === 'used' ? 'Occasion' : 'Neuf'}
                                </span>
                              </div>
                              <div className="flex justify-between items-center mt-4">
                                <button 
                                  onClick={() => navigate(`/listing/${favorite.listing.id}`)}
                                  className="text-purple-600 hover:text-purple-800 text-sm font-medium"
                                >
                                  Voir détails
                                </button>
                                <button 
                                  onClick={() => handleRemoveFavorite(favorite.listing.id)}
                                  className="text-red-500 hover:text-red-700"
                                  title="Retirer des favoris"
                                >
                                  <i className="fas fa-trash"></i>
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <i className="fas fa-heart text-4xl text-gray-300 mb-4"></i>
                      <p className="text-gray-500">Votre liste de favoris est vide</p>
                      <button 
                        onClick={() => navigate('/shop')}
                        className="mt-4 bg-gradient-to-r from-purple-600 to-indigo-700 text-white px-6 py-2 rounded-lg hover:opacity-90 transition duration-300 font-medium"
                      >
                        Parcourir les produits
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Messages */}
              {activeTab === 'messages' && (
                <div className="p-6">
                  <h3 className="text-xl font-bold mb-6">Mes Messages</h3>
                  
                  {isLoadingDiscussions ? (
                    <div className="text-center py-8">
                      <i className="fas fa-spinner fa-spin text-4xl text-purple-600 mb-4"></i>
                      <p className="text-gray-500">Chargement des discussions...</p>
                    </div>
                  ) : selectedDiscussion ? (
                    <div>
                      {/* Header de la discussion */}
                      <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center">
                          <button 
                            onClick={() => setSelectedDiscussion(null)}
                            className="mr-4 text-purple-600 hover:text-purple-800"
                          >
                            <i className="fas fa-arrow-left"></i>
                          </button>
                          <div>
                            <h4 className="font-bold">{selectedDiscussion.listing_title}</h4>
                            <p className="text-gray-600 text-sm">
                              Discussion avec {user.id === selectedDiscussion.buyer.id ? 
                              selectedDiscussion.seller.username : selectedDiscussion.buyer.username}
                            </p>
                          </div>
                        </div>
                        <img 
                          src={getImageUrl(selectedDiscussion.listing_images?.[0]?.image)}
                          alt={selectedDiscussion.listing_title}
                          className="w-16 h-16 object-cover rounded"
                          onError={(e) => {
                            e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTUwIiBoZWlnaHQ9IjE1MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTUwIiBoZWlnaHQ9IjE1MCIgZmlsbD0iI0VFRUVFRSIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBkeT0iLjM1ZW0iIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZvbnQtc2l6ZT0iMTgiIGZpbGw9IiM5OTk5OTkiPjE1MHgxNTA8L3RleHQ+PC9zdmc+';
                          }}
                        />
                      </div>
                      
                      {/* Messages */}
                      <div className="border rounded-lg p-4 mb-4 h-96 overflow-y-auto">
                        {isLoadingMessages ? (
                          <div className="text-center py-8">
                            <i className="fas fa-spinner fa-spin text-purple-600"></i>
                          </div>
                        ) : messages.length > 0 ? (
                          messages.map((message) => {
                            const isOwn = message.sender.id === user?.id;
                            return (
                              <div 
                                key={message.id} 
                                className={`flex ${isOwn ? 'justify-end' : 'justify-start'} mb-4`}
                              >
                                <div className="flex items-end space-x-2 max-w-xs lg:max-w-md">
                                  {!isOwn && (
                                    <div className="h-6 w-6 rounded-full overflow-hidden bg-gray-200 flex-shrink-0">
                                      <img 
                                        src={selectedDiscussion.buyer.id === user?.id ? 
                                          getImageUrl(selectedDiscussion.seller.avatar, 'avatar') : 
                                          getImageUrl(selectedDiscussion.buyer.avatar, 'avatar')} 
                                        alt="Avatar"
                                        className="h-full w-full object-cover"
                                        onError={(e) => {
                                          e.target.src = 'https://i.pravatar.cc/150?img=5';
                                        }}
                                      />
                                    </div>
                                  )}
                                  
                                  <div className={`rounded-2xl px-4 py-2 ${
                                    isOwn 
                                      ? 'bg-blue-600 text-white' 
                                      : 'bg-gray-100 text-gray-900'
                                  }`}>
                                    <p className="text-sm">{message.content}</p>
                                    <p className={`text-xs mt-1 ${
                                      isOwn ? 'text-blue-100' : 'text-gray-500'
                                    }`}>
                                      {new Date(message.created_at).toLocaleTimeString('fr-FR', { 
                                        hour: '2-digit', 
                                        minute: '2-digit' 
                                      })}
                                    </p>
                                  </div>

                                  {isOwn && (
                                    <div className="h-6 w-6 rounded-full bg-gray-200 flex items-center justify-center flex-shrink-0">
                                      <i className="fas fa-user text-gray-600 text-xs"></i>
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })
                        ) : (
                          <div className="text-center text-gray-500 py-8">
                            Aucun message dans cette conversation
                          </div>
                        )}
                        <div ref={messagesEndRef} />
                      </div>

                      {/* Input pour envoyer un message */}
                      <div className="flex items-center space-x-2">
                        <input
                          type="text"
                          value={newMessage}
                          onChange={(e) => setNewMessage(e.target.value)}
                          placeholder="Tapez votre message..."
                          className="flex-1 rounded-full bg-gray-100 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-600"
                          onKeyPress={(e) => {
                            if (e.key === 'Enter') {
                              sendMessage();
                            }
                          }}
                        />
                        <button
                          onClick={sendMessage}
                          disabled={!newMessage.trim() || !selectedDiscussion}
                          className="rounded-full bg-gradient-to-r from-purple-600 to-indigo-700 p-2 text-white hover:opacity-90 transition duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <i className="fas fa-paper-plane"></i>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div>
                      {discussions.length > 0 ? (
                        <div className="space-y-4">
                          {discussions.map((discussion) => (
                            <div 
                              key={discussion.id} 
                              className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                              onClick={() => fetchMessages(discussion.id)}
                            >
                              <div className="flex justify-between items-start">
                                <div className="flex-1">
                                  <h4 className="font-medium">{discussion.listing_title}</h4>
                                  <p className="text-gray-600 text-sm">
                                    Avec {user.id === discussion.buyer.id ? 
                                    discussion.seller.username : discussion.buyer.username}
                                  </p>
                                  {discussion.messages && discussion.messages.length > 0 && (
                                    <p className="text-gray-500 text-sm mt-2 truncate">
                                      {discussion.messages[discussion.messages.length - 1].content}
                                    </p>
                                  )}
                                </div>
                                <div className="text-right">
                                  <p className="text-xs text-gray-500">
                                    {new Date(discussion.created_at).toLocaleDateString()}
                                  </p>
                                  {discussion.messages && discussion.messages.some(m => !m.is_read && m.sender !== user.id) && (
                                    <span className="inline-block mt-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                                      {discussion.messages.filter(m => !m.is_read && m.sender !== user.id).length}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-8">
                          <i className="fas fa-comments text-4xl text-gray-300 mb-4"></i>
                          <p className="text-gray-500">Vous n'avez aucune conversation</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Settings */}
              {activeTab === 'settings' && (
  <div className="p-6">
    <h3 className="text-xl font-bold mb-6">Paramètres du compte</h3>
    <div className="space-y-6">
      
      {/* Section Sécurité */}
      <div className="p-4 border border-gray-200 rounded-lg">
        <h4 className="font-bold mb-2">Sécurité</h4>
        <p className="text-gray-600 mb-4">Gérez votre mot de passe et la sécurité de votre compte</p>
        <div className="space-y-3">
          <button 
            onClick={() => setIsChangePasswordOpen(true)}
            className="flex items-center w-full p-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition text-left"
          >
            <i className="fas fa-key text-purple-600 mr-3"></i>
            <div>
              <p className="font-medium">Changer le mot de passe</p>
              <p className="text-sm text-gray-500">Mettez à jour votre mot de passe régulièrement</p>
            </div>
            <i className="fas fa-chevron-right text-gray-400 ml-auto"></i>
          </button>
          
          <button 
            onClick={() => navigate('/forget-password')}
            className="flex items-center w-full p-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition text-left"
          >
            <i className="fas fa-question-circle text-blue-600 mr-3"></i>
            <div>
              <p className="font-medium">Mot de passe oublié</p>
              <p className="text-sm text-gray-500">Réinitialisez votre mot de passe</p>
            </div>
            <i className="fas fa-chevron-right text-gray-400 ml-auto"></i>
          </button>
        </div>
      </div>
      
      {/* Section Notifications */}
      <div className="p-4 border border-gray-200 rounded-lg">
        <h4 className="font-bold mb-2">Notifications</h4>
        <p className="text-gray-600 mb-4">Configurez vos préférences de notification</p>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <i className="fas fa-envelope text-green-600 mr-3"></i>
              <span>Notifications email</span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" className="sr-only peer" defaultChecked />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
            </label>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <i className="fas fa-sms text-blue-600 mr-3"></i>
              <span>Notifications SMS</span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" className="sr-only peer" />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
            </label>
          </div>
        </div>
      </div>
      
      {/* Zone dangereuse */}
      <div className="p-4 border border-red-200 rounded-lg bg-red-50">
        <h4 className="font-bold mb-2 text-red-700">Zone dangereuse</h4>
        <p className="text-red-600 mb-4">Ces actions sont irréversibles. Soyez certain de votre choix.</p>
        <div className="space-y-3">
          <button 
            onClick={() => setIsDeleteAccountOpen(true)}
            className="flex items-center w-full p-3 border border-red-300 rounded-lg hover:bg-red-100 transition text-left"
          >
            <i className="fas fa-trash-alt text-red-600 mr-3"></i>
            <div>
              <p className="font-medium text-red-700">Supprimer mon compte</p>
              <p className="text-sm text-red-600">Supprime définitivement votre compte et toutes vos données</p>
            </div>
          </button>
          
          <button 
            onClick={handleDeactivateAccount}
            className="flex items-center w-full p-3 border border-orange-300 rounded-lg hover:bg-orange-100 transition text-left"
          >
            <i className="fas fa-power-off text-orange-600 mr-3"></i>
            <div>
              <p className="font-medium text-orange-700">Désactiver mon compte</p>
              <p className="text-sm text-orange-600">Désactive temporairement votre compte</p>
            </div>
          </button>
        </div>
      </div>
    </div>
  </div>
)}


              {/* Profile */}
              {activeTab === 'profile' && (
                <div className="p-6">
                  <h3 className="text-xl font-bold mb-6">Informations Personnelles</h3>
                  
                  <form className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Prénom</label>
                        <input 
                          type="text" 
                          value={formData.first_name || ''} 
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                          readOnly
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Nom</label>
                        <input 
                          type="text" 
                          value={formData.last_name || ''} 
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                          readOnly
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                        <input 
                          type="email" 
                          value={formData.email || 'Non défini'} 
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                          readOnly
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Téléphone</label>
                        <input 
                          type="text" 
                          value={`${formData.country_code || ''} ${formData.phone || 'Non renseigné'}`} 
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                          readOnly
                        />
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Localisation</label>
                      <input 
                        type="text" 
                        value={formData.location || 'Non renseignée'} 
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                        readOnly
                      />
                    </div>

                    <div className="pt-4">
                      <button 
                        type="button"
                        onClick={() => setIsModalOpen(true)}
                        className="bg-gradient-to-r from-purple-600 to-indigo-700 text-white px-6 py-2 rounded-lg hover:opacity-90 transition duration-300 font-medium"
                      >
                        Modifier les informations
                      </button>
                    </div>
                  </form>
                </div>
              )}

   {/* Orders */}
{/* Orders */}
{activeTab === 'orders' && (
  <div className="p-6">
    <div className="flex justify-between items-center mb-6">
      <h3 className="text-xl font-bold">Mes Commandes</h3>
      {orders.length > 3 && (
        <button className="text-purple-600 hover:text-purple-800 text-sm font-medium">
          Voir tout ({orders.length})
        </button>
      )}
    </div>
    
    {/* Détails de la commande sélectionnée */}
    {isOrderDetailVisible && selectedOrder && (
      <div className="mb-6 bg-white border border-purple-200 rounded-lg p-6 shadow-md order-detail-animation">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h4 className="text-lg font-bold text-purple-700">
              Détails de la commande #{selectedOrder.order_number || selectedOrder.id}
            </h4>
            <p className="text-gray-600 text-sm">
              Date: {new Date(selectedOrder.created_at).toLocaleDateString('fr-FR', {
                day: '2-digit',
                month: 'long',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })}
            </p>
          </div>
          <button 
            onClick={hideOrderDetails}
            className="text-gray-500 hover:text-gray-700"
            title="Fermer"
          >
            <i className="fas fa-times text-xl"></i>
          </button>
        </div>
        
        {/* Informations de la commande */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div className="bg-purple-50 p-3 rounded-lg">
            <p className="text-sm text-gray-600">Statut</p>
            <p className={`font-bold ${getStatusColor(selectedOrder.status)} px-2 py-1 rounded inline-block`}>
              {getStatusText(selectedOrder.status)}
            </p>
          </div>
          <div className="bg-purple-50 p-3 rounded-lg">
            <p className="text-sm text-gray-600">Total</p>
            <p className="font-bold text-lg text-purple-700">
              {parseFloat(selectedOrder.total_price || selectedOrder.total_amount || 0).toLocaleString('fr-FR')} FCFA
            </p>
          </div>
          <div className="bg-purple-50 p-3 rounded-lg">
            <p className="text-sm text-gray-600">Nombre d'articles</p>
            <p className="font-bold">
              {selectedOrder.items ? selectedOrder.items.length : 0} article(s)
            </p>
          </div>
        </div>
        
        {/* Liste des articles de la commande */}
        <div className="mt-6">
          <h5 className="font-bold mb-3 text-gray-700">Articles commandés</h5>
          <div className="space-y-4">
            {selectedOrder.items && selectedOrder.items.map((item, index) => (
              <div key={index} className="flex items-center border-b border-gray-100 pb-4">
                {item.listing?.images?.[0]?.image ? (
                  <img 
                    src={getImageUrl(item.listing.images[0].image)}
                    alt={item.listing.title}
                    className="w-20 h-20 object-cover rounded mr-4"
                    onError={(e) => {
                      e.target.src = 'https://via.placeholder.com/300';
                    }}
                  />
                ) : (
                  <div className="w-20 h-20 bg-gray-100 rounded flex items-center justify-center mr-4">
                    <i className="fas fa-box text-gray-400"></i>
                  </div>
                )}
                <div className="flex-1">
                  <h6 className="font-medium">{item.listing?.title || 'Produit'}</h6>
                  <div className="flex justify-between mt-1">
                    <div>
                      <span className="text-sm text-gray-600">Quantité: {item.quantity}</span>
                      <span className="mx-2 text-gray-400">•</span>
                      <span className="text-sm text-gray-600">
                        Prix unitaire: {parseFloat(item.price || 0).toLocaleString('fr-FR')} FCFA
                      </span>
                    </div>
                    <span className="font-bold text-purple-600">
                      Sous-total: {(parseFloat(item.price || 0) * item.quantity).toLocaleString('fr-FR')} FCFA
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        {/* Boutons d'action */}
       {/* Boutons d'action */}


{/* Boutons d'action - Icônes seulement sur mobile */}
<div className="mt-6 pt-4 border-t border-gray-200">
  <div className="flex flex-wrap justify-end gap-2">
    {/* Bouton Télécharger la facture */}
    <button 
      onClick={() => downloadInvoice(selectedOrder.id)}
      disabled={isDownloadingInvoice}
      className="px-3 py-2 md:px-4 md:py-2 border border-purple-600 text-purple-600 rounded-lg hover:bg-purple-50 transition flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
      title="Télécharger la facture"
    >
      {isDownloadingInvoice ? (
        <i className="fas fa-spinner fa-spin"></i>
      ) : (
        <>
          <i className="fas fa-download md:mr-2"></i>
          <span className="hidden md:inline">Télécharger la facture</span>
        </>
      )}
    </button>

    {/* Boutons conditionnels */}
    {selectedOrder?.status === 'confirmed' && selectedOrder.items?.length > 0 && (
      <>
        <button 
          onClick={() => openReviewModal(selectedOrder.items[0], 'seller')}
          className="px-3 py-2 md:px-4 md:py-2 border border-green-600 text-green-600 rounded-lg hover:bg-green-50 transition flex items-center"
          title="Noter le vendeur"
        >
          <i className="fas fa-star md:mr-2"></i>
          <span className="hidden md:inline">Noter le vendeur</span>
        </button>
        
        <button 
          onClick={() => openReviewModal(selectedOrder.items[0], 'product')}
          className="px-3 py-2 md:px-4 md:py-2 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg hover:opacity-90 transition flex items-center"
          title="Noter le produit"
        >
          <i className="fas fa-box md:mr-2"></i>
          <span className="hidden md:inline">Noter le produit</span>
        </button>
      </>
    )}

    {/* Bouton Suivre la livraison */}
    <button 
      onClick={() => navigate(`/tracking/${selectedOrder.id}`)}
      className="px-3 py-2 md:px-4 md:py-2 bg-gradient-to-r from-purple-600 to-indigo-700 text-white rounded-lg hover:opacity-90 transition flex items-center"
      title="Suivre la livraison"
    >
      <i className="fas fa-truck md:mr-2"></i>
      <span className="hidden md:inline">Suivre la livraison</span>
    </button>
  </div>
</div>
      </div>
    )}
    
    {isLoading ? (
      <div className="text-center py-8">
        <i className="fas fa-spinner fa-spin text-4xl text-purple-600 mb-4"></i>
        <p className="text-gray-500">Chargement des commandes...</p>
      </div>
    ) : orders.length > 0 ? (
      <div className="space-y-4">
        {orders.map((order) => {
          const firstItem = order.items && order.items.length > 0 ? order.items[0] : null;
          const itemCount = order.items ? order.items.length : 0;
          const itemImage = firstItem?.listing?.images?.[0]?.image || null;
          
          return (
            <div key={order.id} className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                <div className="flex items-center space-x-4 mb-4 md:mb-0">
                  {itemImage ? (
                    <img 
                      src={getImageUrl(itemImage)}
                      alt="Produit" 
                      className="w-16 h-16 object-cover rounded"
                      onError={(e) => {
                        e.target.src = 'https://via.placeholder.com/300';
                      }}
                    />
                  ) : (
                    <div className="w-16 h-16 bg-gray-100 rounded flex items-center justify-center">
                      <i className="fas fa-box-open text-gray-400"></i>
                    </div>
                  )}
                  <div>
                    <h4 className="font-medium">
                      {firstItem?.listing?.title || 'Commande'} 
                      {itemCount > 1 ? ` + ${itemCount - 1} autre(s) produit(s)` : ''}
                    </h4>
                    <p className="text-gray-500 text-sm">Commande #{order.order_number || order.id}</p>
                    <p className="text-gray-500 text-sm">
                      {new Date(order.created_at).toLocaleDateString('fr-FR', {
                        day: '2-digit',
                        month: 'long',
                        year: 'numeric'
                      })}
                    </p>
                  </div>
                </div>
                <div className="flex flex-col md:items-end">
                  <span className="font-bold text-lg">
                    {parseFloat(order.total_price || order.total_amount || 0).toLocaleString('fr-FR')} FCFA
                  </span>
                  <span className={`inline-block px-3 py-1 text-xs rounded-full ${getStatusColor(order.status)} mt-1 capitalize`}>
                    {getStatusText(order.status)}
                  </span>
                </div>
              </div>
              
              {/* Boutons d'action */}
              <div className="flex justify-end mt-4 pt-4 border-t border-gray-100 space-x-3">
                <button 
                  onClick={() => showOrderDetails(order)}
                  className="text-purple-600 hover:text-purple-800 text-sm font-medium flex items-center"
                >
                  <i className="fas fa-eye mr-1"></i> Voir les détails
                </button>
                <button 
                  onClick={() => {
                    // Dupliquer la commande
                    toast.info('Fonctionnalité de duplication à venir');
                  }}
                  className="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center"
                >
                  <i className="fas fa-copy mr-1"></i> Commander à nouveau
                </button>
                 {/* AJOUTEZ ICI le bouton Noter */}
                  {order.status === 'confirmed' && (
                    <button 
                      onClick={() => {
                        setSelectedOrder(order);
                        openReviewModal(order.items?.[0], 'product');
                      }}
                      className="text-orange-600 hover:text-orange-800 text-sm font-medium flex items-center"
                    >
                      <i className="fas fa-star mr-1"></i> Noter
                    </button>
                  )}
              </div>
            </div>
          );
        })}
      </div>
    ) : (
      <div className="text-center py-8">
        <i className="fas fa-shopping-bag text-4xl text-gray-300 mb-4"></i>
        <p className="text-gray-500">Vous n'avez pas encore passé de commande</p>
        <button 
          onClick={() => navigate('/shop')}
          className="mt-4 bg-gradient-to-r from-purple-600 to-indigo-700 text-white px-6 py-2 rounded-lg hover:opacity-90 transition duration-300 font-medium"
        >
          Découvrir la boutique
        </button>
      </div>
    )}
  </div>
)}


            </div>
          </div>
        </div>
      </div>

      {/* Footer - Masqué sur mobile */}
      <footer className="hidden md:block bg-gray-800 text-white py-12 mt-12">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-xl font-bold mb-4">E-Sugu</h3>
              <p className="text-gray-400">Votre boutique en ligne préférée pour les dernières tendances et produits de qualité.</p>
              <div className="flex space-x-4 mt-4">
                <a href="#" className="text-gray-400 hover:text-white"><i className="fab fa-facebook-f"></i></a>
                <a href="#" className="text-gray-400 hover:text-white"><i className="fab fa-twitter"></i></a>
                <a href="#" className="text-gray-400 hover:text-white"><i className="fab fa-instagram"></i></a>
                <a href="#" className="text-gray-400 hover:text-white"><i className="fab fa-pinterest"></i></a>
              </div>
            </div>
            <div>
              <h4 className="font-bold mb-4">Boutique</h4>
              <ul className="space-y-2">
                <li><a href="#" className="text-gray-400 hover:text-white">Nouveautés</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white">Meilleures ventes</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white">Soldes</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white">Collections</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white">Cadeaux</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">Aide</h4>
              <ul className="space-y-2">
                <li><a href="#" className="text-gray-400 hover:text-white">FAQ</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white">Livraison</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white">Retours</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white">Paiement sécurisé</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white">Contactez-nous</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">Newsletter</h4>
              <p className="text-gray-400 mb-4">Abonnez-vous pour recevoir nos offres spéciales et actualités.</p>
              <form className="flex">
                <input type="email" placeholder="Votre email" className="px-4 py-2 rounded-l-lg focus:outline-none text-gray-800 w-full" />
                <button type="submit" className="bg-gradient-to-r from-purple-600 to-indigo-700 px-4 py-2 rounded-r-lg font-medium">
                  <i className="fas fa-paper-plane"></i>
                </button>
              </form>
            </div>
          </div>
          <div className="border-t border-gray-700 mt-8 pt-8 text-center text-gray-400">
            <p>© {new Date().getFullYear()} E-Sugu. Tous droits réservés.</p>
          </div>
        </div>
      </footer>

      {/* MODALE D'ÉDITION */}
      <Modal
        isOpen={isModalOpen}
        onRequestClose={() => !isLoading && setIsModalOpen(false)}
        className="bg-white p-6 max-w-lg mx-auto mt-20 rounded-xl shadow-xl outline-none"
        overlayClassName="fixed inset-0 bg-black bg-opacity-30 flex justify-center items-start z-50"
      >
        <h2 className="text-xl font-bold mb-4">Modifier le profil</h2>
        <form onSubmit={handleUpdate} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Prénom</label>
              <input
                type="text"
                value={formData.first_name || ''}
                onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                disabled={isLoading}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nom</label>
              <input
                type="text"
                value={formData.last_name || ''}
                onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                disabled={isLoading}
              />
            </div>
          </div>
          
          <div className="flex space-x-4">
            <div className="w-1/3 relative">
              <label className="block text-sm font-medium text-gray-700 mb-1">Indicatif</label>
              <select
                value={formData.country_code || '+223'}
                onChange={(e) => setFormData({ ...formData, country_code: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                disabled={isLoading}
              >
                {COUNTRY_CHOICES.map((country) => (
                  <option key={country.code} value={country.code}>
                    {country.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="w-2/3 relative">
              <label className="block text-sm font-medium text-gray-700 mb-1">Téléphone</label>
              <input
                type="tel"
                value={formData.phone || ''}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                disabled={isLoading}
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Localisation</label>
            <input
              type="text"
              value={formData.location || ''}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
              disabled={isLoading}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Photo de profil</label>
            {file ? (
              <div className="mb-2 flex flex-col items-center">
                <img 
                  src={URL.createObjectURL(file)} 
                  alt="Preview" 
                  className="w-20 h-20 rounded-full object-cover mb-2"
                />
                <button
                  type="button"
                  onClick={() => setFile(null)}
                  className="text-sm text-red-600 hover:text-red-800"
                >
                  Supprimer
                </button>
              </div>
            ) : (
              <div className="mb-2 flex justify-center">
                <img 
                  src={getImageUrl(user?.avatar, 'avatar')}
                  alt="Current" 
                  className="w-20 h-20 rounded-full object-cover"
                />
              </div>
            )}
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  setFile(e.target.files[0]);
                }
              }}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent mt-2"
              disabled={isLoading}
            />
            <p className="text-xs text-gray-500 mt-1">Formats acceptés: JPG, PNG (max 2MB)</p>
          </div>
          
          <div className="flex justify-end pt-4 space-x-3">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
              disabled={isLoading}
            >
              Annuler
            </button>
            <button
              type="submit"
              className="bg-gradient-to-r from-purple-600 to-indigo-700 text-white px-4 py-2 rounded-lg hover:opacity-90 transition disabled:opacity-50"
              disabled={isLoading}
            >
              {isLoading ? 'Enregistrement...' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </Modal>
      <ChangePasswordModal 
  isOpen={isChangePasswordOpen}
  onClose={() => setIsChangePasswordOpen(false)}
/>

<DeleteAccountModal 
  isOpen={isDeleteAccountOpen}
  onClose={() => setIsDeleteAccountOpen(false)}
/>

      {/* Styles CSS pour line-clamp */}
      <style>
        {`
          .line-clamp-1 {
            overflow: hidden;
            display: -webkit-box;
            -webkit-box-orient: vertical;
            -webkit-line-clamp: 1;
          }
          .line-clamp-2 {
            overflow: hidden;
            display: -webkit-box;
            -webkit-box-orient: vertical;
            -webkit-line-clamp: 2;
          }
        `}
      </style>
            {/* Modale pour les avis */}
      <Modal
        isOpen={isReviewModalOpen}
        onRequestClose={() => !isSubmittingReview && setIsReviewModalOpen(false)}
        className="bg-white p-6 max-w-lg mx-auto mt-20 rounded-xl shadow-xl outline-none"
        overlayClassName="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-start z-50"
      >
        <h2 className="text-xl font-bold mb-4 flex items-center">
          <i className="fas fa-star text-yellow-500 mr-2"></i>
          {reviewData.reviewType === 'product' ? 'Donner votre avis sur le produit' : 'Évaluer le vendeur'}
        </h2>
        
        <div className="mb-6">
          {reviewData.reviewType === 'product' && selectedItemForReview?.listing && (
            <div className="flex items-center space-x-4 mb-4 p-3 bg-gray-50 rounded-lg">
              <img 
                src={getImageUrl(selectedItemForReview.listing.images?.[0]?.image)}
                alt={selectedItemForReview.listing.title}
                className="w-16 h-16 object-cover rounded"
              />
              <div>
                <h4 className="font-medium">{selectedItemForReview.listing.title}</h4>
                <p className="text-sm text-gray-600">Commande #{selectedItemForReview.orderId}</p>
              </div>
            </div>
          )}
          
          {reviewData.reviewType === 'seller' && selectedSellerForReview?.seller && (
            <div className="flex items-center space-x-4 mb-4 p-3 bg-gray-50 rounded-lg">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-xl">
                {selectedSellerForReview.seller.username?.[0]?.toUpperCase() || 'V'}
              </div>
              <div>
                <h4 className="font-medium">{selectedSellerForReview.seller.username || 'Vendeur'}</h4>
                <p className="text-sm text-gray-600">Vendeur de la commande</p>
              </div>
            </div>
          )}
        </div>

        {/* Système de notation par étoiles */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Note ({reviewData.rating}/5)
          </label>
          <div className="flex justify-center space-x-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setReviewData({ ...reviewData, rating: star })}
                onMouseEnter={() => setHoveredRating(star)}
                onMouseLeave={() => setHoveredRating(0)}
                className="text-4xl focus:outline-none transition-transform transform hover:scale-110"
                disabled={isSubmittingReview}
              >
                <i className={`fas fa-star ${
                  star <= (hoveredRating || reviewData.rating) 
                    ? 'text-yellow-500' 
                    : 'text-gray-300'
                }`}></i>
              </button>
            ))}
          </div>
          <div className="flex justify-between text-sm text-gray-500 mt-2">
            <span>Mauvais</span>
            <span>Excellent</span>
          </div>
        </div>

        {/* Zone de commentaire */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Votre commentaire
          </label>
          <textarea
            value={reviewData.comment}
            onChange={(e) => setReviewData({ ...reviewData, comment: e.target.value })}
            placeholder={`Partagez votre expérience avec ${reviewData.reviewType === 'product' ? 'ce produit' : 'ce vendeur'}...`}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent resize-none h-32"
            disabled={isSubmittingReview}
          />
          <p className="text-xs text-gray-500 mt-1">
            {reviewData.comment.length}/500 caractères (minimum 5)
          </p>
        </div>

        {/* Conseils pour un bon avis */}
        <div className="mb-6 p-4 bg-blue-50 rounded-lg">
          <p className="text-sm text-blue-700 flex items-center">
            <i className="fas fa-lightbulb mr-2"></i>
            <strong>Conseils pour un bon avis :</strong>
          </p>
          <ul className="text-xs text-blue-600 mt-1 space-y-1">
            <li>• Décrivez la qualité du produit/du service</li>
            <li>• Mentionnez la communication avec le vendeur</li>
            <li>• Parlez du délai de livraison</li>
            <li>• Soyez constructif et honnête</li>
          </ul>
        </div>

        {/* Boutons d'action */}
        <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
          <button
            type="button"
            onClick={() => setIsReviewModalOpen(false)}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
            disabled={isSubmittingReview}
          >
            Annuler
          </button>
          <button
            type="button"
            onClick={handleReviewSubmit}
            className="px-6 py-2 bg-gradient-to-r from-yellow-500 to-orange-500 text-white rounded-lg hover:opacity-90 transition disabled:opacity-50 flex items-center"
            disabled={isSubmittingReview}
          >
            {isSubmittingReview ? (
              <>
                <i className="fas fa-spinner fa-spin mr-2"></i>
                Publication...
              </>
            ) : (
              <>
                <i className="fas fa-paper-plane mr-2"></i>
                Publier l'avis
              </>
            )}
          </button>
        </div>
      </Modal>
    </div>
  );
};

export default Profile;