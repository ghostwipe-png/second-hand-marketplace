// Language translations
const translations = {
  en: {
    browse: "Browse",
    sell: "Sell an item",
    cart: "Cart",
    myListings: "My listings",
    search: "Search for items...",
    allCategories: "All categories",
    buyNow: "Buy now",
    contactSeller: "Contact seller",
    addToCart: "Add to cart",
    checkout: "Checkout",
    price: "Price",
    description: "Description",
    category: "Category",
    phone: "WhatsApp number",
    uploadPhotos: "Upload photos (max 4)",
    submit: "Post listing",
    sold: "SOLD",
    emptyBoard: "Nothing pinned up yet",
    offlineMessage: "You are offline",
    // Add more...
  },
  sw: {
    browse: "Vinjari",
    sell: "Uza bidhaa",
    cart: "Kikapu",
    myListings: "Orodha yangu",
    search: "Tafuta bidhaa...",
    allCategories: "Aina zote",
    buyNow: "Nunua sasa",
    contactSeller: "Wasiliana na muuzaji",
    addToCart: "Weka kwenye kikapu",
    checkout: "Maliza ununuzi",
    price: "Bei",
    description: "Maelezo",
    category: "Aina",
    phone: "Namba ya WhatsApp",
    uploadPhotos: "Pakia picha (max 4)",
    submit: "Chapisha tangazo",
    sold: "IMEUZWA",
    emptyBoard: "Hakuna matangazo bado",
    offlineMessage: "Haupo mtandaoni",
    // Add more...
  },
  fr: {
    browse: "Parcourir",
    sell: "Vendre",
    cart: "Panier",
    myListings: "Mes annonces",
    search: "Rechercher...",
    allCategories: "Toutes les catégories",
    buyNow: "Acheter",
    contactSeller: "Contacter le vendeur",
    addToCart: "Ajouter au panier",
    price: "Prix",
    description: "La description",
    category: "Catégorie",
    phone: "Numéro WhatsApp",
    submit: "Publier l'annonce",
    sold: "VENDU",
    emptyBoard: "Rien pour le moment",
    offlineMessage: "Vous êtes hors ligne",
    // Add more...
  }
};

// Get user's language
function getUserLanguage() {
  const saved = localStorage.getItem('language');
  if (saved) return saved;
  
  const browserLang = navigator.language || navigator.userLanguage;
  if (browserLang.startsWith('sw')) return 'sw';
  if (browserLang.startsWith('fr')) return 'fr';
  return 'en';
}

// Translate function
function t(key) {
  const lang = getUserLanguage();
  return translations[lang]?.[key] || translations.en[key] || key;
}

// Switch language
function setLanguage(lang) {
  localStorage.setItem('language', lang);
  location.reload();
}

// Auto-translate page
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    el.textContent = t(key);
  });
});