/**
 * Second Hand — API worker.
 *
 *   GET    /api/items            list listings (?q=&category=&sold=0|1&page=&limit=&business=&location=&lat=&lng=&radius=&sort=)
 *   GET    /api/items/:id        one listing (auto-increments views)
 *   POST   /api/items            create a listing (accepts lat, lng)
 *   PATCH  /api/items/:id        update sold status  (needs ?secret=)
 *   DELETE /api/items/:id        delete a listing     (needs ?secret=)
 *   POST   /api/upload           upload one photo -> R2, returns its key
 *   GET    /api/images/:key+     stream a photo back out of R2
 *   POST   /api/analytics        record page views
 *   GET    /app/download         download the Android APK
 *   POST   /api/favorites        add favorite (body: {item_id, device_id})
 *   DELETE /api/favorites        remove favorite (?item_id=&device_id=)
 *   GET    /api/favorites        list favorites (?device_id=)
 *   POST   /api/ratings          add rating (body: {item_id, device_id, rating, review, seller_phone})
 *   GET    /api/ratings/:item_id get ratings for item
 *   GET    /api/items/:id/similar get similar items
 */

const JSON_HEADERS = { "content-type": "application/json; charset=utf-8" };
const MAX_IMAGE_BYTES = 6 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
const CATEGORIES = new Set([
  "electronics", "phones", "furniture", "clothing", "shoes",
  "books", "vehicles", "home", "sports", "kids", "beauty", "other",
]);

const BLOCKED_WORDS = [
  "spam", "scam", "fraud", "illegal", "drugs", "weapons",
  "hate speech", "violence", "gambling", "counterfeit"
];

const RATE_LIMIT = new Map();
const RATE_LIMIT_WINDOW = 60000;
const RATE_LIMIT_MAX = 60;
let lastCleanup = Date.now();

// Earth's radius in kilometers
const EARTH_RADIUS_KM = 6371;

// ============ UTILITY FUNCTIONS ============

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: JSON_HEADERS });
}

function errorResponse(message, status = 400) {
  return json({ error: message }, status);
}

function corsHeaders() {
  return {
    "access-control-allow-origin": "*",
    "access-control-allow-methods": "GET,POST,PATCH,DELETE,OPTIONS",
    "access-control-allow-headers": "content-type, authorization",
    "access-control-max-age": "86400",
  };
}

function withCors(response) {
  const headers = new Headers(response.headers);
  const cors = corsHeaders();
  for (const key in cors) headers.set(key, cors[key]);
  return new Response(response.body, { status: response.status, headers });
}

function addSecurityHeaders(response) {
  const headers = new Headers(response.headers);
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("X-Frame-Options", "DENY");
  headers.set("X-XSS-Protection", "1; mode=block");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=(self)");
  return new Response(response.body, { status: response.status, headers });
}

function newId() {
  return crypto.randomUUID();
}

function sanitize(text) {
  return text.replace(/[<>]/g, "").replace(/javascript:/gi, "").replace(/on\w+=/gi, "").trim();
}

function isValidPhone(phone) {
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 9 || digits.length > 15) return false;
  const validPrefixes = ['254', '255', '256', '250', '257', '1', '44', '91', '234', '27', '971', '86'];
  return validPrefixes.some(prefix => digits.startsWith(prefix));
}

function formatPhone(phone) {
  return '+' + phone.replace(/\D/g, '');
}

function moderateContent(title, description) {
  const content = (title + " " + description).toLowerCase();
  for (const word of BLOCKED_WORDS) {
    if (content.includes(word)) return { approved: false, reason: `Content contains blocked word: ${word}` };
  }
  return { approved: true };
}

function checkRateLimit(ip) {
  const now = Date.now();
  const record = RATE_LIMIT.get(ip);
  if (!record || now > record.resetTime) {
    RATE_LIMIT.set(ip, { count: 1, resetTime: now + RATE_LIMIT_WINDOW });
    return true;
  }
  if (record.count >= RATE_LIMIT_MAX) return false;
  record.count++;
  RATE_LIMIT.set(ip, record);
  return true;
}

function cleanupRateLimits() {
  const now = Date.now();
  for (const [ip, record] of RATE_LIMIT.entries()) {
    if (now > record.resetTime) RATE_LIMIT.delete(ip);
  }
}

function maybeCleanupRateLimits() {
  const now = Date.now();
  if (now - lastCleanup > 300000) { cleanupRateLimits(); lastCleanup = now; }
}

// ============ HAVERSINE DISTANCE CALCULATION ============
function calculateDistance(lat1, lng1, lat2, lng2) {
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_KM * c;
}

function toRad(deg) {
  return deg * (Math.PI / 180);
}

function formatDistance(km) {
  if (km < 1) return `${Math.round(km * 1000)}m away`;
  if (km < 10) return `${km.toFixed(1)}km away`;
  return `${Math.round(km)}km away`;
}

// ============ DATA TRANSFORM ============
function rowToItem(row) {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    price: row.price,
    category: row.category,
    phone: row.phone,
    images: JSON.parse(row.image_keys || "[]"),
    sold: !!row.sold,
    createdAt: row.created_at,
    isBusiness: row.is_business || false,
    businessName: row.business_name || "",
    views: row.views || 0,
    location: row.location || "",
    latitude: row.latitude || 0,
    longitude: row.longitude || 0,
  };
}

function getDeviceId(request) {
  const cookie = request.headers.get("Cookie") || "";
  const match = cookie.match(/device_id=([^;]+)/);
  if (match) return match[1];
  return "anon_" + crypto.randomUUID().substring(0, 8);
}

// ============ HANDLERS ============

async function handleListItems(request, env) {
  const url = new URL(request.url);
  const q = (url.searchParams.get("q") || "").trim();
  const category = (url.searchParams.get("category") || "").trim();
  const soldParam = url.searchParams.get("sold");
  const businessParam = url.searchParams.get("business");
  const locationParam = (url.searchParams.get("location") || "").trim();
  const sortParam = url.searchParams.get("sort") || "newest";
  
  // Geolocation params
  const userLat = parseFloat(url.searchParams.get("lat")) || null;
  const userLng = parseFloat(url.searchParams.get("lng")) || null;
  const radiusKm = parseFloat(url.searchParams.get("radius")) || 50; // default 50km
  
  const page = Math.max(1, parseInt(url.searchParams.get("page")) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(url.searchParams.get("limit")) || 20));
  const offset = (page - 1) * limit;

  let whereClause = "WHERE 1=1";
  const binds = [];
  const countBinds = [];

  if (q) {
    whereClause += " AND (title LIKE ? OR description LIKE ?)";
    const searchTerm = `%${sanitize(q)}%`;
    binds.push(searchTerm, searchTerm);
    countBinds.push(searchTerm, searchTerm);
  }
  if (category && CATEGORIES.has(category)) {
    whereClause += " AND category = ?";
    binds.push(category);
    countBinds.push(category);
  }
  if (soldParam === "0" || soldParam === "1") {
    whereClause += " AND sold = ?";
    binds.push(Number(soldParam));
    countBinds.push(Number(soldParam));
  }
  if (businessParam === "1") {
    whereClause += " AND is_business = 1";
  }
  if (locationParam) {
    whereClause += " AND location LIKE ?";
    const locTerm = `%${sanitize(locationParam)}%`;
    binds.push(locTerm);
    countBinds.push(locTerm);
  }

  // If user location provided, get ALL items and calculate distances in JS
  // (SQLite doesn't have built-in geospatial functions)
  
  let orderBy = "ORDER BY created_at DESC";
  if (sortParam === "popular") orderBy = "ORDER BY views DESC";
  if (sortParam === "price-low") orderBy = "ORDER BY price ASC";
  if (sortParam === "price-high") orderBy = "ORDER BY price DESC";
  if (sortParam === "nearest" && userLat && userLng) orderBy = "ORDER BY created_at DESC"; // We'll sort after

  const countSql = `SELECT COUNT(*) as total FROM items ${whereClause}`;
  const countResult = await env.DB.prepare(countSql).bind(...countBinds).first();
  const total = countResult ? countResult.total : 0;

  const sql = `SELECT * FROM items ${whereClause} ${orderBy} LIMIT ? OFFSET ?`;
  binds.push(limit, offset);

  const stmt = env.DB.prepare(sql).bind(...binds);
  const { results } = await stmt.all();

  let items = results.map(rowToItem);

  // Calculate distances if user location provided
  if (userLat && userLng) {
    items = items.map(item => {
      if (item.latitude && item.longitude) {
        const distance = calculateDistance(userLat, userLng, item.latitude, item.longitude);
        return { ...item, distance, distanceText: formatDistance(distance) };
      }
      return { ...item, distance: null, distanceText: null };
    });

    // Filter by radius
    if (sortParam === "nearest" || radiusKm < 1000) {
      items = items.filter(item => item.distance !== null && item.distance <= radiusKm);
    }

    // Sort by nearest
    if (sortParam === "nearest") {
      items.sort((a, b) => (a.distance || Infinity) - (b.distance || Infinity));
    }
  }

  const response = json({
    items,
    pagination: { page, limit, total, pages: Math.ceil(total / limit), hasNext: offset + limit < total, hasPrev: page > 1 },
    userLocation: userLat && userLng ? { lat: userLat, lng: userLng } : null,
    radius: radiusKm,
  });

  const headers = new Headers(response.headers);
  headers.set("Cache-Control", "public, max-age=30, s-maxage=30");
  return new Response(response.body, { status: response.status, headers });
}

async function handleGetItem(request, env, id) {
  const url = new URL(request.url);
  const userLat = parseFloat(url.searchParams.get("lat")) || null;
  const userLng = parseFloat(url.searchParams.get("lng")) || null;

  await env.DB.prepare("UPDATE items SET views = views + 1 WHERE id = ?").bind(id).run();
  const row = await env.DB.prepare("SELECT * FROM items WHERE id = ?").bind(id).first();
  if (!row) return errorResponse("Listing not found", 404);
  
  const item = rowToItem(row);
  
  // Calculate distance if user location provided
  if (userLat && userLng && item.latitude && item.longitude) {
    item.distance = calculateDistance(userLat, userLng, item.latitude, item.longitude);
    item.distanceText = formatDistance(item.distance);
  }
  
  return json({ item });
}

async function handleCreateItem(request, env) {
  let body;
  try { body = await request.json(); } catch { return errorResponse("Expected JSON body"); }

  const title = sanitize(String(body.title || "").trim());
  const description = sanitize(String(body.description || "").trim());
  const price = Number(body.price);
  const phone = formatPhone(String(body.phone || "").trim());
  const category = String(body.category || "other").trim().toLowerCase();
  const images = Array.isArray(body.images) ? body.images.slice(0, 4) : [];
  const isBusiness = body.isBusiness ? 1 : 0;
  const businessName = sanitize(String(body.businessName || "").trim()).substring(0, 80);
  const location = sanitize(String(body.location || "").trim()).substring(0, 100);
  
  // Geolocation
  const latitude = parseFloat(body.latitude) || 0;
  const longitude = parseFloat(body.longitude) || 0;

  if (title.length < 3 || title.length > 120) return errorResponse("Title must be between 3 and 120 characters");
  if (description.length < 10 || description.length > 2000) return errorResponse("Description must be between 10 and 2000 characters");
  if (!Number.isFinite(price) || price <= 0 || price > 100000000) return errorResponse("Price must be between 1 and 100,000,000");
  if (!isValidPhone(phone)) return errorResponse("Enter a valid phone number with country code (e.g., +254712345678)");
  if (!CATEGORIES.has(category)) return errorResponse(`Category must be one of: ${[...CATEGORIES].join(", ")}`);
  if (!images.every((k) => typeof k === "string" && k.startsWith("items/"))) return errorResponse("Invalid image reference");
  if (isBusiness && !businessName) return errorResponse("Business name is required for business sellers");

  const moderation = moderateContent(title, description);
  if (!moderation.approved) return errorResponse(moderation.reason, 403);

  const id = newId();
  const secret = newId();
  const createdAt = Date.now();

  await env.DB.prepare(
    `INSERT INTO items (id, title, description, price, category, phone, image_keys, secret, sold, created_at, is_business, business_name, views, location, latitude, longitude)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, 0, ?, ?, ?)`
  ).bind(id, title, description, price, category, phone, JSON.stringify(images), secret, createdAt, isBusiness, businessName, location, latitude, longitude).run();

  return json({ 
    item: { id, title, description, price, category, phone, images, sold: false, createdAt, isBusiness: !!isBusiness, businessName, views: 0, location, latitude, longitude }, 
    secret 
  }, 201);
}

async function handleUpdateItem(request, env, id) {
  const url = new URL(request.url);
  const secret = url.searchParams.get("secret") || "";
  if (!secret) return errorResponse("Secret key required", 401);
  const row = await env.DB.prepare("SELECT secret FROM items WHERE id = ?").bind(id).first();
  if (!row) return errorResponse("Listing not found", 404);
  if (row.secret !== secret) return errorResponse("Invalid manage key for this listing", 403);
  let body;
  try { body = await request.json(); } catch { return errorResponse("Expected JSON body"); }
  if (typeof body.sold !== "boolean") return errorResponse("Provide { sold: true|false }");
  await env.DB.prepare("UPDATE items SET sold = ? WHERE id = ?").bind(body.sold ? 1 : 0, id).run();
  return json({ ok: true, sold: body.sold });
}

async function handleDeleteItem(request, env, id) {
  const url = new URL(request.url);
  const secret = url.searchParams.get("secret") || "";
  if (!secret) return errorResponse("Secret key required", 401);
  const row = await env.DB.prepare("SELECT secret, image_keys FROM items WHERE id = ?").bind(id).first();
  if (!row) return errorResponse("Listing not found", 404);
  if (row.secret !== secret) return errorResponse("Invalid manage key for this listing", 403);
  const keys = JSON.parse(row.image_keys || "[]");
  await Promise.all(keys.map((k) => env.IMAGES.delete(k).catch(() => {})));
  await env.DB.prepare("DELETE FROM favorites WHERE item_id = ?").bind(id).run();
  await env.DB.prepare("DELETE FROM ratings WHERE item_id = ?").bind(id).run();
  await env.DB.prepare("DELETE FROM items WHERE id = ?").bind(id).run();
  return json({ ok: true });
}

async function handleUpload(request, env) {
  const contentType = request.headers.get("content-type") || "";
  if (!contentType.includes("multipart/form-data")) return errorResponse("Expected multipart/form-data");
  const form = await request.formData();
  const file = form.get("file");
  if (!file || typeof file === "string") return errorResponse("Missing 'file' field");
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) return errorResponse("Only JPEG, PNG, WEBP or GIF allowed");
  if (file.size > MAX_IMAGE_BYTES) return errorResponse("Image must be smaller than 6MB");
  const buffer = await file.arrayBuffer();
  const signature = new Uint8Array(buffer.slice(0, 4));
  const magicBytes = { 'ffd8ffe0': 'jpg', 'ffd8ffe1': 'jpg', 'ffd8ffe2': 'jpg', '89504e47': 'png', '52494646': 'webp', '47494638': 'gif' };
  const hex = Array.from(signature).map(b => b.toString(16).padStart(2, '0')).join('');
  const detectedExt = magicBytes[hex];
  if (!detectedExt) return errorResponse("Invalid image file");
  const key = `items/${newId()}.${detectedExt}`;
  await env.IMAGES.put(key, buffer, { httpMetadata: { contentType: file.type || `image/${detectedExt}` } });
  return json({ key, url: `/api/images/${key}` }, 201);
}

async function handleImageGet(env, key) {
  const object = await env.IMAGES.get(key);
  if (!object) return errorResponse("Image not found", 404);
  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set("etag", object.httpEtag);
  headers.set("cache-control", "public, max-age=31536000, immutable");
  headers.set("x-robots-tag", "noindex");
  return new Response(object.body, { headers });
}

async function handleAnalytics(request, env) {
  try {
    const body = await request.json();
    console.log(JSON.stringify({ type: 'pageview', page: body.page || '/', timestamp: body.timestamp || Date.now() }));
    return json({ ok: true });
  } catch { return errorResponse("Invalid analytics data"); }
}

// ============ FAVORITES (unchanged) ============
async function handleAddFavorite(request, env) {
  let body;
  try { body = await request.json(); } catch { return errorResponse("Expected JSON body"); }
  const itemId = sanitize(String(body.item_id || ""));
  const deviceId = sanitize(String(body.device_id || getDeviceId(request)));
  if (!itemId) return errorResponse("item_id required");
  const exists = await env.DB.prepare("SELECT id FROM favorites WHERE item_id = ? AND device_id = ?").bind(itemId, deviceId).first();
  if (exists) return json({ ok: true, message: "Already favorited" });
  await env.DB.prepare("INSERT INTO favorites (id, item_id, device_id, created_at) VALUES (?, ?, ?, ?)").bind(newId(), itemId, deviceId, Date.now()).run();
  const count = await env.DB.prepare("SELECT COUNT(*) as count FROM favorites WHERE item_id = ?").bind(itemId).first();
  return json({ ok: true, favorites: count.count }, 201);
}

async function handleRemoveFavorite(request, env) {
  const url = new URL(request.url);
  const itemId = url.searchParams.get("item_id") || "";
  const deviceId = url.searchParams.get("device_id") || getDeviceId(request);
  if (!itemId) return errorResponse("item_id required");
  await env.DB.prepare("DELETE FROM favorites WHERE item_id = ? AND device_id = ?").bind(itemId, deviceId).run();
  const count = await env.DB.prepare("SELECT COUNT(*) as count FROM favorites WHERE item_id = ?").bind(itemId).first();
  return json({ ok: true, favorites: count.count });
}

async function handleGetFavorites(request, env) {
  const url = new URL(request.url);
  const deviceId = url.searchParams.get("device_id") || getDeviceId(request);
  const { results } = await env.DB.prepare("SELECT items.* FROM favorites JOIN items ON favorites.item_id = items.id WHERE favorites.device_id = ? ORDER BY favorites.created_at DESC LIMIT 100").bind(deviceId).all();
  return json({ items: results.map(rowToItem) });
}

async function handleCheckFavorite(request, env) {
  const url = new URL(request.url);
  const itemId = url.searchParams.get("item_id") || "";
  const deviceId = url.searchParams.get("device_id") || getDeviceId(request);
  if (!itemId) return errorResponse("item_id required");
  const count = await env.DB.prepare("SELECT COUNT(*) as count FROM favorites WHERE item_id = ? AND device_id = ?").bind(itemId, deviceId).first();
  const total = await env.DB.prepare("SELECT COUNT(*) as count FROM favorites WHERE item_id = ?").bind(itemId).first();
  return json({ isFavorited: count.count > 0, totalFavorites: total.count });
}

// ============ RATINGS (unchanged) ============
async function handleAddRating(request, env) {
  let body;
  try { body = await request.json(); } catch { return errorResponse("Expected JSON body"); }
  const itemId = sanitize(String(body.item_id || ""));
  const deviceId = sanitize(String(body.device_id || getDeviceId(request)));
  const rating = parseInt(body.rating);
  const review = sanitize(String(body.review || "").trim()).substring(0, 500);
  const sellerPhone = sanitize(String(body.seller_phone || ""));
  if (!itemId || !sellerPhone) return errorResponse("item_id and seller_phone required");
  if (rating < 1 || rating > 5) return errorResponse("Rating must be 1-5");
  const exists = await env.DB.prepare("SELECT id FROM ratings WHERE item_id = ? AND device_id = ?").bind(itemId, deviceId).first();
  if (exists) {
    await env.DB.prepare("UPDATE ratings SET rating = ?, review = ?, created_at = ? WHERE item_id = ? AND device_id = ?").bind(rating, review, Date.now(), itemId, deviceId).run();
  } else {
    await env.DB.prepare("INSERT INTO ratings (id, item_id, device_id, rating, review, seller_phone, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)").bind(newId(), itemId, deviceId, rating, review, sellerPhone, Date.now()).run();
  }
  const stats = await env.DB.prepare("SELECT AVG(rating) as avg, COUNT(*) as count FROM ratings WHERE item_id = ?").bind(itemId).first();
  return json({ ok: true, average: Math.round(stats.avg * 10) / 10, count: stats.count });
}

async function handleGetRatings(request, env, itemId) {
  const { results } = await env.DB.prepare("SELECT * FROM ratings WHERE item_id = ? ORDER BY created_at DESC LIMIT 50").bind(itemId).all();
  const stats = await env.DB.prepare("SELECT AVG(rating) as avg, COUNT(*) as count FROM ratings WHERE item_id = ?").bind(itemId).first();
  return json({ ratings: results, average: Math.round((stats.avg || 0) * 10) / 10, count: stats.count || 0 });
}

// ============ SIMILAR ITEMS ============
async function handleSimilarItems(env, id) {
  const item = await env.DB.prepare("SELECT category FROM items WHERE id = ?").bind(id).first();
  if (!item) return errorResponse("Listing not found", 404);
  const { results } = await env.DB.prepare("SELECT * FROM items WHERE category = ? AND id != ? AND sold = 0 ORDER BY created_at DESC LIMIT 6").bind(item.category, id).all();
  return json({ items: results.map(rowToItem) });
}

// ============ APK DOWNLOAD ============
async function handleApkDownload(env) {
  const object = await env.IMAGES.get("app/second-hand.apk");
  if (!object) return errorResponse("APK not found", 404);
  const headers = new Headers();
  headers.set("Content-Type", "application/vnd.android.package-archive");
  headers.set("Content-Disposition", 'attachment; filename="Second-Hand.apk"');
  headers.set("Cache-Control", "public, max-age=86400");
  headers.set("Content-Length", object.size);
  return new Response(object.body, { headers });
}

// ============ MAIN EXPORT ============
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const { pathname } = url;
    const method = request.method;
    const ip = request.headers.get("CF-Connecting-IP") || "unknown";
    
    maybeCleanupRateLimits();
    if (method === "OPTIONS") return withCors(new Response(null, { status: 204 }));
    if (!pathname.startsWith("/api/images/") && !pathname.startsWith("/api/analytics") && pathname !== "/app/download") {
      if (!checkRateLimit(ip)) return withCors(addSecurityHeaders(errorResponse("Too many requests", 429)));
    }

    try {
      if (pathname === "/app/download" && method === "GET") return await handleApkDownload(env);
      if (pathname.startsWith("/api/images/") && method === "GET") {
        const key = decodeURIComponent(pathname.slice("/api/images/".length));
        return withCors(await handleImageGet(env, key));
      }
      if (pathname === "/api/upload" && method === "POST") return withCors(addSecurityHeaders(await handleUpload(request, env)));
      if (pathname === "/api/analytics" && method === "POST") return withCors(await handleAnalytics(request, env));
      
      // Favorites
      if (pathname === "/api/favorites" && method === "POST") return withCors(addSecurityHeaders(await handleAddFavorite(request, env)));
      if (pathname === "/api/favorites" && method === "DELETE") return withCors(addSecurityHeaders(await handleRemoveFavorite(request, env)));
      if (pathname === "/api/favorites" && method === "GET") return withCors(await handleGetFavorites(request, env));
      if (pathname === "/api/favorites/check" && method === "GET") return withCors(await handleCheckFavorite(request, env));
      
      // Ratings
      const ratingsMatch = pathname.match(/^\/api\/ratings\/([^/]+)$/);
      if (pathname === "/api/ratings" && method === "POST") return withCors(addSecurityHeaders(await handleAddRating(request, env)));
      if (ratingsMatch && method === "GET") return withCors(await handleGetRatings(request, env, ratingsMatch[1]));
      
      // Similar
      const similarMatch = pathname.match(/^\/api\/items\/([^/]+)\/similar$/);
      if (similarMatch && method === "GET") return withCors(await handleSimilarItems(env, similarMatch[1]));
      
      // Items
      if (pathname === "/api/items" && method === "GET") return withCors(addSecurityHeaders(await handleListItems(request, env)));
      if (pathname === "/api/items" && method === "POST") return withCors(addSecurityHeaders(await handleCreateItem(request, env)));
      
      const itemMatch = pathname.match(/^\/api\/items\/([^/]+)$/);
      if (itemMatch) {
        const itemId = itemMatch[1];
        if (method === "GET") return withCors(addSecurityHeaders(await handleGetItem(request, env, itemId)));
        if (method === "PATCH") return withCors(addSecurityHeaders(await handleUpdateItem(request, env, itemId)));
        if (method === "DELETE") return withCors(addSecurityHeaders(await handleDeleteItem(request, env, itemId)));
      }

      return withCors(addSecurityHeaders(errorResponse("Not found", 404)));
    } catch (err) {
      console.error(`Error: ${err.message}`, err.stack);
      return withCors(addSecurityHeaders(errorResponse("Internal server error", 500)));
    }
  },
};