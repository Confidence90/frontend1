import React, { useState, useEffect } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { 
  Package, 
  FolderOpen, 
  Plus, 
  Target, 
  Megaphone, 
  FileText, 
  Store, 
  User, 
  Settings, 
  LogOut, 
  ChevronDown, 
  ChevronRight,
  Home,
  Menu,
  X
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { API_BASE_URL } from '@/config/api';

const VendorSidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [expandedSections, setExpandedSections] = useState(['products']);
  const [vendorData, setVendorData] = useState(null);
  const [vendorProfile, setVendorProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [setupCompleted, setSetupCompleted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(()=> {
    setMounted(true);
  return() => setMounted(false);
  }, []); 


  // 🔥 Vérifier le statut du setup vendeur
  useEffect(() => {
    const checkVendorSetup = async () => {
      try {
        const token = localStorage.getItem('access_token');
        if (!token) {
          console.warn('Aucun token trouvé');
          setSetupCompleted(false);
          setLoading(false);
          return;
        }
        console.log('🔍Vérification du profil du fournisseur avec un jeton :', token.substring(0, 20) + '...');

        // Vérifier si le profil vendeur existe
        const profileResponse = await fetch(`${API_BASE_URL}/api/users/vendor/profile/`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (profileResponse.ok) {
          const profileData = await profileResponse.json();
          setVendorProfile(profileData);
          setSetupCompleted(profileData.is_completed || false);
        } 
        else if (profileResponse.status === 401) {
          console.warn('Token expiré ou invalide');
          localStorage.removeItem('access_token');
          setSetupCompleted(false);
        } else {
          setSetupCompleted(false);
        }
      } catch (error) {
        console.error('Erreur vérification setup:', error);
        setSetupCompleted(false);
      }finally{
        setLoading(false);
      }

    };

    checkVendorSetup();
  }, [location]);

  // 🔥 Récupérer les données de base de l'utilisateur
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const token = localStorage.getItem('access_token');
        const response = await fetch(`${API_BASE_URL}/api/users/profile/`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          credentials: 'include' 
        });
        console.log('📡 Response status:', response.status);

        if (response.ok) {
      const profileData = await response.json();
      console.log('✅ Vendor profile data:', profileData);
      setVendorProfile(profileData);
      setSetupCompleted(profileData.is_completed || false);
    } 
      } catch (error) {
        console.error('Erreur récupération données utilisateur:', error);
      } 
    };

    fetchUserData();
  }, []);

  const toggleSection = (section) => {
    setExpandedSections(prev => 
      prev.includes(section) 
        ? prev.filter(s => s !== section)
        : [...prev, section]
    );
  };

  const menuItems = [
    {
      id: 'orders',
      label: 'Commandes',
      icon: Package,
      path: '/vendor/orders',
    },
    {
      id: 'products',
      label: 'Produits',
      icon: FolderOpen,
      subItems: [
        { label: 'Gérer vos produits', path: '/vendor/products' },
        { label: 'Ajouter des produits', path: '/vendor/products/add' },
      ]
    },
    {
      id: 'shipping',
      label: 'Expédié par E-Sugu (FBJ)',
      icon: Package,
      subItems: [
        { label: 'Demandes de consignation', path: '/vendor/shipping/consignment' },
        { label: 'Demandes de retours', path: '/vendor/shipping/returns' },
        { label: 'Inventaire', path: '/vendor/shipping/inventory', badge: 'NOUVEAU' },
      ]
    },
    {
      id: 'promotions',
      label: 'Promotions',
      icon: Target,
      path: '/vendor/promotions',
    },
    {
      id: 'marketing',
      label: 'Promouvoir vos produits',
      icon: Megaphone,
      path: '/vendor/marketing',
    },
    {
      id: 'statements',
      label: 'Relevés de compte',
      icon: FileText,
      path: '/vendor/statements',
    },
  ];

  const isActive = (path) => location.pathname === path;
  const isParentActive = (subItems) => 
    subItems?.some(item => location.pathname === item.path);

  // 🔥 Fonction de déconnexion
  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('pending_seller_data');
    window.location.href = '/login';
  };

  // 🔥 Récupérer le nom d'affichage
  const getDisplayName = () => {
    if (vendorProfile?.contact_name) return vendorProfile.contact_name;
    if (vendorData) return `${vendorData.first_name} ${vendorData.last_name}`.trim();
    return 'E-sugu';
  };

  // 🔥 Récupérer l'email d'affichage
  const getDisplayEmail = () => {
    if (vendorData?.email) return vendorData.email;
    return 'Chargement...';
  };

  // 🔥 Récupérer le nom de la boutique
  const getShopName = () => {
    if (vendorProfile?.shop_name) return vendorProfile.shop_name;
    if (vendorData?.first_name) return `${vendorData.first_name} Boutique`;
    return 'Ma Boutique';
  };

  // 🔥 Rediriger vers la page de setup
  const handleSetupClick = () => {
    navigate('/vendor/setup');
    setMobileMenuOpen(false);
  };

  // 🔥 Navigation mobile
  const handleMobileNavClick = (path) => {
    navigate(path);
    setMobileMenuOpen(false);
  };

  // 🔥 Rendu du contenu de la sidebar (utilisé pour desktop et mobile)
  const renderSidebarContent = (isMobile = false) => (
    <>
      {/* Logo Section */}
      <div className="flex items-center gap-3 p-4 lg:p-6 border-b border-border">
        <div className="w-8 h-8 lg:w-10 lg:h-10 bg-gradient-primary rounded-lg flex items-center justify-center text-primary-foreground font-bold text-base lg:text-lg">
          VC
        </div>
        <span className="font-bold text-base lg:text-lg text-foreground">VENDOR CENTER</span>
        {isMobile && (
          <button 
            onClick={() => setMobileMenuOpen(false)}
            className="ml-auto p-1 rounded-md hover:bg-secondary lg:hidden"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Badge de setup */}
      {!setupCompleted && (
        <div className="bg-warning/20 border border-warning mx-3 lg:mx-4 mt-3 lg:mt-4 p-2 lg:p-3 rounded-lg">
          <p className="text-warning-foreground text-xs lg:text-sm text-center">
            ⚠️ Complétez votre profil vendeur
          </p>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 p-3 lg:p-4 space-y-1 lg:space-y-2 overflow-y-auto">
        {!setupCompleted && (
          <button
            onClick={handleSetupClick}
            className="flex items-center gap-2 lg:gap-3 p-2 lg:p-3 rounded-lg transition-smooth border-2 border-warning bg-warning/20 text-warning-foreground hover:bg-warning hover:text-warning-foreground w-full text-sm lg:text-base"
          >
            <Settings className="w-4 h-4 lg:w-5 lg:h-5" />
            <span className="font-medium">Compléter mon profil</span>
          </button>
        )}

        {menuItems.map((item) => (
          <div key={item.id}>
            {item.subItems ? (
              <div>
                <button
                  onClick={() => toggleSection(item.id)}
                  className={`w-full flex items-center justify-between p-2 lg:p-3 rounded-lg transition-smooth hover:bg-secondary text-sm lg:text-base ${
                    isParentActive(item.subItems) ? 'bg-secondary text-primary' : 'text-muted-foreground'
                  }`}
                >
                  <div className="flex items-center gap-2 lg:gap-3">
                    <item.icon className="w-4 h-4 lg:w-5 lg:h-5" />
                    <span className="font-medium">{item.label}</span>
                  </div>
                  {expandedSections.includes(item.id) ? (
                    <ChevronDown className="w-4 h-4" />
                  ) : (
                    <ChevronRight className="w-4 h-4" />
                  )}
                </button>
                {expandedSections.includes(item.id) && (
                  <div className="ml-6 lg:ml-8 mt-1 lg:mt-2 space-y-1">
                    {item.subItems.map((subItem) => (
                      <NavLink
                        key={subItem.path}
                        to={subItem.path}
                        onClick={() => setMobileMenuOpen(false)}
                        className={({ isActive }) =>
                          `flex items-center justify-between p-1 lg:p-2 rounded-md transition-smooth text-xs lg:text-sm ${
                            isActive
                              ? 'bg-primary text-primary-foreground'
                              : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                          }`
                        }
                      >
                        <span>{subItem.label}</span>
                        {subItem.badge && (
                          <span className="px-1 lg:px-2 py-0.5 lg:py-1 text-xs bg-success text-success-foreground rounded-full">
                            {subItem.badge}
                          </span>
                        )}
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <NavLink
                to={item.path}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2 lg:gap-3 p-2 lg:p-3 rounded-lg transition-smooth text-sm lg:text-base ${
                    isActive
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                  }`
                }
              >
                <item.icon className="w-4 h-4 lg:w-5 lg:h-5" />
                <span className="font-medium">{item.label}</span>
              </NavLink>
            )}
          </div>
        ))}
      </nav>

      {/* Bottom Section */}
      <div className="p-3 lg:p-4 border-t border-border space-y-3 lg:space-y-4">
        <Button className="w-full bg-gradient-primary hover:opacity-90 text-sm lg:text-base">
          <Store className="w-4 h-4 mr-2" />
          {loading ? 'Chargement...' : getShopName()}
        </Button>
        
        <div className="flex items-center gap-2 lg:gap-3 p-2 lg:p-3 bg-secondary rounded-lg">
          <div className="w-6 h-6 lg:w-8 lg:h-8 bg-primary rounded-full flex items-center justify-center">
            <User className="w-3 h-3 lg:w-4 lg:h-4 text-primary-foreground" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs lg:text-sm font-medium text-foreground truncate">
              {loading ? 'Chargement...' : getDisplayName()}
            </p>
            <p className="text-xs text-muted-foreground truncate">
              {loading ? 'Chargement...' : getDisplayEmail()}
            </p>
          </div>
          <ChevronDown className="w-4 h-4 text-muted-foreground flex-shrink-0" />
        </div>

        <div className="space-y-1 lg:space-y-2">
          <NavLink
            to="/vendor/settings"
            onClick={() => setMobileMenuOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-2 lg:gap-3 p-1 lg:p-2 rounded-md transition-smooth text-xs lg:text-sm ${
                isActive
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
              }`
            }
          >
            <Settings className="w-4 h-4" />
            <span>Paramètres</span>
          </NavLink>
          
          <button className="flex items-center gap-2 lg:gap-3 p-1 lg:p-2 rounded-md transition-smooth text-xs lg:text-sm text-muted-foreground hover:bg-secondary hover:text-foreground w-full">
            <span className="text-xs">💬</span>
            <span>Donnez-nous votre avis !</span>
          </button>
          
          <button 
            onClick={handleLogout}
            className="flex items-center gap-2 lg:gap-3 p-1 lg:p-2 rounded-md transition-smooth text-xs lg:text-sm text-muted-foreground hover:bg-destructive hover:text-destructive-foreground w-full"
          >
            <LogOut className="w-4 h-4" />
            <span>Se déconnecter</span>
          </button>
        </div>
      </div>
    </>
  );

  // Éviter le rendu côté serveur
  if (!mounted) {
    return (
      <aside className="hidden lg:flex lg:flex-col lg:w-72 bg-card border-r border-border h-screen sticky top-0">
        <div className="p-6">Chargement...</div>
      </aside>
    );
  }

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-72 bg-card border-r border-border h-screen sticky top-0">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Bottom Navigation */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-card border-t border-border px-2 py-1 z-50">
        <div className="flex items-center justify-around">
          <NavLink
            to="/vendor"
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 p-1 transition-smooth min-w-0 flex-1 ${
                isActive ? 'text-primary' : 'text-muted-foreground'
              }`
            }
          >
            <Home className="w-5 h-5" />
            <span className="text-[10px] truncate">Dashboard</span>
          </NavLink>
          
          <NavLink
            to="/vendor/orders"
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 p-1 transition-smooth min-w-0 flex-1 ${
                isActive ? 'text-primary' : 'text-muted-foreground'
              }`
            }
          >
            <Package className="w-5 h-5" />
            <span className="text-[10px] truncate">Commandes</span>
          </NavLink>
          
          <NavLink
            to="/vendor/products"
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 p-1 transition-smooth min-w-0 flex-1 ${
                isActive ? 'text-primary' : 'text-muted-foreground'
              }`
            }
          >
            <FolderOpen className="w-5 h-5" />
            <span className="text-[10px] truncate">Produits</span>
          </NavLink>
          
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild>
              <button className={`flex flex-col items-center gap-0.5 p-1 transition-smooth min-w-0 flex-1 ${
                mobileMenuOpen ? 'text-primary' : 'text-muted-foreground'
              }`}>
                <Menu className="w-5 h-5" />
                <span className="text-[10px] truncate">Menu</span>
              </button>
            </SheetTrigger>
            <SheetContent side="left" className="w-80 p-0 overflow-y-auto">
              {renderSidebarContent(true)}
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </>
  );
};

export default VendorSidebar;