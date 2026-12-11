import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { ArrowLeft, Mail } from 'lucide-react';
import { API_BASE_URL } from '@/config/api';

const ForgetPassword = () => {
  const [identifier, setIdentifier] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log('🔍 [Frontend] Identifiant saisi:', identifier);
    
    if (!identifier) {
      toast.error('Veuillez entrer votre email ou numéro de téléphone');
      return;
    }

    setLoading(true);
    try {
      console.log('🌐 [Frontend] Envoi de la demande à: http://localhost:8000/api/users/password-reset/');
      const response = await fetch(`${API_BASE_URL}/api/users/password-reset/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ identifier }),
      });
      console.log('📨 [Frontend] Statut de la réponse:', response.status);
      console.log('📨 [Frontend] Headers de la réponse:', response.headers);

      const data = await response.json();
      console.log('📨 [Frontend] Données de la réponse:', data);
      if (response.ok) {
        toast.success(data.message || 'Un lien de réinitialisation a été envoyé');
        setIdentifier('');
      }else {
        console.error('❌ [Frontend] Erreur de l\'API:', data);
        // Afficher les erreurs détaillées du backend
        if (data.details) {
          toast.error(`Erreur: ${JSON.stringify(data.details)}`);
        } else if (data.error) {
          toast.error(data.error);
        }
       else {
        toast.error(data.error || 'Une erreur est survenue');
      }
    }
    } catch (error) {
      console.error('Erreur:', error);
      console.error('❌ [Frontend] Erreur réseau:', error);
      toast.error('Erreur de connexion au serveur. Vérifiez que le serveur Django est démarré.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-secondary/20 to-background p-4">
      <Card className="w-full max-w-md shadow-elegant">
        <CardHeader className="space-y-1">
          <div className="flex items-center gap-2 mb-2">
            <Link to="/login">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <Mail className="h-6 w-6 text-primary" />
          </div>
          <CardTitle className="text-2xl">Mot de passe oublié?</CardTitle>
          <CardDescription>
            Entrez votre email ou numéro de téléphone et nous vous enverrons un lien de réinitialisation
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="identifier">Email ou Téléphone</Label>
              <Input
                id="identifier"
                type="text"
                placeholder="email@exemple.com ou +223XXXXXXXX"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                disabled={loading}
              />
            </div>

            <Button 
              type="submit" 
              className="w-full"
              disabled={loading}
            >
              {loading ? 'Envoi en cours...' : 'Envoyer le lien'}
            </Button>

            <div className="text-center text-sm">
              <Link to="/login" className="text-primary hover:underline">
                Retour à la connexion
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default ForgetPassword;
