import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Upload, Image as ImageIcon, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const PublishProduct = () => {
  const { toast } = useToast();
  const [productData, setProductData] = useState({
    title: '',
    description: '',
    category: '',
    price: '',
    quantity: '',
    condition: '',
    brand: '',
    model: '',
    images: [],
  });

  const handleInputChange = (field, value) => {
    setProductData(prev => ({ ...prev, [field]: value }));
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files || []);
    setProductData(prev => ({
      ...prev,
      images: [...prev.images, ...files].slice(0, 5) // Max 5 images
    }));
  };

  const removeImage = (index) => {
    setProductData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!productData.title || !productData.description || !productData.price) {
      toast({
        title: "Erreur",
        description: "Veuillez remplir tous les champs obligatoires",
        variant: "destructive",
      });
      return;
    }

    console.log('Product data:', productData);
    toast({
      title: "Succès",
      description: "Votre produit a été publié avec succès !",
    });
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Publier une annonce</h1>
        <p className="text-muted-foreground">
          Créez votre annonce pour commencer à vendre vos produits
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Informations de base */}
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle>Informations de base</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="title">Titre de l'annonce *</Label>
              <Input
                id="title"
                value={productData.title}
                onChange={(e) => handleInputChange('title', e.target.value)}
                placeholder="Ex: iPhone 14 Pro Max 256GB"
                className="bg-input"
                required
              />
            </div>

            <div>
              <Label htmlFor="description">Description *</Label>
              <Textarea
                id="description"
                value={productData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                placeholder="Décrivez votre produit en détail..."
                className="bg-input min-h-[120px]"
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="category">Catégorie *</Label>
                <Select value={productData.category} onValueChange={(value) => handleInputChange('category', value)}>
                  <SelectTrigger className="bg-input">
                    <SelectValue placeholder="Sélectionnez une catégorie" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="electronics">Électronique</SelectItem>
                    <SelectItem value="clothing">Vêtements</SelectItem>
                    <SelectItem value="home">Maison & Jardin</SelectItem>
                    <SelectItem value="sports">Sports & Loisirs</SelectItem>
                    <SelectItem value="books">Livres</SelectItem>
                    <SelectItem value="other">Autre</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="condition">État du produit</Label>
                <Select value={productData.condition} onValueChange={(value) => handleInputChange('condition', value)}>
                  <SelectTrigger className="bg-input">
                    <SelectValue placeholder="Sélectionnez l'état" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="new">Neuf</SelectItem>
                    <SelectItem value="like-new">Comme neuf</SelectItem>
                    <SelectItem value="good">Bon état</SelectItem>
                    <SelectItem value="fair">État moyen</SelectItem>
                    <SelectItem value="poor">Mauvais état</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="brand">Marque</Label>
                <Input
                  id="brand"
                  value={productData.brand}
                  onChange={(e) => handleInputChange('brand', e.target.value)}
                  placeholder="Ex: Apple, Samsung, etc."
                  className="bg-input"
                />
              </div>

              <div>
                <Label htmlFor="model">Modèle</Label>
                <Input
                  id="model"
                  value={productData.model}
                  onChange={(e) => handleInputChange('model', e.target.value)}
                  placeholder="Ex: iPhone 14 Pro Max"
                  className="bg-input"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Prix et quantité */}
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle>Prix et disponibilité</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="price">Prix (FCFA) *</Label>
                <Input
                  id="price"
                  type="number"
                  value={productData.price}
                  onChange={(e) => handleInputChange('price', e.target.value)}
                  placeholder="50000"
                  className="bg-input"
                  required
                />
              </div>

              <div>
                <Label htmlFor="quantity">Quantité disponible</Label>
                <Input
                  id="quantity"
                  type="number"
                  value={productData.quantity}
                  onChange={(e) => handleInputChange('quantity', e.target.value)}
                  placeholder="1"
                  className="bg-input"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Images */}
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle>Photos du produit</CardTitle>
            <p className="text-sm text-muted-foreground">
              Ajoutez jusqu'à 5 photos de votre produit (formats: JPG, PNG, WebP)
            </p>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Upload zone */}
              <div>
                <input
                  type="file"
                  id="images"
                  multiple
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
                <label
                  htmlFor="images"
                  className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-border rounded-lg cursor-pointer hover:bg-secondary transition-smooth"
                >
                  <Upload className="w-8 h-8 text-muted-foreground mb-2" />
                  <span className="text-muted-foreground">
                    Cliquez pour ajouter des images ou glissez-déposez
                  </span>
                </label>
              </div>

              {/* Image preview */}
              {productData.images.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  {productData.images.map((image, index) => (
                    <div key={index} className="relative group">
                      <div className="aspect-square bg-secondary rounded-lg flex items-center justify-center overflow-hidden">
                        <ImageIcon className="w-8 h-8 text-muted-foreground" />
                        <span className="absolute bottom-2 left-2 text-xs bg-black/50 text-white px-2 py-1 rounded">
                          {image.name}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="absolute -top-2 -right-2 w-6 h-6 bg-destructive text-destructive-foreground rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-smooth"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Action buttons */}
        <div className="flex justify-end gap-4">
          <Button variant="outline" type="button">
            Enregistrer comme brouillon
          </Button>
          <Button type="submit" className="bg-gradient-primary hover:opacity-90">
            Publier l'annonce
          </Button>
        </div>
      </form>
    </div>
  );
};

export default PublishProduct;