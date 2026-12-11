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
  reviewsService
} from '../../services/apiService';

import SelectAddress from '../../pages/SelectAddress';
import AddAddress from '../../pages/AddAddress';
import SelectDeliveryMethod from '../../pages/SelectDeliveryMethod';
import PaymentProcess from '../../pages/PaymentProcess';
import { getImageUrl, getStatusText } from '@/components/profile/helpers';
import CartTab from '@/components/profile/CartTab';
import DesktopSidebar from '@/components/profile/DesktopSidebar';
import EditProfileModal from '@/components/profile/EditProfileModal';
import MessagesTab from '@/components/profile/MessagesTab';
import MobileSidebar from '@/components/profile/MobileSidebar';
import OrdersTab from '@/components/profile/OrdersTab';
import ProfileFooter from '@/components/profile/ProfileFooter';
import ProfileInfoTab from '@/components/profile/ProfileInfoTab';
import ReviewModal from '@/components/profile/ReviewModal';
import SettingsTab from '@/components/profile/SettingsTab';
import WishlistTab from '@/components/profile/WishlistTab';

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
      
      await authService.deactivateAccount({ password });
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
        await finalizeOrder();
        return;
      }

      if (paymentResult.id && paymentResult.status === 'succeeded') {
        console.log('✅ Paiement Stripe réussi, confirmation en cours...');
        await finalizeOrder();
        return;
      }
      
    } catch (error) {
      console.error('❌ Erreur traitement paiement:', error);
      toast.error(`Erreur de paiement: ${error.message}`);
    }
  };

  const finalizeOrder = async () => {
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

  if (checkoutStep) {
    return (
      <div className="bg-gray-50 min-h-screen">
        {checkoutStep === 'add-address' && (
          <AddAddress 
            onNext={() => {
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
          <DesktopSidebar
            activeTab={activeTab}
            calculateTotalExpenses={calculateTotalExpenses}
            cartItems={cartItems}
            discussions={discussions}
            favoriteListings={favoriteListings}
            orders={orders}
            setActiveTab={setActiveTab}
            setIsModalOpen={setIsModalOpen}
            setSearchParams={setSearchParams}
            user={user}
          />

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
  <MobileSidebar
    activeTab={activeTab}
    cartItems={cartItems}
    discussions={discussions}
    setActiveTab={setActiveTab}
    setIsMobileSidebarOpen={setIsMobileSidebarOpen}
    setIsModalOpen={setIsModalOpen}
    setSearchParams={setSearchParams}
    user={user}
  />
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
                <CartTab
                  calculateCartTotal={calculateCartTotal}
                  cartItems={cartItems}
                  fetchCartItems={fetchCartItems}
                  isLoadingCart={isLoadingCart}
                  isUpdatingCart={isUpdatingCart}
                  removeFromCart={removeFromCart}
                  startCheckout={startCheckout}
                  updateCartQuantity={updateCartQuantity}
                />
              )}

              {/* Wishlist */}
              {activeTab === 'wishlist' && (
                <WishlistTab
                  favoriteListings={favoriteListings}
                  fetchFavoriteListings={fetchFavoriteListings}
                  handleRemoveFavorite={handleRemoveFavorite}
                  isLoadingFavorites={isLoadingFavorites}
                />
              )}

              {/* Messages */}
              {activeTab === 'messages' && (
                <MessagesTab
                  discussions={discussions}
                  fetchMessages={fetchMessages}
                  isLoadingDiscussions={isLoadingDiscussions}
                  isLoadingMessages={isLoadingMessages}
                  messages={messages}
                  messagesEndRef={messagesEndRef}
                  newMessage={newMessage}
                  selectedDiscussion={selectedDiscussion}
                  sendMessage={sendMessage}
                  setNewMessage={setNewMessage}
                  setSelectedDiscussion={setSelectedDiscussion}
                  user={user}
                />
              )}

              {/* Settings */}
              {activeTab === 'settings' && (
  <SettingsTab
    handleDeactivateAccount={handleDeactivateAccount}
    setIsChangePasswordOpen={setIsChangePasswordOpen}
    setIsDeleteAccountOpen={setIsDeleteAccountOpen}
  />
)}


              {/* Profile */}
              {activeTab === 'profile' && (
                <ProfileInfoTab
                  formData={formData}
                  setIsModalOpen={setIsModalOpen}
                />
              )}

   {/* Orders */}
{/* Orders */}
{activeTab === 'orders' && (
  <OrdersTab
    downloadInvoice={downloadInvoice}
    hideOrderDetails={hideOrderDetails}
    isDownloadingInvoice={isDownloadingInvoice}
    isLoading={isLoading}
    isOrderDetailVisible={isOrderDetailVisible}
    openReviewModal={openReviewModal}
    orders={orders}
    selectedOrder={selectedOrder}
    setSelectedOrder={setSelectedOrder}
    showOrderDetails={showOrderDetails}
  />
)}


            </div>
          </div>
        </div>
      </div>

      {/* Footer - Masqué sur mobile */}
      <ProfileFooter />

      {/* MODALE D'ÉDITION */}
      <EditProfileModal
        file={file}
        formData={formData}
        handleUpdate={handleUpdate}
        isLoading={isLoading}
        isModalOpen={isModalOpen}
        setFile={setFile}
        setFormData={setFormData}
        setIsModalOpen={setIsModalOpen}
        user={user}
      />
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
      <ReviewModal
        handleReviewSubmit={handleReviewSubmit}
        hoveredRating={hoveredRating}
        isReviewModalOpen={isReviewModalOpen}
        isSubmittingReview={isSubmittingReview}
        reviewData={reviewData}
        selectedItemForReview={selectedItemForReview}
        selectedSellerForReview={selectedSellerForReview}
        setHoveredRating={setHoveredRating}
        setIsReviewModalOpen={setIsReviewModalOpen}
        setReviewData={setReviewData}
      />
    </div>
  );
};

export default Profile;