/* Shared utilities used across every page. */

const CART_KEY = "secondhand.cart.v1";
const LISTINGS_KEY = "secondhand.mylistings.v1";
const SETTINGS_KEY = "secondhand.settings.v1";
const DEVICE_ID_KEY = "secondhand.deviceid.v1";

const CATEGORY_LABELS = {
  electronics: "Electronics",
  phones: "Phones & Tablets",
  furniture: "Furniture",
  clothing: "Clothing",
  shoes: "Shoes & Sneakers",
  books: "Books",
  vehicles: "Vehicles",
  home: "Home & Kitchen",
  sports: "Sports",
  kids: "Kids",
  beauty: "Beauty & Health",
  other: "Other",
};

// ============ DEVICE ID ============
function getDeviceId() {
  try {
    let deviceId = localStorage.getItem(DEVICE_ID_KEY);
    if (!deviceId) {
      deviceId = 'dev_' + crypto.randomUUID().substring(0, 12);
      localStorage.setItem(DEVICE_ID_KEY, deviceId);
    }
    return deviceId;
  } catch {
    return 'dev_anonymous';
  }
}

// ============ TRANSLATIONS (unchanged) ============
const translations = {
  en: {
    browse: "Browse", sell: "Sell an item", cart: "Cart", myListings: "My listings",
    search: "Search for items...", allCategories: "All categories",
    buyNow: "Buy now", contactSeller: "Contact seller", addToCart: "Add to cart",
    removeFromCart: "Remove", checkout: "Checkout", price: "Price", description: "Description",
    category: "Category", phone: "WhatsApp number", uploadPhotos: "Upload photos (max 4)",
    submit: "Post listing", sold: "SOLD", emptyBoard: "Nothing pinned up yet",
    offlineMessage: "You are offline", loading: "Loading...", error: "Something went wrong",
    retry: "Retry", share: "Share", install: "📱 Install App",
    updateAvailable: "New version available!", update: "Update",
    page: "Page", of: "of", prev: "Previous", next: "Next",
    currency: "Currency", language: "Language", views: "views",
    justNow: "just now", secondsAgo: "s ago", minutesAgo: "m ago",
    hoursAgo: "h ago", daysAgo: "d ago", weeksAgo: "w ago",
    favorite: "Save", favorited: "Saved", favorites: "Favorites",
    rateSeller: "Rate seller", yourRating: "Your rating", submitRating: "Submit rating",
    similarItems: "Similar items", trending: "Trending",
    copyLink: "Copy link", linkCopied: "Link copied!",
    sortBy: "Sort by", newest: "Newest", popular: "Most viewed",
    priceLow: "Price: Low to High", priceHigh: "Price: High to Low",
  },
  sw: {
    browse: "Vinjari", sell: "Uza bidhaa", cart: "Kikapu", myListings: "Orodha yangu",
    search: "Tafuta bidhaa...", allCategories: "Aina zote",
    buyNow: "Nunua sasa", contactSeller: "Wasiliana na muuzaji", addToCart: "Weka kwenye kikapu",
    removeFromCart: "Ondoa", checkout: "Maliza ununuzi", price: "Bei", description: "Maelezo",
    category: "Aina", phone: "Namba ya WhatsApp", uploadPhotos: "Pakia picha (max 4)",
    submit: "Chapisha tangazo", sold: "IMEUZWA", emptyBoard: "Hakuna matangazo bado",
    offlineMessage: "Haupo mtandaoni", loading: "Inapakia...", error: "Hitilafu imetokea",
    retry: "Jaribu tena", share: "Shiriki", install: "📱 Sakinisha App",
    updateAvailable: "Toleo jipya linapatikana!", update: "Sasisha",
    page: "Ukurasa", of: "ya", prev: "Iliyopita", next: "Inayofuata",
    currency: "Sarafu", language: "Lugha", views: "watazamaji",
    justNow: "sasa hivi", secondsAgo: "s zilizopita", minutesAgo: "d zilizopita",
    hoursAgo: "saa zilizopita", daysAgo: "siku zilizopita", weeksAgo: "wiki zilizopita",
    favorite: "Hifadhi", favorited: "Imehifadhiwa", favorites: "Vipendwa",
    rateSeller: "Mkadiria muuzaji", yourRating: "Ukadiriaji wako", submitRating: "Wasilisha",
    similarItems: "Bidhaa sawa", trending: "Vinavyovuma",
    copyLink: "Nakili kiungo", linkCopied: "Kiungo kimenakiliwa!",
    sortBy: "Panga kwa", newest: "Mpya zaidi", popular: "Zilizotazamwa zaidi",
    priceLow: "Bei: Chini hadi Juu", priceHigh: "Bei: Juu hadi Chini",
  },
  fr: {
    browse: "Parcourir", sell: "Vendre", cart: "Panier", myListings: "Mes annonces",
    search: "Rechercher...", allCategories: "Toutes les catégories",
    buyNow: "Acheter", contactSeller: "Contacter le vendeur", addToCart: "Ajouter au panier",
    removeFromCart: "Retirer", checkout: "Commander", price: "Prix", description: "La description",
    category: "Catégorie", phone: "Numéro WhatsApp", uploadPhotos: "Télécharger des photos (max 4)",
    submit: "Publier l'annonce", sold: "VENDU", emptyBoard: "Rien pour le moment",
    offlineMessage: "Vous êtes hors ligne", loading: "Chargement...", error: "Une erreur est survenue",
    retry: "Réessayer", share: "Partager", install: "📱 Installer l'app",
    updateAvailable: "Nouvelle version disponible!", update: "Mettre à jour",
    page: "Page", of: "sur", prev: "Précédent", next: "Suivant",
    currency: "Devise", language: "Langue", views: "vues",
    justNow: "à l'instant", secondsAgo: "s", minutesAgo: "min",
    hoursAgo: "h", daysAgo: "j", weeksAgo: "sem",
    favorite: "Sauvegarder", favorited: "Sauvegardé", favorites: "Favoris",
    rateSeller: "Noter le vendeur", yourRating: "Votre note", submitRating: "Soumettre",
    similarItems: "Articles similaires", trending: "Tendance",
    copyLink: "Copier le lien", linkCopied: "Lien copié!",
    sortBy: "Trier par", newest: "Plus récent", popular: "Plus vus",
    priceLow: "Prix: Bas à Élevé", priceHigh: "Prix: Élevé à Bas",
  },
  es: {
    browse: "Explorar", sell: "Vender", cart: "Carrito", myListings: "Mis anuncios",
    search: "Buscar artículos...", allCategories: "Todas las categorías",
    buyNow: "Comprar ahora", contactSeller: "Contactar vendedor", addToCart: "Añadir al carrito",
    removeFromCart: "Eliminar", checkout: "Pagar", price: "Precio", description: "Descripción",
    category: "Categoría", phone: "Número de WhatsApp", uploadPhotos: "Subir fotos (max 4)",
    submit: "Publicar anuncio", sold: "VENDIDO", emptyBoard: "Nada publicado aún",
    offlineMessage: "Sin conexión", loading: "Cargando...", error: "Algo salió mal",
    retry: "Reintentar", share: "Compartir", install: "📱 Instalar App",
    updateAvailable: "¡Nueva versión disponible!", update: "Actualizar",
    page: "Página", of: "de", prev: "Anterior", next: "Siguiente",
    currency: "Moneda", language: "Idioma", views: "vistas",
    justNow: "ahora mismo", secondsAgo: "s", minutesAgo: "min",
    hoursAgo: "h", daysAgo: "d", weeksAgo: "sem",
    favorite: "Guardar", favorited: "Guardado", favorites: "Favoritos",
    rateSeller: "Calificar vendedor", yourRating: "Tu calificación", submitRating: "Enviar",
    similarItems: "Artículos similares", trending: "Tendencias",
    copyLink: "Copiar enlace", linkCopied: "¡Enlace copiado!",
    sortBy: "Ordenar por", newest: "Más reciente", popular: "Más vistos",
    priceLow: "Precio: Bajo a Alto", priceHigh: "Precio: Alto a Bajo",
  }
};

// ============ CURRENCY CONFIGURATION (unchanged) ============
const currencies = {
  KES: { symbol: 'KSh', rate: 1, locale: 'en-KE', name: 'Kenyan Shilling' },
  USD: { symbol: '$', rate: 0.0077, locale: 'en-US', name: 'US Dollar' },
  EUR: { symbol: '€', rate: 0.0071, locale: 'de-DE', name: 'Euro' },
  GBP: { symbol: '£', rate: 0.0061, locale: 'en-GB', name: 'British Pound' },
  TZS: { symbol: 'TSh', rate: 20.5, locale: 'sw-TZ', name: 'Tanzanian Shilling' },
  UGX: { symbol: 'USh', rate: 28.5, locale: 'en-UG', name: 'Ugandan Shilling' },
  RWF: { symbol: 'RF', rate: 10.0, locale: 'rw-RW', name: 'Rwandan Franc' },
  NGN: { symbol: '₦', rate: 12.0, locale: 'en-NG', name: 'Nigerian Naira' },
  ZAR: { symbol: 'R', rate: 0.14, locale: 'en-ZA', name: 'South African Rand' },
  INR: { symbol: '₹', rate: 0.64, locale: 'en-IN', name: 'Indian Rupee' },
  AED: { symbol: 'د.إ', rate: 0.028, locale: 'ar-AE', name: 'UAE Dirham' },
};

// ============ SETTINGS (unchanged) ============
function getSettings() { try { return JSON.parse(localStorage.getItem(SETTINGS_KEY)) || {}; } catch { return {}; } }
function saveSettings(settings) { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); }
function getUserLanguage() { const settings = getSettings(); if (settings.language) return settings.language; const browserLang = navigator.language || navigator.userLanguage; if (browserLang.startsWith('sw')) return 'sw'; if (browserLang.startsWith('fr')) return 'fr'; if (browserLang.startsWith('es')) return 'es'; return 'en'; }
function getUserCurrency() { const settings = getSettings(); if (settings.currency) return settings.currency; return 'KES'; }
function setLanguage(lang) { const settings = getSettings(); settings.language = lang; saveSettings(settings); location.reload(); }
function setCurrency(code) { const settings = getSettings(); settings.currency = code; saveSettings(settings); location.reload(); }
function t(key) { const lang = getUserLanguage(); return translations[lang]?.[key] || translations.en[key] || key; }

// ============ UTILITY FUNCTIONS ============
function escapeHtml(str) { return String(str).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
function formatPrice(price, currencyCode = null) { const code = currencyCode || getUserCurrency(); const curr = currencies[code] || currencies.KES; const converted = price * curr.rate; return `${curr.symbol} ${converted.toLocaleString(curr.locale, { maximumFractionDigits: curr.symbol === 'KSh' || curr.symbol === 'TSh' || curr.symbol === 'USh' || curr.symbol === 'RF' || curr.symbol === '₦' ? 0 : 2 })}`; }
function timeAgo(ts) { const seconds = Math.floor((Date.now() - ts) / 1000); if (seconds < 60) return t('justNow'); if (seconds < 3600) return `${Math.floor(seconds / 60)}${t('minutesAgo')}`; if (seconds < 86400) return `${Math.floor(seconds / 3600)}${t('hoursAgo')}`; if (seconds < 604800) return `${Math.floor(seconds / 86400)}${t('daysAgo')}`; return `${Math.floor(seconds / 604800)}${t('weeksAgo')}`; }
function trackPageView() { try { fetch('/api/analytics', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ page: window.location.pathname, referrer: document.referrer, language: getUserLanguage(), currency: getUserCurrency(), timestamp: Date.now() }) }).catch(() => {}); } catch {} }

// ============ API ============
const api = {
  async listItems(params = {}) { const qs = new URLSearchParams(params).toString(); const res = await fetch(`/api/items${qs ? `?${qs}` : ""}`); if (!res.ok) throw new Error("Could not load listings"); const data = await res.json(); return { items: data.items, pagination: data.pagination }; },
  async getItem(id) { const res = await fetch(`/api/items/${id}`); if (!res.ok) throw new Error("Listing not found"); return (await res.json()).item; },
  async createItem(payload) { const res = await fetch("/api/items", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) }); const data = await res.json(); if (!res.ok) throw new Error(data.error || "Could not create listing"); return data; },
  async setSold(id, secret, sold) { const res = await fetch(`/api/items/${id}?secret=${encodeURIComponent(secret)}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ sold }) }); const data = await res.json(); if (!res.ok) throw new Error(data.error || "Could not update listing"); return data; },
  async deleteItem(id, secret) { const res = await fetch(`/api/items/${id}?secret=${encodeURIComponent(secret)}`, { method: "DELETE" }); const data = await res.json(); if (!res.ok) throw new Error(data.error || "Could not delete listing"); return data; },
  async uploadImage(file) { const form = new FormData(); form.append("file", file); const res = await fetch("/api/upload", { method: "POST", body: form }); const data = await res.json(); if (!res.ok) throw new Error(data.error || "Upload failed"); return data; },
  imageUrl(key) { return `/api/images/${key}`; },
  
  // Favorites
  async addFavorite(itemId) { const res = await fetch("/api/favorites", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ item_id: itemId, device_id: getDeviceId() }) }); const data = await res.json(); if (!res.ok) throw new Error(data.error); return data; },
  async removeFavorite(itemId) { const res = await fetch(`/api/favorites?item_id=${itemId}&device_id=${getDeviceId()}`, { method: "DELETE" }); const data = await res.json(); if (!res.ok) throw new Error(data.error); return data; },
  async checkFavorite(itemId) { const res = await fetch(`/api/favorites/check?item_id=${itemId}&device_id=${getDeviceId()}`); if (!res.ok) return { isFavorited: false, totalFavorites: 0 }; return await res.json(); },
  async getFavorites() { const res = await fetch(`/api/favorites?device_id=${getDeviceId()}`); if (!res.ok) return []; const data = await res.json(); return data.items || []; },
  
  // Ratings
  async addRating(itemId, rating, review, sellerPhone) { const res = await fetch("/api/ratings", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ item_id: itemId, device_id: getDeviceId(), rating, review, seller_phone: sellerPhone }) }); const data = await res.json(); if (!res.ok) throw new Error(data.error); return data; },
  async getRatings(itemId) { const res = await fetch(`/api/ratings/${itemId}`); if (!res.ok) return { ratings: [], average: 0, count: 0 }; return await res.json(); },
  
  // Similar items
  async getSimilar(itemId) { const res = await fetch(`/api/items/${itemId}/similar`); if (!res.ok) return []; const data = await res.json(); return data.items || []; },
};

// ============ FAVORITES UI ============
function renderFavoriteButton(itemId, isFavorited, totalFavorites) {
  return `
    <button class="favorite-btn ${isFavorited ? 'active' : ''}" data-item-id="${itemId}" onclick="toggleFavorite(event, '${itemId}')" title="${t('favorite')}">
      ${isFavorited ? '❤️' : '🤍'} <span class="fav-count">${totalFavorites || ''}</span>
    </button>`;
}

async function toggleFavorite(event, itemId) {
  event.preventDefault();
  event.stopPropagation();
  const btn = event.currentTarget;
  const isActive = btn.classList.contains('active');
  
  try {
    if (isActive) {
      const data = await api.removeFavorite(itemId);
      btn.classList.remove('active');
      btn.innerHTML = `🤍 <span class="fav-count">${data.favorites || ''}</span>`;
    } else {
      const data = await api.addFavorite(itemId);
      btn.classList.add('active');
      btn.innerHTML = `❤️ <span class="fav-count">${data.favorites || ''}</span>`;
    }
  } catch (err) {
    console.log('Favorite toggle failed:', err);
  }
}

// ============ RATING UI ============
function renderStarRating(currentRating = 0, interactive = true) {
  let html = '<div class="star-rating">';
  for (let i = 1; i <= 5; i++) {
    const filled = i <= currentRating;
    html += `<span class="star ${filled ? 'filled' : ''}" data-rating="${i}" ${interactive ? 'onclick="setRating(event, ' + i + ')"' : ''}>${filled ? '⭐' : '☆'}</span>`;
  }
  html += '</div>';
  return html;
}

function renderRatingSummary(average, count) {
  if (!count) return '<span style="color:#9ca3af;font-size:0.8rem;">No ratings yet</span>';
  const stars = '⭐'.repeat(Math.round(average));
  return `<span class="rating-summary">${stars} ${average.toFixed(1)} (${count})</span>`;
}

// ============ VIEWS DISPLAY ============
function renderViews(views) {
  if (views > 100) return `🔥 ${views} ${t('views')}`;
  if (views > 50) return `👁️ ${views} ${t('views')}`;
  return `👁️ ${views} ${t('views')}`;
}

// ============ QUICK ACTIONS ============
function copyItemLink(itemId) {
  const link = `${window.location.origin}/item.html?id=${itemId}`;
  navigator.clipboard.writeText(link).then(() => {
    showToast(t('linkCopied'));
  }).catch(() => {
    // Fallback
    const input = document.createElement('input');
    input.value = link;
    document.body.appendChild(input);
    input.select();
    document.execCommand('copy');
    document.body.removeChild(input);
    showToast(t('linkCopied'));
  });
}

function showToast(message) {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => { toast.remove(); }, 2000);
}

// ============ CART (unchanged) ============
const cart = {
  read() { try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch { return []; } },
  write(items) { localStorage.setItem(CART_KEY, JSON.stringify(items)); updateCartBadge(); },
  add(item) { const items = cart.read(); if (items.some((i) => i.id === item.id)) return false; items.push({ id: item.id, title: item.title, price: item.price, phone: item.phone, image: item.images[0] || null }); cart.write(items); return true; },
  remove(id) { cart.write(cart.read().filter((i) => i.id !== id)); },
  clear() { cart.write([]); },
  count() { return cart.read().length; },
};
function updateCartBadge() { document.querySelectorAll("[data-cart-count]").forEach((el) => { const n = cart.count(); el.textContent = n; el.style.display = n > 0 ? "flex" : "none"; }); }

// ============ MY LISTINGS (unchanged) ============
const myListings = {
  read() { try { return JSON.parse(localStorage.getItem(LISTINGS_KEY)) || []; } catch { return []; } },
  add(id, secret, title) { const items = myListings.read(); items.unshift({ id, secret, title, savedAt: Date.now() }); localStorage.setItem(LISTINGS_KEY, JSON.stringify(items)); },
  remove(id) { const items = myListings.read().filter((i) => i.id !== id); localStorage.setItem(LISTINGS_KEY, JSON.stringify(items)); },
};

// ============ WHATSAPP (unchanged) ============
function whatsappLink(phone, message) { const digits = String(phone).replace(/[^\d]/g, ""); return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`; }
function buyNowMessage(item) { return `Hi! I saw "${item.title}" (${formatPrice(item.price)}) on Second Hand and I'd like to buy it. Is it still available?`; }
function contactMessage(item) { return `Hi! I have a question about "${item.title}" (${formatPrice(item.price)}) you listed on Second Hand.`; }

// ============ SOCIAL SHARING (unchanged) ============
async function shareListing(item) { if (navigator.share) { try { await navigator.share({ title: item.title, text: `${item.title} - ${formatPrice(item.price)}`, url: `${window.location.origin}/item.html?id=${item.id}` }); return true; } catch (err) { return false; } } return false; }
function shareOnFacebook(item) { const url = encodeURIComponent(`${window.location.origin}/item.html?id=${item.id}`); window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}`, '_blank', 'width=600,height=400'); }
function shareOnTwitter(item) { const text = encodeURIComponent(`${item.title} - ${formatPrice(item.price)}`); const url = encodeURIComponent(`${window.location.origin}/item.html?id=${item.id}`); window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, '_blank', 'width=600,height=400'); }
function shareOnWhatsApp(item) { const text = encodeURIComponent(`Check out "${item.title}" for ${formatPrice(item.price)} on Second Hand!\n${window.location.origin}/item.html?id=${item.id}`); window.open(`https://wa.me/?text=${text}`, '_blank'); }

// ============ PAGINATION (unchanged) ============
function renderPagination(pagination, loadFn) { if (!pagination || pagination.pages <= 1) return ''; let html = '<div class="pagination">'; html += `<button ${pagination.hasPrev ? '' : 'disabled'} onclick="event.preventDefault(); ${loadFn}({page: ${pagination.page - 1}})" class="pagination-btn">← ${t('prev')}</button>`; html += `<span class="pagination-info">${t('page')} ${pagination.page} ${t('of')} ${pagination.pages}</span>`; html += `<button ${pagination.hasNext ? '' : 'disabled'} onclick="event.preventDefault(); ${loadFn}({page: ${pagination.page + 1}})" class="pagination-btn">${t('next')} →</button>`; html += '</div>'; return html; }

// ============ SETTINGS BAR (unchanged) ============
function renderSettingsBar() { return `<div class="settings-bar"><div class="settings-group"><label>${t('language')}:</label><select onchange="setLanguage(this.value)" class="settings-select"><option value="en" ${getUserLanguage()==='en'?'selected':''}>🇬🇧 English</option><option value="sw" ${getUserLanguage()==='sw'?'selected':''}>🇰🇪 Kiswahili</option><option value="fr" ${getUserLanguage()==='fr'?'selected':''}>🇫🇷 Français</option><option value="es" ${getUserLanguage()==='es'?'selected':''}>🇪🇸 Español</option></select></div><div class="settings-group"><label>${t('currency')}:</label><select onchange="setCurrency(this.value)" class="settings-select">${Object.entries(currencies).map(([code, curr]) => `<option value="${code}" ${getUserCurrency()===code?'selected':''}>${curr.symbol} ${curr.name}</option>`).join('')}</select></div></div>`; }

// ============ PWA FEATURES (unchanged) ============
if ('serviceWorker' in navigator) { window.addEventListener('load', () => { navigator.serviceWorker.register('/sw.js').then(registration => { registration.addEventListener('updatefound', () => { const newWorker = registration.installing; if (newWorker) { newWorker.addEventListener('statechange', () => { if (newWorker.state === 'installed' && navigator.serviceWorker.controller) { const updateMessage = document.createElement('div'); updateMessage.className = 'update-banner'; updateMessage.innerHTML = `<span>${t('updateAvailable')}</span><button onclick="window.location.reload()">${t('update')}</button>`; document.body.appendChild(updateMessage); } }); } }); }).catch(err => { console.log('ServiceWorker registration failed:', err); }); }); }
let deferredPrompt; window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredPrompt = e; const installBtn = document.getElementById('installBtn'); if (installBtn) { installBtn.style.display = 'inline-block'; installBtn.addEventListener('click', async () => { if (deferredPrompt) { deferredPrompt.prompt(); const { outcome } = await deferredPrompt.userChoice; deferredPrompt = null; installBtn.style.display = 'none'; } }); } }); window.addEventListener('appinstalled', () => { deferredPrompt = null; const installBtn = document.getElementById('installBtn'); if (installBtn) installBtn.style.display = 'none'; });
function updateOnlineStatus() { const isOnline = navigator.onLine; const offlineBadge = document.querySelector('.offline-badge'); if (offlineBadge) offlineBadge.style.display = isOnline ? 'none' : 'block'; if (!isOnline) document.body.classList.add('offline'); else { document.body.classList.remove('offline'); if (typeof load === 'function') load(); } }
window.addEventListener('online', updateOnlineStatus); window.addEventListener('offline', updateOnlineStatus);

// ============ INITIALIZATION ============
document.addEventListener("DOMContentLoaded", () => {
  updateCartBadge(); updateOnlineStatus(); trackPageView();
  document.querySelectorAll('[data-i18n]').forEach(el => { const key = el.getAttribute('data-i18n'); if (key) el.textContent = t(key); });
  const header = document.querySelector('.site-header');
  if (header && !document.querySelector('.offline-badge')) { const offlineBadge = document.createElement('div'); offlineBadge.className = 'offline-badge'; offlineBadge.textContent = t('offlineMessage'); offlineBadge.style.cssText = 'display:none;background:#ef4444;color:white;text-align:center;padding:6px;font-size:13px;font-weight:500;'; header.after(offlineBadge); }
  const nav = document.querySelector('.main-nav');
  if (nav && !document.getElementById('installBtn')) { const installBtn = document.createElement('button'); installBtn.id = 'installBtn'; installBtn.textContent = t('install'); installBtn.style.cssText = 'display:none;background:#f59e0b;color:white;border:none;padding:8px 16px;border-radius:20px;font-size:14px;font-weight:600;cursor:pointer;margin-left:10px;'; nav.appendChild(installBtn); }
  const toolbar = document.querySelector('.toolbar');
  if (toolbar && !document.querySelector('.settings-bar')) { const settingsBar = document.createElement('div'); settingsBar.innerHTML = renderSettingsBar(); toolbar.after(settingsBar); }
});

// ============ STYLES ============
const newStyles = document.createElement('style');
newStyles.textContent = `
  .update-banner { position:fixed; bottom:20px; left:50%; transform:translateX(-50%); background:#1f2937; color:#fff; padding:12px 24px; border-radius:12px; box-shadow:0 4px 12px rgba(0,0,0,0.3); z-index:10000; display:flex; align-items:center; gap:12px; font-size:14px; }
  .update-banner button { background:#f59e0b; color:#fff; border:none; padding:6px 16px; border-radius:6px; font-weight:600; cursor:pointer; }
  .settings-bar { display:flex; gap:20px; padding:10px 0; justify-content:center; flex-wrap:wrap; border-bottom:1px solid #e5e7eb; margin-bottom:16px; }
  .settings-group { display:flex; align-items:center; gap:8px; font-size:14px; color:#6b7280; }
  .settings-select { padding:4px 8px; border:1px solid #d1d5db; border-radius:6px; font-size:13px; background:#fff; cursor:pointer; }
  .pagination { display:flex; align-items:center; justify-content:center; gap:12px; padding:20px 0; }
  .pagination-btn { padding:8px 16px; border:1px solid #d1d5db; border-radius:8px; background:#fff; cursor:pointer; font-size:14px; transition:all 0.2s; }
  .pagination-btn:hover:not(:disabled) { background:#f59e0b; color:#fff; border-color:#f59e0b; }
  .pagination-btn:disabled { opacity:0.4; cursor:not-allowed; }
  .pagination-info { font-size:14px; color:#6b7280; }
  .share-buttons { display:flex; gap:8px; flex-wrap:wrap; }
  .share-btn { padding:8px 12px; border:1px solid #d1d5db; border-radius:8px; background:#fff; cursor:pointer; font-size:13px; transition:all 0.2s; }
  .share-btn:hover { background:#f3f4f6; }
  
  /* Favorite button */
  .favorite-btn { background:none; border:none; cursor:pointer; font-size:1.2rem; padding:4px 8px; transition:transform 0.2s; }
  .favorite-btn:hover { transform:scale(1.2); }
  .favorite-btn.active { animation:heartPop 0.3s ease; }
  @keyframes heartPop { 0%{transform:scale(1)} 50%{transform:scale(1.3)} 100%{transform:scale(1)} }
  .fav-count { font-size:0.7rem; color:#6b7280; font-family:var(--font-body); }
  
  /* Star rating */
  .star-rating { display:inline-flex; gap:2px; }
  .star { cursor:pointer; font-size:1.3rem; transition:transform 0.15s; }
  .star:hover { transform:scale(1.2); }
  .star.filled { color:#f59e0b; }
  .rating-summary { font-size:0.85rem; color:#f59e0b; }
  
  /* Toast */
  .toast { position:fixed; bottom:20px; left:50%; transform:translateX(-50%); background:#1f2937; color:#fff; padding:10px 20px; border-radius:20px; font-size:14px; z-index:9999; animation:toastIn 0.3s ease, toastOut 0.3s ease 1.7s; }
  @keyframes toastIn { from{opacity:0;transform:translateX(-50%) translateY(20px)} to{opacity:1;transform:translateX(-50%) translateY(0)} }
  @keyframes toastOut { from{opacity:1} to{opacity:0} }
  
  /* Sort select */
  .sort-select { padding:4px 8px; border:1px solid #d1d5db; border-radius:6px; font-size:13px; background:#fff; cursor:pointer; }
`;
document.head.appendChild(newStyles);

// ============ PERFORMANCE (unchanged) ============
document.addEventListener('DOMContentLoaded', () => { document.documentElement.style.scrollBehavior = 'smooth'; document.addEventListener('touchstart', () => {}, { passive: true }); });
function lazyLoadImages() { if ('IntersectionObserver' in window) { const imageObserver = new IntersectionObserver((entries) => { entries.forEach(entry => { if (entry.isIntersecting) { const img = entry.target; if (img.dataset.src) { img.src = img.dataset.src; img.style.backgroundImage = `url('${img.dataset.src}')`; img.removeAttribute('data-src'); } imageObserver.unobserve(img); } }); }, { rootMargin: '100px 0px', threshold: 0.01 }); document.querySelectorAll('[data-src]').forEach(img => imageObserver.observe(img)); } }
function preloadPages() { ['/sell.html', '/cart.html', '/my-listings.html'].forEach(page => { const link = document.createElement('link'); link.rel = 'prefetch'; link.href = page; document.head.appendChild(link); }); }
lazyLoadImages(); preloadPages();
if (performance && performance.mark) { performance.mark('app-ready'); }