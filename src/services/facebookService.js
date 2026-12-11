/* global FB */
// services/facebookService.js
export const facebookService = {
  // Initialiser le SDK Facebook
  init: () => {
    return new Promise((resolve) => {
      window.fbAsyncInit = function() {
        FB.init({
          appId: import.meta.env.VITE_FACEBOOK_APP_ID,
          cookie: true,
          xfbml: true,
          version: 'v12.0'
        });
        resolve();
      };

      // Charger le SDK Facebook
      (function(d, s, id) {
        var js, fjs = d.getElementsByTagName(s)[0];
        if (d.getElementById(id)) return;
        js = d.createElement(s); js.id = id;
        js.src = "https://connect.facebook.net/fr_FR/sdk.js";
        fjs.parentNode.insertBefore(js, fjs);
      }(document, 'script', 'facebook-jssdk'));
    });
  },

  // Login avec Facebook
  login: () => {
    return new Promise((resolve, reject) => {
      FB.login(function(response) {
        if (response.authResponse) {
          resolve(response.authResponse.accessToken);
        } else {
          reject(new Error('User cancelled login or did not fully authorize.'));
        }
      }, {scope: 'public_profile,email'});
    });
  },

  // Récupérer le profil utilisateur
  getProfile: (accessToken) => {
    return new Promise((resolve, reject) => {
      FB.api('/me', { fields: 'id,name,email,first_name,last_name,picture', access_token: accessToken }, 
        function(response) {
          if (!response || response.error) {
            reject(response.error);
          } else {
            resolve(response);
          }
        }
      );
    });
  }
};