import React, { useState, useEffect } from 'react'; 
import StepProgress from '@/components/vendor/StepProgress';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Upload, Flag } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom'; // 
import { toast } from 'react-toastify';
import { API_BASE_URL } from '@/config/api';

const VendorSetup = () => {
  const [currentStep, setCurrentStep] = useState('boutique');
  const location = useLocation();
  const navigate = useNavigate(); 
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    // Informations boutique
    shop_name: '',
    contact_name: '',
    contact_email: '',
    contact_phone: '',
    customer_service_name: '',
    customer_service_phone: '',
    customer_service_email: '',
    address_line1: '',
    address_line2: '',
    city: '',
    region: '',
    
    // Société
    account_type: 'individual',
    company_name: '',
    legal_representative: '',
    tax_id: '',
    vat_number: '',
    legal_address: '',
    
    // Expédition
    shipping_zone: 'Bamako',
    use_business_address: false,
    shipping_address_line1: '',
    shipping_address_line2: '',
    shipping_city: '',
    shipping_state: '',
    shipping_zip: '',
    return_address_line1: '',
    return_address_line2: '',
    return_city: '',
    return_state: '',
    return_zip: '',
    
    // Informations complémentaires
    has_existing_shop: '',
    vendor_type: '',
  });

  // 🔥 Récupérer les données de l'utilisateur
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const token = localStorage.getItem('access_token');
        const response = await fetch(`${API_BASE_URL}/api/users/profile/`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (response.ok) {
          const data = await response.json();
          setUserData(data);
          
          // Pré-remplir le formulaire avec les données utilisateur
          setFormData(prev => ({
            ...prev,
            contact_name: `${data.first_name || ''} ${data.last_name || ''}`.trim(),
            contact_email: data.email || '',
            contact_phone: data.phone || '',
            shop_name: `${data.first_name || 'Ma'} Boutique`,
            city: data.location || '',
          }));
        }
      } catch (error) {
        console.error('Erreur récupération données utilisateur:', error);
      }
    };

    fetchUserData();
  }, []);

  // 🔥 Fonction pour sauvegarder les données du vendeur
  const handleSubmit = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('access_token');
      
      const vendorPayload = {
        shop_name: formData.shop_name,
        contact_name: formData.contact_name,
        contact_email: formData.contact_email,
        contact_phone: formData.contact_phone,
        customer_service_name: formData.customer_service_name,
        customer_service_phone: formData.customer_service_phone,
        customer_service_email: formData.customer_service_email,
        address_line1: formData.address_line1,
        address_line2: formData.address_line2,
        city: formData.city,
        region: formData.region,
        account_type: formData.account_type,
        company_name: formData.company_name,
        legal_representative: formData.legal_representative,
        tax_id: formData.tax_id,
        vat_number: formData.vat_number,
        legal_address: formData.legal_address,
        shipping_zone: formData.shipping_zone,
        shipping_address_line1: formData.shipping_address_line1,
        shipping_address_line2: formData.shipping_address_line2,
        shipping_city: formData.shipping_city,
        shipping_state: formData.shipping_state,
        shipping_zip: formData.shipping_zip,
        return_address_line1: formData.return_address_line1,
        return_address_line2: formData.return_address_line2,
        return_city: formData.return_city,
        return_state: formData.return_state,
        return_zip: formData.return_zip,
        has_existing_shop: formData.has_existing_shop,
        vendor_type: formData.vendor_type,
      };
      
      const response = await fetch(`${API_BASE_URL}/api/users/vendor/profile/`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(vendorPayload)
      });

      if (response.ok) {
        toast.success('Boutique configurée avec succès!');
        localStorage.removeItem('pending_seller_data');
        navigate('/vendor/dashboard');
      } else {
        const errorData = await response.json();
        toast.error('Erreur lors de la configuration: ' + JSON.stringify(errorData));
      }
    } catch (error) {
      console.error('Erreur configuration vendeur:', error);
      toast.error('Erreur lors de la configuration de la boutique');
    } finally {
      setLoading(false);
    }
  };

  const steps = [
    { id: 'boutique', title: 'Informations sur votre boutique', status: 'completed' },
    { id: 'societe', title: 'Informations sur la société', status: 'current' },
    { id: 'expedition', title: 'Informations d\'expédition', status: 'pending' },
    { id: 'paiement', title: 'Informations de paiement', status: 'pending' },
    { id: 'complementaires', title: 'Informations complémentaires', status: 'pending' },
  ];

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleStepClick = (stepId) => {
    setCurrentStep(stepId);
  };

  const handleFormSubmit = () => {
    if (currentStep === 'complementaires') {
      handleSubmit(); // Soumission finale
    } else {
      // Passer à l'étape suivante
      const currentIndex = steps.findIndex(step => step.id === currentStep);
      if (currentIndex < steps.length - 1) {
        setCurrentStep(steps[currentIndex + 1].id);
      }
    }
  };

  const renderBoutiqueForm = () => (
    <div className="space-y-8">
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle>Détails du compte</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="email">Adresse email</Label>
              <Input
                id="email"
                value={userData?.email || ''}
                disabled
                className="bg-muted"
              />
            </div>
            <div>
              <Label htmlFor="phone">Numéro de téléphone</Label>
              <div className="flex gap-2">
                <Select defaultValue="+223" disabled>
                  <SelectTrigger className="w-24">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="+223">+223</SelectItem>
                  </SelectContent>
                </Select>
                <Input
                  id="phone"
                  value={userData?.phone || ''}
                  disabled
                  className="flex-1 bg-muted"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="country">Pays</Label>
              <Input
                id="country"
                value="Mali"
                disabled
                className="bg-muted"
              />
            </div>
            <div>
              <Label htmlFor="accountType">Type de compte</Label>
              <Input
                id="accountType"
                value="Individuel"
                disabled
                className="bg-muted"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-card">
        <CardHeader>
          <CardTitle>Détails de la boutique</CardTitle>
        </CardHeader>
        <CardContent>
          <div>
            <Label htmlFor="shop_name">Nom de la boutique *</Label>
            <Input
              id="shop_name"
              value={formData.shop_name}
              onChange={(e) => handleInputChange('shop_name', e.target.value)}
              className="bg-input"
              placeholder="Ex: Ma Super Boutique"
              required
            />
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-card">
        <CardHeader>
          <CardTitle>Détails des communications</CardTitle>
          <p className="text-sm text-muted-foreground">
            Contient les infos du contact principal pour les communications E-sugu.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="contact_name">Nom du contact principal *</Label>
            <Input
              id="contact_name"
              value={formData.contact_name}
              onChange={(e) => handleInputChange('contact_name', e.target.value)}
              className="bg-input"
              required
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="contact_email">Adresse email du contact principal *</Label>
              <Input
                id="contact_email"
                value={formData.contact_email}
                onChange={(e) => handleInputChange('contact_email', e.target.value)}
                className="bg-input"
                required
              />
            </div>
            <div>
              <Label htmlFor="contact_phone">Numéro de téléphone du contact principal *</Label>
              <Input
                id="contact_phone"
                value={formData.contact_phone}
                onChange={(e) => handleInputChange('contact_phone', e.target.value)}
                className="bg-input"
                required
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-card">
        <CardHeader>
          <CardTitle>Coordonnées du service client</CardTitle>
          <p className="text-sm text-muted-foreground">
            Ces infos sont pour le service client E-sugu, à communiquer aux acheteurs.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="customer_service_name">Nom du service client ou représentant</Label>
              <Input
                id="customer_service_name"
                value={formData.customer_service_name}
                onChange={(e) => handleInputChange('customer_service_name', e.target.value)}
                className="bg-input"
                placeholder="Ex: Service Client"
              />
            </div>
            <div>
              <Label htmlFor="customer_service_phone">Numéro de téléphone du service client</Label>
              <Input
                id="customer_service_phone"
                value={formData.customer_service_phone}
                onChange={(e) => handleInputChange('customer_service_phone', e.target.value)}
                className="bg-input"
              />
            </div>
          </div>
          <div>
            <Label htmlFor="customer_service_email">Adresse email du service client</Label>
            <Input
              id="customer_service_email"
              value={formData.customer_service_email}
              onChange={(e) => handleInputChange('customer_service_email', e.target.value)}
              className="bg-input"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="address_line1">Adresse ligne 1 (Rue, numéro, etc.)</Label>
              <Input
                id="address_line1"
                value={formData.address_line1}
                onChange={(e) => handleInputChange('address_line1', e.target.value)}
                className="bg-input"
                placeholder="N° maison, rue, etc."
              />
            </div>
            <div>
              <Label htmlFor="address_line2">Adresse ligne 2</Label>
              <Input
                id="address_line2"
                value={formData.address_line2}
                onChange={(e) => handleInputChange('address_line2', e.target.value)}
                className="bg-input"
                placeholder="Quartier"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="city">Ville</Label>
              <Input
                id="city"
                value={formData.city}
                onChange={(e) => handleInputChange('city', e.target.value)}
                className="bg-input"
              />
            </div>
            <div>
              <Label htmlFor="region">Région / province / code postal</Label>
              <Input
                id="region"
                value={formData.region}
                onChange={(e) => handleInputChange('region', e.target.value)}
                className="bg-input"
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderSocieteForm = () => (
    <div className="space-y-8">
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle>Détails du représentant légal</CardTitle>
          <p className="text-sm text-muted-foreground">
            Veuillez fournir les détails sur le propriétaire / représentant légal de votre entreprise
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="legalRepName">Nom et prénom *</Label>
            <Input
              id="legalRepName"
              value={formData.legalRepName}
              onChange={(e) => handleInputChange('legalRepName', e.target.value)}
              className="bg-input"
              required
            />
          </div>
          <div>
            <Label htmlFor="idType">Type de papier d'identité *</Label>
            <Select value={formData.idType} onValueChange={(value) => handleInputChange('idType', value)}>
              <SelectTrigger className="bg-input">
                <SelectValue placeholder="Choisissez une ou plusieurs options" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="carte-identite">Carte d'identité</SelectItem>
                <SelectItem value="passeport">Passeport</SelectItem>
                <SelectItem value="permis-conduire">Permis de conduire</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="tin">Numéro d'identification fiscale (TIN)</Label>
              <div className="space-y-2">
                <Input
                  id="tin"
                  value={formData.tin}
                  onChange={(e) => handleInputChange('tin', e.target.value)}
                  className="bg-input"
                />
                <div className="flex items-center gap-2 p-3 border-2 border-dashed border-border rounded-lg">
                  <Upload className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">
                    Télécharger fichier (JPG, PNG, PDF)
                  </span>
                </div>
              </div>
            </div>
            <div>
              <Label htmlFor="vat">Numéro de TVA</Label>
              <Input
                id="vat"
                value={formData.vat}
                onChange={(e) => handleInputChange('vat', e.target.value)}
                className="bg-input"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-card">
        <CardHeader>
          <CardTitle>Adresse du représentant légal</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="legalAddress1">Adresse ligne 1 *</Label>
              <Input
                id="legalAddress1"
                value={formData.legalAddress1}
                onChange={(e) => handleInputChange('legalAddress1', e.target.value)}
                className="bg-input"
                placeholder="Rue, numéro de maison, bâtiment, etc."
                required
              />
            </div>
            <div>
              <Label htmlFor="legalAddress2">Adresse ligne 2</Label>
              <Input
                id="legalAddress2"
                value={formData.legalAddress2}
                onChange={(e) => handleInputChange('legalAddress2', e.target.value)}
                className="bg-input"
                placeholder="Complément d'adresse"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="legalCity">Ville</Label>
              <Input
                id="legalCity"
                value={formData.legalCity}
                onChange={(e) => handleInputChange('legalCity', e.target.value)}
                className="bg-input"
              />
            </div>
            <div>
              <Label htmlFor="legalState">État / région *</Label>
              <Input
                id="legalState"
                value={formData.legalState}
                onChange={(e) => handleInputChange('legalState', e.target.value)}
                className="bg-input"
                required
              />
              {!formData.legalState && (
                <p className="text-sm text-destructive mt-1">Veuillez compléter ce champ.</p>
              )}
            </div>
            <div>
              <Label htmlFor="legalZip">Code postal *</Label>
              <Input
                id="legalZip"
                value={formData.legalZip}
                onChange={(e) => handleInputChange('legalZip', e.target.value)}
                className="bg-input"
                required
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderExpeditionForm = () => (
    <div className="space-y-8">
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle>Informations d'expédition</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <Label htmlFor="shippingZone">Zone d'expédition *</Label>
            <Select value={formData.shippingZone} onValueChange={(value) => handleInputChange('shippingZone', value)}>
              <SelectTrigger className="bg-input">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Bamako">Bamako</SelectItem>
                <SelectItem value="Ségou">Ségou</SelectItem>
                <SelectItem value="Koulikoro">Koulikoro</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <h3 className="font-semibold mb-4">Adresse d'expédition</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Veuillez fournir l'adresse où vous préférez expédier vos produits.
            </p>
            
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="useBusinessAddress"
                  checked={formData.useBusinessAddress}
                  onCheckedChange={(checked) => handleInputChange('useBusinessAddress', checked)}
                />
                <label htmlFor="useBusinessAddress" className="text-sm">
                  Utiliser votre adresse professionnelle
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="shippingAddress1">Adresse ligne 1 *</Label>
                  <Input
                    id="shippingAddress1"
                    value={formData.shippingAddress1}
                    onChange={(e) => handleInputChange('shippingAddress1', e.target.value)}
                    className="bg-input"
                    placeholder="Ex: numéro de maison, appartement, etc."
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="shippingAddress2">Adresse ligne 2</Label>
                  <Input
                    id="shippingAddress2"
                    value={formData.shippingAddress2}
                    onChange={(e) => handleInputChange('shippingAddress2', e.target.value)}
                    className="bg-input"
                    placeholder="Optionnel"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="shippingCity">Ville</Label>
                  <Input
                    id="shippingCity"
                    value={formData.shippingCity}
                    onChange={(e) => handleInputChange('shippingCity', e.target.value)}
                    className="bg-input"
                    placeholder="Ex: district / province etc."
                  />
                </div>
                <div>
                  <Label htmlFor="shippingState">État / région *</Label>
                  <Input
                    id="shippingState"
                    value={formData.shippingState}
                    onChange={(e) => handleInputChange('shippingState', e.target.value)}
                    className="bg-input"
                    placeholder="au gouvernement le cas échéant"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="shippingZip">Code postal</Label>
                  <Input
                    id="shippingZip"
                    value={formData.shippingZip}
                    onChange={(e) => handleInputChange('shippingZip', e.target.value)}
                    className="bg-input"
                  />
                </div>
              </div>

              <div>
                <Label>Pays</Label>
                <Input value="Côte d'Ivoire" disabled className="bg-muted" />
              </div>
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-4">Adresse de retour</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Vous devez fournir l'adresse de retour des produits.
            </p>
            
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <Checkbox id="useBusinessAddressReturn" />
                <label htmlFor="useBusinessAddressReturn" className="text-sm">
                  Utiliser votre adresse professionnelle
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="returnAddress1">Adresse ligne 1</Label>
                  <Input
                    id="returnAddress1"
                    value={formData.returnAddress1}
                    onChange={(e) => handleInputChange('returnAddress1', e.target.value)}
                    className="bg-input"
                  />
                </div>
                <div>
                  <Label htmlFor="returnAddress2">Adresse ligne 2</Label>
                  <Input
                    id="returnAddress2"
                    value={formData.returnAddress2}
                    onChange={(e) => handleInputChange('returnAddress2', e.target.value)}
                    className="bg-input"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="returnCity">Ville</Label>
                  <Input
                    id="returnCity"
                    value={formData.returnCity}
                    onChange={(e) => handleInputChange('returnCity', e.target.value)}
                    className="bg-input"
                  />
                </div>
                <div>
                  <Label htmlFor="returnState">État / région</Label>
                  <Input
                    id="returnState"
                    value={formData.returnState}
                    onChange={(e) => handleInputChange('returnState', e.target.value)}
                    className="bg-input"
                  />
                </div>
                <div>
                  <Label htmlFor="returnZip">Code postal</Label>
                  <Input
                    id="returnZip"
                    value={formData.returnZip}
                    onChange={(e) => handleInputChange('returnZip', e.target.value)}
                    className="bg-input"
                  />
                </div>
              </div>

              <div>
                <Label>Pays</Label>
                <Input value="Côte d'Ivoire" disabled className="bg-muted" />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderPaiementForm = () => (
    <div className="space-y-8">
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle>Informations de paiement</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <div>
              <h3 className="font-semibold mb-2">Option de paiement préférée</h3>
              <p className="text-sm text-muted-foreground mb-6">
                Sélectionnez votre mode de paiement préféré et assurez-vous de fournir tous les détails requis. 
                Nous examinerons la validité des documents que vous soumettrez.
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-4">
                <Flag className="w-5 h-5" />
                <span className="font-medium">Mali 🇲🇱</span>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between p-4 bg-secondary rounded-lg border-2 border-primary">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 bg-primary rounded-full"></div>
                    <span className="font-medium text-primary">Mobile Money</span>
                  </div>
                  <Button variant="outline" size="sm">
                    Configurer
                  </Button>
                </div>

                <div className="flex items-center justify-between p-4 bg-secondary rounded-lg border">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 bg-muted-foreground rounded-full"></div>
                    <span className="text-primary hover:underline cursor-pointer">+ Nouvel instrument de paiement</span>
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 bg-muted rounded-lg border opacity-50">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 bg-muted-foreground rounded-full"></div>
                    <span>Bank Transfer</span>
                  </div>
                  <span className="text-sm text-muted-foreground">Aucun moyen de paiement disponible</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderComplementairesForm = () => (
    <div className="space-y-8">
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle>Informations complémentaires</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-8">
            {/* Onglets */}
            <div className="border-b border-border">
              <div className="flex space-x-8">
                <button className="pb-3 border-b-2 border-primary text-primary font-medium">
                  Détails de la boutique
                </button>
                <button className="pb-3 text-muted-foreground hover:text-foreground">
                  Détails du catalogue
                </button>
              </div>
            </div>

            {/* Contenu Détails de la boutique */}
            <div className="space-y-6">
              <div>
                <Label className="text-base font-medium">Avez-vous une boutique existante sur E-sugu ?</Label>
                <RadioGroup 
                  value={formData.hasExistingShop} 
                  onValueChange={(value) => handleInputChange('hasExistingShop', value)}
                  className="mt-3"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="yes" id="shop-yes" />
                    <Label htmlFor="shop-yes">Oui, j'ai déjà une boutique sur E-sugu</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="no" id="shop-no" />
                    <Label htmlFor="shop-no">Non, c'est ma première fois avec E-sugu</Label>
                  </div>
                </RadioGroup>
              </div>

              <div>
                <Label htmlFor="vendorType" className="text-base font-medium">
                  Quel type de vendeur êtes-vous ?
                </Label>
                <Select value={formData.vendorType} onValueChange={(value) => handleInputChange('vendorType', value)}>
                  <SelectTrigger className="mt-3 bg-input">
                    <SelectValue placeholder="Sélectionnez tout ce qui est pertinent" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="retailer">Détaillant</SelectItem>
                    <SelectItem value="wholesaler">Grossiste</SelectItem>
                    <SelectItem value="manufacturer">Fabricant</SelectItem>
                    <SelectItem value="distributor">Distributeur</SelectItem>
                    <SelectItem value="individual">Particulier</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

 const renderCurrentForm = () => {
    switch (currentStep) {
      case 'boutique':
        return renderBoutiqueForm();
      case 'societe':
        return renderSocieteForm();
      case 'expedition':
        return renderExpeditionForm();
      case 'paiement':
        return renderPaiementForm();
      case 'complementaires':
        return renderComplementairesForm();
      default:
        return renderBoutiqueForm();
    }
  };

  return (
    <div className="p-6 space-y-8">
      {/* Header */}
      <div className="bg-gradient-primary rounded-lg p-8 text-primary-foreground">
        <h1 className="text-3xl font-bold mb-2">Configuration de votre boutique</h1>
        <p className="text-lg opacity-90">
          Complétez les informations pour finaliser votre inscription vendeur
        </p>
      </div>

      {/* Progress Steps */}
      <StepProgress 
        steps={steps} 
        currentStep={currentStep} 
        onStepClick={handleStepClick} 
      />

      {/* Form Content */}
      {renderCurrentForm()}

      {/* Action Buttons */}
      <div className="flex justify-end gap-4">
        <Button 
          variant="outline"
          className="px-8"
          onClick={() => {
            const currentIndex = steps.findIndex(step => step.id === currentStep);
            if (currentIndex > 0) {
              setCurrentStep(steps[currentIndex - 1].id);
            }
          }}
          disabled={currentStep === 'boutique'}
        >
          Précédent
        </Button>
        <Button 
          onClick={handleFormSubmit} // 🔥 Utiliser handleFormSubmit au lieu de handleSubmit
          className="px-8 bg-gradient-primary hover:opacity-90"
          disabled={loading}
        >
          {loading ? 'Enregistrement...' : currentStep === 'complementaires' ? 'Finaliser la configuration' : 'Suivant'}
        </Button>
      </div>
    </div>
  );
};

export default VendorSetup;