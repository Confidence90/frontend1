import React from 'react';
import { Link } from 'react-router-dom';
import { Plus, TrendingUp, Package, ShoppingCart, Star, Truck, RotateCcw, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const VendorDashboard = () => {
  // Mock data - remplacer par de vraies données
  const mockAnnouncements = [
    { id: 1, title: 'iPhone 14 Pro Max', status: 'Publié', views: 245, date: '2024-01-15' },
    { id: 2, title: 'Samsung Galaxy S24', status: 'En attente', views: 0, date: '2024-01-14' },
    { id: 3, title: 'MacBook Air M2', status: 'Publié', views: 187, date: '2024-01-13' },
  ];

  const performanceData = {
    '7days': { revenue: '125,400', products: 23, catalogs: 12 },
    '30days': { revenue: '487,200', products: 89, catalogs: 45 },
    '90days': { revenue: '1,245,800', products: 267, catalogs: 123 },
  };

  const vendorScore = {
    shippingSpeed: 4.2,
    returnRate: 2.1,
    averageRating: 4.7,
  };

  return (
    <div className="p-6 space-y-8">
      {/* Welcome Header */}
      <div className="bg-gradient-primary rounded-lg p-8 text-primary-foreground">
        <h1 className="text-3xl font-bold mb-2">Votre boutique est maintenant en ligne !</h1>
        <p className="text-lg opacity-90">
          Vous pouvez maintenant créer des produits et commencer à vendre
        </p>
      </div>

      {/* Actions requises */}
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="w-5 h-5 text-primary" />
            Actions requises
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <Link to="/publier" className="flex-1">
              <Button className="w-full h-auto p-6 bg-gradient-primary hover:opacity-90">
                <div className="text-center">
                  <Plus className="w-8 h-8 mx-auto mb-2" />
                  <div className="text-lg font-semibold">Créer des produits</div>
                  <div className="text-xs opacity-90">Publier une nouvelle annonce</div>
                </div>
              </Button>
            </Link>
          </div>
          
          {/* Liste des annonces */}
          <div>
            <h3 className="font-semibold mb-4 text-foreground">Vos annonces récentes</h3>
            <div className="space-y-3">
              {mockAnnouncements.map((announcement) => (
                <div key={announcement.id} className="flex items-center justify-between p-4 bg-secondary rounded-lg">
                  <div className="flex-1">
                    <h4 className="font-medium text-foreground">{announcement.title}</h4>
                    <p className="text-sm text-muted-foreground">{announcement.date}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      announcement.status === 'Publié' 
                        ? 'bg-success text-success-foreground' 
                        : 'bg-warning text-warning-foreground'
                    }`}>
                      {announcement.status}
                    </span>
                    <span className="text-sm text-muted-foreground">{announcement.views} vues</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Indicateurs de performance */}
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary" />
            Indicateurs de performances
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {Object.entries(performanceData).map(([period, data]) => (
              <div key={period} className="space-y-4">
                <h3 className="font-semibold text-foreground">
                  {period === '7days' && 'Derniers 7 jours'}
                  {period === '30days' && 'Derniers 30 jours'}
                  {period === '90days' && 'Derniers 90 jours'}
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-secondary rounded-lg">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-success" />
                      <span className="text-xs text-foreground">Chiffre d'affaires</span>
                    </div>
                    <span className="font-semibold text-foreground">{data.revenue} FCFA</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-secondary rounded-lg">
                    <div className="flex items-center gap-2">
                      <ShoppingCart className="w-4 h-4 text-primary" />
                      <span className="text-sm text-foreground">Produits vendus</span>
                    </div>
                    <span className="font-semibold text-foreground">{data.products}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-secondary rounded-lg">
                    <div className="flex items-center gap-2">
                      <Package className="w-4 h-4 text-warning" />
                      <span className="text-sm text-foreground">Catalogues en ligne</span>
                    </div>
                    <span className="font-semibold text-foreground">{data.catalogs}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Score Vendeur */}
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Star className="w-5 h-5 text-primary" />
            Score Vendeur
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-6 bg-secondary rounded-lg">
              <Truck className="w-8 h-8 text-primary mx-auto mb-3" />
              <h3 className="font-semibold text-foreground mb-2">Vitesse d'expédition</h3>
              <div className="text-2xl font-bold text-primary">{vendorScore.shippingSpeed}/5</div>
              <p className="text-xs text-muted-foreground mt-1">Excellent</p>
            </div>
            
            <div className="text-center p-6 bg-secondary rounded-lg">
              <RotateCcw className="w-8 h-8 text-warning mx-auto mb-3" />
              <h3 className="font-semibold text-foreground mb-2">Taux de retour qualité</h3>
              <div className="text-2xl font-bold text-warning">{vendorScore.returnRate}%</div>
              <p className="text-xs text-muted-foreground mt-1">Très bon</p>
            </div>
            
            <div className="text-center p-6 bg-secondary rounded-lg">
              <MessageSquare className="w-8 h-8 text-success mx-auto mb-3" />
              <h3 className="font-semibold text-foreground mb-2">Note moyenne des clients</h3>
              <div className="text-2xl font-bold text-success">{vendorScore.averageRating}/5</div>
              <p className="text-xs text-muted-foreground mt-1">Excellent</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default VendorDashboard;