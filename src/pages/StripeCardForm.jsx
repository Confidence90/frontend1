import React, { useState } from "react";
import {
  CardNumberElement,
  CardExpiryElement,
  CardCvcElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";

const StripeCardForm = ({
  clientSecret,
  amount = 0,
  productName = "Nom du produit",
  onSuccess,
  onError,
}) => {
  const stripe = useStripe();
  const elements = useElements();
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState("");
  const [email, setEmail] = useState("");
  const [cardholder, setCardholder] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [country, setCountry] = useState("FR");

  if (!stripe || !elements) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
        <span className="ml-2 text-gray-600">Chargement du formulaire...</span>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsProcessing(true);
    setError("");

    try {
      const cardNumberElement = elements.getElement(CardNumberElement);

      const { error: stripeError, paymentIntent } =
        await stripe.confirmCardPayment(clientSecret, {
          payment_method: {
            card: cardNumberElement,
            billing_details: {
              name: cardholder,
              email,
              address: { postal_code: postalCode, country },
            },
          },
        });

      if (stripeError) {
        setError(stripeError.message);
        onError?.(stripeError);
      } else if (paymentIntent.status === "succeeded") {
        onSuccess?.(paymentIntent);
      }
    } catch (err) {
      setError("Une erreur est survenue lors du paiement.");
      onError?.(err);
    } finally {
      setIsProcessing(false);
    }
  };

  const formattedAmount = new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "XOF",
  }).format(amount);

  const inputStyle = {
    style: {
      base: {
        fontSize: "16px",
        color: "#32325d",
        "::placeholder": { color: "#aab7c4" },
        fontFamily: "system-ui, sans-serif",
      },
      invalid: { color: "#fa755a" },
    },
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-10">
      <div className="bg-white shadow-xl rounded-xl w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 overflow-hidden">

        {/* --- Colonne gauche : Détails du produit --- */}
        <div className="bg-gray-100 p-10 flex flex-col justify-center items-center">
          <div className="text-sm text-gray-600 mb-3">
            <span className="bg-gray-200 px-3 py-1 rounded-full">
              Environnement de test
            </span>
          </div>
          <h2 className="text-gray-800 text-lg mb-2">{productName}</h2>
          <h1 className="text-4xl font-bold text-gray-900">{formattedAmount}</h1>
        </div>

        {/* --- Colonne droite : Formulaire de paiement --- */}
        <div className="p-10">
          <h3 className="text-xl font-semibold mb-6 text-gray-900">
            Payer par carte
          </h3>

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Email */}
            <div>
              <label className="block text-sm text-gray-700 mb-1">E-mail</label>
              <input
                type="email"
                required
                placeholder="email@exemple.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
              />
            </div>

            {/* Numéro de carte */}
            <div>
              <label className="block text-sm text-gray-700 mb-1">
                Numéro de carte
              </label>
              <div className="border border-gray-300 rounded-lg px-3 py-2">
                <CardNumberElement options={inputStyle} />
              </div>
            </div>

            {/* Date et CVC côte à côte */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm text-gray-700 mb-1">
                  Date d’expiration
                </label>
                <div className="border border-gray-300 rounded-lg px-3 py-2">
                  <CardExpiryElement options={inputStyle} />
                </div>
              </div>

              <div>
                <label className="block text-sm text-gray-700 mb-1">CVC</label>
                <div className="border border-gray-300 rounded-lg px-3 py-2">
                  <CardCvcElement options={inputStyle} />
                </div>
              </div>
            </div>

            {/* Nom du titulaire */}
            <div>
              <label className="block text-sm text-gray-700 mb-1">
                Nom du titulaire
              </label>
              <input
                type="text"
                required
                placeholder="Nom complet"
                value={cardholder}
                onChange={(e) => setCardholder(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
              />
            </div>

            {/* Code postal */}
            <div>
              <label className="block text-sm text-gray-700 mb-1">
                Code postal
              </label>
              <input
                type="text"
                placeholder="12345"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
              />
            </div>

            {/* Pays */}
            <div>
              <label className="block text-sm text-gray-700 mb-1">
                Pays ou région
              </label>
              <select
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
              >
                <option value="FR">France</option>
                <option value="US">États-Unis</option>
                <option value="CA">Canada</option>
                <option value="ML">Mali</option>
              </select>
            </div>

            {/* Erreur */}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-3 py-2 text-sm">
                ⚠️ {error}
              </div>
            )}

            {/* Bouton payer */}
            <button
              type="submit"
              disabled={!stripe || isProcessing}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg py-3 transition disabled:opacity-50"
            >
              {isProcessing ? "Traitement..." : "Payer"}
            </button>
          </form>

          {/* Pied de page */}
          <div className="mt-6 text-center text-sm text-gray-500 border-t pt-4">
            Propulsé par <span className="font-semibold text-gray-700">Stripe</span>
            <div className="flex justify-center gap-3 mt-2 text-xs">
              <a href="#" className="hover:underline">
                Conditions d'utilisation
              </a>
              <span>·</span>
              <a href="#" className="hover:underline">
                Confidentialité
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StripeCardForm;
