// src/main.jsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import { AuthProvider } from './context/AuthContext.jsx';


import { GoogleOAuthProvider } from '@react-oauth/google';
import './index.css'; // ✅ obligatoire pour que Tailwind fonctionne

const clientId = "210947493919-eto8beihurhug7b86ol6c1l5b1psrci9.apps.googleusercontent.com";

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(

  <React.StrictMode>
    <AuthProvider>
    <GoogleOAuthProvider clientId={clientId}>
      <App />
    </GoogleOAuthProvider>
    </AuthProvider>
  </React.StrictMode>
);