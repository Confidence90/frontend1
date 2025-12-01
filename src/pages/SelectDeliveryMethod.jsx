import React, { useState, useEffect, useRef } from 'react';
import { toast } from 'react-toastify';

const SelectDeliveryMethod = ({ onNext, onBack, selectedAddress }) => {
  // TOUS LES HOOKS DOIVENT ÊTRE ICI, DANS LE CORPS DU COMPOSANT
  const [selectedMethod, setSelectedMethod] = useState(null);
  const [deliveryMethods, setDeliveryMethods] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [map, setMap] = useState(null);
  const [marker, setMarker] = useState(null);
  const [userLocation, setUserLocation] = useState(null);
  const [mapsLoaded, setMapsLoaded] = useState(false);
  const [isMapLoaded, setIsMapLoaded] = useState(false); // AJOUTEZ ICI
  const mapRef = useRef(null);

  const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

  // Calculer les frais de livraison basés sur la région
  const calculateDeliveryFees = (region) => {
    const isBamako = region?.toLowerCase().includes('bamako');
    
    if (isBamako) {
      return [
        {
          id: 1,
          name: "Livraison Standard Bamako",
          description: "Livraison à domicile dans Bamako",
          deliveryTime: "24-48 heures",
          price: "1 000 FCFA",
          originalPrice: "1 500 FCFA",
          icon: "fas fa-truck",
          features: ["Livraison à domicile", "Délai 1-2 jours", "Suivi de commande"],
          type: "standard"
        },
        {
          id: 2,
          name: "Livraison Express Bamako",
          description: "Livraison express dans Bamako",
          deliveryTime: "4-8 heures",
          price: "2 000 FCFA",
          originalPrice: "2 500 FCFA",
          icon: "fas fa-shipping-fast",
          features: ["Livraison express", "Délai 4-8h", "Suivi en temps réel", "Livraison prioritaire"],
          type: "express"
        },
        {
          id: 3,
          name: "Point Relais",
          description: "Retrait dans un point de collecte partenaire",
          deliveryTime: "2-3 jours ouvrables",
          price: "Gratuit",
          icon: "fas fa-store",
          features: ["Gratuit", "Plus de 50 points à Bamako", "Horaires flexibles", "Retrait sécurisé"],
          type: "relay"
        }
      ];
    } else {
      return [
        {
          id: 1,
          name: "Livraison Régionale Standard",
          description: "Livraison vers les autres régions du Mali",
          deliveryTime: "3-5 jours ouvrables",
          price: "À discuter",
          icon: "fas fa-truck",
          features: ["Livraison inter-régionale", "Délai 3-5 jours", "Sur devis"],
          type: "regional_standard"
        },
        {
          id: 2,
          name: "Livraison Régionale Express",
          description: "Livraison express vers les autres régions",
          deliveryTime: "2-3 jours ouvrables",
          price: "À discuter",
          icon: "fas fa-shipping-fast",
          features: ["Express inter-régional", "Délai 2-3 jours", "Sur devis", "Suivi avancé"],
          type: "regional_express"
        }
      ];
    }
  };
  // Ajoutez cette fonction utilitaire dans un fichier séparé ou en haut du composant
const loadGoogleMapsAsync = () => {
  return new Promise((resolve, reject) => {
    if (window.google && window.google.maps) {
      resolve();
      return;
    }

    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${import.meta.env.VITE_GOOGLE_MAPS_API_KEY}&libraries=places`;
    script.async = true;
    script.defer = true;
    
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Erreur chargement Google Maps'));
    
    document.head.appendChild(script);
  });
};

// Puis dans votre composant, chargez la carte en arrière-plan sans attendre
useEffect(() => {
  // Charger la carte en arrière-plan sans bloquer l'interface
  loadGoogleMapsAsync().catch(console.error);
}, []);

  // Initialiser Google Maps
  const initMap = () => {
    if (!window.google || !window.google.maps || !window.google.maps.Geocoder) {
      console.error("Google Maps API non encore disponible");
      return;
    }
    
    console.log('Google Maps API chargée avec succès');
    
    if (!selectedAddress) {
      console.error("Adresse de livraison manquante");
      return;
    }

    try {
      const geocoder = new window.google.maps.Geocoder();
      geocoder.geocode(
        { address: `${selectedAddress.address_line1}, ${selectedAddress.city}, Mali` },
        (results, status) => {
          if (status === 'OK' && results[0]) {
            const location = results[0].geometry.location;
            
            const mapOptions = {
              zoom: 15,
              center: location,
              mapTypeControl: false,
              streetViewControl: false,
              fullscreenControl: true,
              styles: [
                {
                  featureType: "poi",
                  elementType: "labels",
                  stylers: [{ visibility: "off" }]
                }
              ]
            };

            const newMap = new window.google.maps.Map(mapRef.current, mapOptions);
            
            const newMarker = new window.google.maps.Marker({
              position: location,
              map: newMap,
              title: selectedAddress.address_line1,
              animation: window.google.maps.Animation.DROP
            });

            const infowindow = new window.google.maps.InfoWindow({
              content: `
                <div class="p-2">
                  <h3 class="font-semibold text-gray-900">${selectedAddress.first_name} ${selectedAddress.last_name}</h3>
                  <p class="text-sm text-gray-600">${selectedAddress.address_line1}</p>
                  ${selectedAddress.address_line2 ? `<p class="text-sm text-gray-600">${selectedAddress.address_line2}</p>` : ''}
                  <p class="text-sm text-gray-600">${selectedAddress.city}, ${selectedAddress.region}</p>
                </div>
              `
            });

            newMarker.addListener('click', () => {
              infowindow.open(newMap, newMarker);
            });

            setMap(newMap);
            setMarker(newMarker);
            setUserLocation(location);
          } else {
            console.error('Erreur géocodage:', status);
            // Fallback: utiliser les coordonnées par défaut de Bamako
            const defaultLocation = new window.google.maps.LatLng(12.6392, -8.0029);
            const mapOptions = {
              zoom: 12,
              center: defaultLocation,
              mapTypeControl: false,
            };
            const newMap = new window.google.maps.Map(mapRef.current, mapOptions);
            setMap(newMap);
          }
        }
      );
    } catch (error) {
      console.error('Erreur initialisation Google Maps:', error);
    }
  };

  // Vérifier si Google Maps est chargé
  useEffect(() => {
    const checkGoogleMaps = () => {
      if (window.google && window.google.maps) {
        setIsMapLoaded(true);
        initMap();
      } else {
        // Réessayer après un délai
        setTimeout(checkGoogleMaps, 500);
      }
    };

    checkGoogleMaps();
  }, []);

  // Charger Google Maps API
  useEffect(() => {
    if (!selectedAddress) return;

    const loadGoogleMaps = async () => {
      // Vérifier si l'API est déjà chargée
      if (window.google) {
        setMapsLoaded(true);
        initMap();
        return;
      }

      // Vérifier si la clé API est disponible
      if (!GOOGLE_MAPS_API_KEY) {
        console.error('Clé API Google Maps manquante');
        toast.error('Configuration carte indisponible');
        return;
      }

      try {
        // Charger le script Google Maps
        const script = document.createElement('script');
        script.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_MAPS_API_KEY}&libraries=places`;
        script.async = true;
        script.defer = true;
        
        script.onload = () => {
          const interval = setInterval(() => {
            if (window.google && window.google.maps && window.google.maps.Geocoder) {
              clearInterval(interval);
              setMapsLoaded(true);
              initMap();
            }
          }, 200);
        };

        script.onerror = () => {
          console.error('Erreur chargement Google Maps');
          toast.error('Erreur lors du chargement de la carte');
        };

        document.head.appendChild(script);
      } catch (error) {
        console.error('Erreur:', error);
        toast.error('Erreur configuration carte');
      }
    };

    loadGoogleMaps();

    return () => {
      if (marker) {
        marker.setMap(null);
      }
    };
  }, [selectedAddress, GOOGLE_MAPS_API_KEY]);

  // Calculer les méthodes de livraison disponibles
  useEffect(() => {
    if (selectedAddress) {
      const methods = calculateDeliveryFees(selectedAddress.region);
      setDeliveryMethods(methods);
      
      const standardMethod = methods.find(method => method.type === 'standard') || methods[0];
      if (standardMethod) {
        setSelectedMethod(standardMethod);
      }
      
      setIsLoading(false);
    }
  }, [selectedAddress]);

  const handleMethodSelect = (method) => {
    setSelectedMethod(method);
  };

  const isBamako = selectedAddress?.region?.toLowerCase().includes('bamako');

  // Afficher un loader pendant le chargement
  if (!isMapLoaded) {
    return (
      <div className="max-w-4xl mx-auto p-4">
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement de la carte...</p>
        </div>
      </div>
    );
  }

  // Afficher un message si la clé API est manquante
  if (!GOOGLE_MAPS_API_KEY) {
    console.warn('Clé API Google Maps non configurée');
  }

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6">
      {/* En-tête */}
      <div className="text-center mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Méthode de livraison</h1>
        <p className="text-gray-600">
          {isBamako 
            ? "Choisissez comment vous souhaitez recevoir votre commande à Bamako" 
            : "Options de livraison pour votre région"
          }
        </p>
      </div>

      {/* Étapes */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-green-50 border-2 border-green-600 rounded-lg p-4 text-center">
          <div className="w-8 h-8 bg-green-600 text-white rounded-full flex items-center justify-center mx-auto mb-2">
            <i className="fas fa-check text-sm"></i>
          </div>
          <span className="font-semibold text-green-700">ADRESSE CLIENT</span>
        </div>
        <div className="bg-purple-50 border-2 border-purple-600 rounded-lg p-4 text-center">
          <div className="w-8 h-8 bg-purple-600 text-white rounded-full flex items-center justify-center mx-auto mb-2">
            <span className="font-bold">2</span>
          </div>
          <span className="font-semibold text-purple-700">DÉTAILS DE LIVRAISON</span>
        </div>
        <div className="bg-gray-50 border border-gray-300 rounded-lg p-4 text-center">
          <div className="w-8 h-8 bg-gray-400 text-white rounded-full flex items-center justify-center mx-auto mb-2">
            <span className="font-bold">3</span>
          </div>
          <span className="font-semibold text-gray-600">MODE DE PAIEMENT</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Carte Google Maps */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <i className="fas fa-map-marked-alt text-purple-600 mr-2"></i>
            Localisation de livraison
          </h3>
          
          {/* Adresse sélectionnée */}
          {selectedAddress && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h4 className="font-semibold text-green-800 mb-2">Adresse de livraison</h4>
                  <div className="text-green-700 space-y-1">
                    <p className="flex items-center">
                      <i className="fas fa-user mr-2 text-sm"></i>
                      <span className="mr-3 font-medium">{selectedAddress.first_name}</span>
                      <span className="font-medium">{selectedAddress.last_name}</span>
                    </p>
                    <p className="flex items-center">
                      <i className="fas fa-phone mr-2 text-sm"></i>
                      {selectedAddress.phone}
                    </p>
                    <p className="flex items-start">
                      <i className="fas fa-map-marker-alt mr-2 text-sm mt-1"></i>
                      <span>
                        {selectedAddress.address_line1}
                        {selectedAddress.address_line2 && <>, {selectedAddress.address_line2}</>}
                        <br />
                        {selectedAddress.city}, {selectedAddress.region}
                      </span>
                    </p>
                  </div>
                </div>
                <button 
                  onClick={onBack}
                  className="text-green-600 hover:text-green-800 ml-2"
                  title="Modifier l'adresse"
                >
                  <i className="fas fa-edit"></i>
                </button>
              </div>
              
              {/* Indicateur de région */}
              <div className="mt-3 pt-3 border-t border-green-200">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-green-600">
                    Région: <strong>{selectedAddress.region}</strong>
                  </span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    isBamako 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-blue-100 text-blue-800'
                  }`}>
                    {isBamako ? '🛵 Livraison standard' : '🚚 Livraison régionale'}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Carte Google Maps */}
          <div className="mt-4">
            <div 
              ref={mapRef}
              className="w-full h-64 rounded-lg border border-gray-300"
              style={{ minHeight: '256px' }}
            >
              {/* Message de chargement */}
              {!mapsLoaded && (
                <div className="w-full h-full flex items-center justify-center bg-gray-100 rounded-lg">
                  <div className="text-center">
                    <i className="fas fa-map text-3xl text-gray-400 mb-2"></i>
                    <p className="text-gray-500">Chargement de la carte...</p>
                    {!GOOGLE_MAPS_API_KEY && (
                      <p className="text-red-500 text-sm mt-2">
                        Configuration carte manquante
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
            
            {/* Légende de la carte */}
            <div className="mt-3 flex items-center justify-center text-sm text-gray-500">
              <i className="fas fa-info-circle mr-2"></i>
              <span>Votre adresse de livraison est marquée sur la carte</span>
            </div>
          </div>
        </div>

        {/* Options de livraison */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center">
            <i className="fas fa-shipping-fast text-purple-600 mr-2"></i>
            Options de livraison disponibles
          </h3>
          
          {isLoading ? (
            <div className="text-center py-8">
              <i className="fas fa-spinner fa-spin text-2xl text-purple-600 mb-4"></i>
              <p className="text-gray-500">Chargement des options...</p>
            </div>
          ) : (
            <div className="space-y-4">
              {deliveryMethods.map((method) => (
                <div
                  key={method.id}
                  className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
                    selectedMethod?.id === method.id
                      ? 'border-purple-600 bg-purple-50'
                      : 'border-gray-200 hover:border-purple-400'
                  }`}
                  onClick={() => handleMethodSelect(method)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center mb-3">
                        <i className={`${method.icon} text-purple-600 text-xl mr-3`}></i>
                        <h4 className="font-semibold text-gray-900 text-lg">{method.name}</h4>
                        <span className={`ml-3 text-sm px-3 py-1 rounded-full ${
                          method.price === 'Gratuit' 
                            ? 'bg-green-100 text-green-800'
                            : method.price === 'À discuter'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}>
                          {method.price}
                          {method.originalPrice && (
                            <span className="line-through text-xs ml-1 opacity-70">
                              {method.originalPrice}
                            </span>
                          )}
                        </span>
                      </div>
                      
                      <p className="text-gray-600 mb-3">{method.description}</p>
                      
                      <div className="flex items-center text-sm text-gray-500 mb-3">
                        <i className="fas fa-clock mr-2"></i>
                        Livraison prévue: {method.deliveryTime}
                      </div>
                      
                      <div className="space-y-1">
                        {method.features.map((feature, index) => (
                          <div key={index} className="flex items-center text-sm text-gray-600">
                            <i className="fas fa-check text-green-500 mr-2 text-xs"></i>
                            {feature}
                          </div>
                        ))}
                      </div>
                    </div>
                    
                    <div className="ml-4">
                      {selectedMethod?.id === method.id ? (
                        <i className="fas fa-check-circle text-purple-600 text-2xl"></i>
                      ) : (
                        <div className="w-6 h-6 border-2 border-gray-300 rounded-full"></div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Informations de tarification */}
          {!isBamako && (
            <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="flex items-start">
                <i className="fas fa-info-circle text-yellow-600 mt-1 mr-3"></i>
                <div className="text-sm text-yellow-700">
                  <p className="font-medium mb-1">Livraison hors Bamako</p>
                  <p>
                    Pour les livraisons en dehors de Bamako, nos conseillers vous contacteront 
                    pour discuter des frais de livraison exacts en fonction de votre localisation.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Informations légales */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-6">
        <div className="flex items-start">
          <i className="fas fa-info-circle text-blue-500 mt-1 mr-3"></i>
          <div className="text-sm text-blue-700">
            <p className="font-medium mb-1">En validant votre choix, vous acceptez automatiquement nos</p>
            <p>
              <a href="#" className="underline hover:no-underline">Conditions générales de vente</a> et notre 
              <a href="#" className="underline hover:no-underline ml-1">Politique de confidentialité</a>
            </p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between mt-6">
        <button
          onClick={onBack}
          className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
        >
          <i className="fas fa-arrow-left mr-2"></i>
          Retour à l'adresse
        </button>
        <button
          onClick={() => selectedMethod && onNext?.(selectedMethod)}
          disabled={!selectedMethod}
          className="px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-700 text-white rounded-lg hover:opacity-90 transition-opacity font-medium shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {!isBamako && selectedMethod?.price === 'À discuter' 
            ? 'Continuer avec cette option'
            : 'Confirmer la méthode de livraison'
          }
          <i className="fas fa-arrow-right ml-2"></i>
        </button>
      </div>
    </div>
  );
};

export default SelectDeliveryMethod;