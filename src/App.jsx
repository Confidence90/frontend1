import './App.css';
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import 'react-toastify/dist/ReactToastify.css';
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import PrivateRoute from './assets/composant/PrivateRoute';
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { loadStripe } from '@stripe/stripe-js';
import { Elements } from '@stripe/react-stripe-js';
import React from 'react';

const stripePromise = loadStripe('pk_test_51RGQ0tQPiTasEOUod0WgltXiSJ5jeLbiCN6xocqzjLWoJM3QuOfXZoSDiNZQlxdsIwdmjUvDMzXrBPO7AMPLfys500G6H0eUoW');

// Imports des composants
import Index from "./pages/Index";
import Vendor from "./pages/Vendor";
import Immobilier from "./pages/Immobilier";
import Electronique from "./pages/Electronique";
import CategoryGrid from './components/CategoryGrid';
import Véhicule from "./pages/Véhicule";
import Mode from "./pages/Mode";
import ForgetPassword from './assets/composant/ForgetPassword'; 
import Sports from "./pages/Sports";
import NotFound from "./pages/NotFound";
import Discussion from './pages/Discussion';
import Profile from './assets/composant/Profile';
import Signup from './assets/composant/Signup';
import Login from './assets/composant/Login';
import Enfants from './pages/Enfants';
import Sante from './pages/Sante';
import Annonces from './pages/Annonces';    
import Emplois from './pages/Emplois';
import Apprentissage from './pages/Apprentissage';
import Service from './pages/Service';
import Alimentation from './pages/Alimentation';
import PropertyDetails from './pages/PropertyDetails';
import Animaux from './pages/Animaux';
import VerifyEmail from './assets/composant/VerifyEmail';
import ResetPassword from './assets/composant/ResetPassword';
import PublierAnnonce from './pages/PublierAnnonce';
import AddAddress from './pages/AddAddress';   
import SelectAddress from './pages/SelectAddress'; 
import SelectPaymentMethod from './pages/SelectPaymentMethod';
import SelectDeliveryMethod from './pages/SelectDeliveryMethod';
import PaymentSuccess from './pages/PaymentSuccess';

import PaymentProcess from './pages/PaymentProcess';
import VendorLayout from "./components/vendor/VendorLayout";
import VendorDashboard from "./pages/vendor/VendorDashboard";
import VendorSetup from "./pages/vendor/VendorSetup";
import PublishProduct from "./pages/vendor/PublishProduct";
import ErrorBoundary from './components/ErrorBoundary';
import { AuthProvider , useAuth} from './context/AuthContext';
import { useAuthPersist } from './hooks/useAuthPersist';

const queryClient = new QueryClient();

function App() {
    const { isAuthenticated, user } = useAuthPersist();
  
  React.useEffect(() => {
    console.log('🔄 App.js - Auth state:', { isAuthenticated, user });
  }, [isAuthenticated, user]);
return (
  <AuthProvider>
    
<QueryClientProvider client={queryClient}>
<TooltipProvider>
<Toaster />
<Sonner />
<div className='App'>
<Router>
<ToastContainer 
position="top-right"
autoClose={5000}
hideProgressBar={false}
newestOnTop={false}
closeOnClick
rtl={false}
pauseOnFocusLoss
draggable
pauseOnHover
/>
<ErrorBoundary>
<Elements stripe={stripePromise}>
<Routes>
{/* Routes publiques */}
<Route path="/" element={< Index />} />
<Route path="/reset-password" element={<ResetPassword />} />
<Route path="/register" element={<Signup />} />
<Route path="/login" element={<Login />} />
<Route path="/otp/verify" element={<VerifyEmail />} />
<Route path="/forget-password" element={<ForgetPassword />} />
<Route path="/auth/callback" element={<Signup />} />
<Route path="/auth/callback/:provider" element={<Signup />} />
<Route path="/immobilier" element={<Immobilier />} />
<Route path="/electronique" element={<Electronique />} />
<Route path="/vehicules" element={<Véhicule />} />
<Route path="/mode" element={<Mode />} />
<Route path="/alimentation" element={<Alimentation />} />
<Route path="/details/:id" element={<PropertyDetails />} />
<Route path="/animaux" element={<Animaux />} />
<Route path="/sports" element={<Sports />} />
<Route path="/enfants" element={<Enfants />} />
<Route path="/annonces" element={<Annonces />} />
<Route path="/discussion/:propertyId" element={<Discussion />} />
<Route path="/sante" element={<Sante />} />
<Route path="/emplois" element={<Emplois />} />
<Route path="/apprentissage" element={<Apprentissage />} />
<Route path="/service" element={<Service />} />
<Route path="/publier" element={<PublierAnnonce />} />
<Route path="/add-address" element={<AddAddress />} />
<Route path="/payment-process" element={<PaymentProcess/>} />
<Route path="/payment-success" element={<PaymentSuccess/>} />

<Route path="/select-address" element={<SelectAddress />} />
<Route path="/select-delivery" element={<SelectDeliveryMethod />} />
<Route path="/select-payment" element={<SelectPaymentMethod />} />



<Route path="/categories" element={<CategoryGrid />} />

<Route path="/vendor-v" element={< Vendor />} />
<Route path="/vendor" element={
<PrivateRoute>
<VendorLayout>
<VendorDashboard />
</VendorLayout>
</PrivateRoute>
} />
<Route path="/vendor/setup" element={
<PrivateRoute>
<VendorLayout>
<VendorSetup />
</VendorLayout>
</PrivateRoute>
} />
<Route path="/vendor/publish" element={
<PrivateRoute>
<VendorLayout>
<PublishProduct />
</VendorLayout>
</PrivateRoute>
} />
<Route path="/vendor/orders" element={
<PrivateRoute>
<VendorLayout>
<div className="p-6"><h1 className="text-2xl font-bold">Gestion des commandes</h1></div>
</VendorLayout>
</PrivateRoute>
} />
<Route path="/vendor/products" element={
<PrivateRoute>
<VendorLayout>
<div className="p-6"><h1 className="text-2xl font-bold">Gérer vos produits</h1></div>
</VendorLayout>
</PrivateRoute>
} />
<Route path="/vendor/products/add" element={
<PrivateRoute>
<VendorLayout>
<PublishProduct />
</VendorLayout>
</PrivateRoute>
} />

{/* Route protégée */}
<Route path="/profile" element={
<PrivateRoute>
<Profile />
</PrivateRoute>
} />



{/* Gestion des erreurs 404 */}
<Route path="*" element={<NotFound />} />
</Routes>
</Elements>
</ErrorBoundary>
</Router>
</div>
</TooltipProvider>
</QueryClientProvider>
</AuthProvider>
);
}

export default App;
