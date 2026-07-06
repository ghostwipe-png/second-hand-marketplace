# Second Hand

A simple, self-hosted second-hand marketplace. People post an item (photos,
description, price, WhatsApp number), other people browse, add to a cart,
and either "Buy now" or "Contact seller" — both just open a pre-filled
WhatsApp chat with the seller. There's no payment processing, accounts, or
middleman: it's a digital corkboard.

Built entirely on Cloudflare:
- **Cloudflare Workers** — the API (`src/index.js`)
- **D1** — SQLite database that stores listings
- **R2** — object storage that stores photos
- **Workers Static Assets** — serves the HTML/CSS/JS in `public/`

## Project layout

```
second-hand/
├── wrangler.toml        Worker + D1 + R2 configuration
├── schema.sql            D1 table definition
├── package.json
├── src/
│   └── index.js          API worker (everything under /api/*)
└── public/                Static site (served directly, no build step)
    ├── index.html         Browse / search / filter listings
    ├── sell.html           Post a new listing (with photo upload)
    ├── item.html           Listing detail — Buy now / Add to cart / WhatsApp
    ├── cart.html           Cart — groups items by seller for checkout
    ├── my-listings.html    Mark your own listings sold, or delete them
    ├── css/style.css
    └── js/app.js           Shared API client, cart, and WhatsApp helpers
```

## How selling/buying works

1. **Sell**: the seller fills in title, description, price, category, their
   WhatsApp number (with country code), and up to 4 photos. Photos upload to
   R2 first; the listing itself is then written to D1. The response includes
   a private `secret` for that listing, which the browser stores in
   `localStorage` (under "My listings") so the seller can later mark it sold
   or delete it — no login required.
2. **Browse**: `index.html` calls `GET /api/items` and renders each row as a
   pinned index card. Search and category filters just add query params.
3. **Buy**: on the item page, "Buy now" opens `https://wa.me/<phone>?text=...`
   with a pre-filled purchase message. "Add to cart" stores the item in
   `localStorage` only (no server-side cart). On the cart page, items are
   grouped by seller phone number, and "Checkout" opens one WhatsApp chat per
   seller listing everything the buyer wants from them.

There is no order/payment backend by design — WhatsApp is the checkout. If
you later want real payments, that would slot in as a separate step before
or instead of the WhatsApp handoff.

## Prerequisites

- A Cloudflare account (free tier works)
- [Node.js](https://nodejs.org) 18+
- The Wrangler CLI (installed automatically via `npm install`, or globally
  with `npm install -g wrangler`)

## Setup

```bash
cd second-hand
npm install
wrangler login
```

### 1. Create the D1 database

```bash
npx wrangler d1 create second_hand_db
```

This prints a `database_id`. Copy it into `wrangler.toml`:

```toml
[[d1_databases]]
binding = "DB"
database_name = "second_hand_db"
database_id = "PASTE_YOUR_ID_HERE"
```

Load the schema (remote = your live Cloudflare D1 instance):

```bash
npm run db:init
```

For local development against a local SQLite copy instead:

```bash
npm run db:init:local
```

### 2. Create the R2 bucket

```bash
npx wrangler r2 bucket create second-hand-images
```

The binding is already wired up in `wrangler.toml` as `IMAGES`. No public
bucket URL or CORS config is needed — the Worker itself streams images back
out through `GET /api/images/:key`, so the bucket can stay private.

### 3. Run it locally

```bash
npm run dev
```

Wrangler will start a local dev server (defaults to `http://localhost:8787`)
with a local D1 + R2 simulation. Open it in your browser and try posting a
listing.

### 4. Deploy

```bash
npm run deploy
```

Wrangler prints your live URL, e.g. `https://second-hand.<your-subdomain>.workers.dev`.
Attach a custom domain later from the Cloudflare dashboard if you'd like.

## Configuration notes

- **Max photos per listing**: 4, enforced both in `sell.html` and the
  `/api/items` validation. Change the `.slice(0, 4)` in `src/index.js` and
  the `MAX_PHOTOS` constant in `sell.html` together if you want more.
- **Max photo size**: 6MB per file (`MAX_IMAGE_BYTES` in `src/index.js`).
- **Allowed image types**: JPEG, PNG, WEBP, GIF.
- **Currency**: prices are stored as plain numbers and displayed with a `$`
  prefix in `formatPrice()` (`public/js/app.js`). Swap the symbol/formatting
  there if you're pricing in a different currency.
- **Categories**: defined once in `CATEGORIES` (`src/index.js`) and mirrored
  in `CATEGORY_LABELS` (`public/js/app.js`) plus the `<select>` in
  `index.html`/`sell.html`. Keep all three in sync if you add one.

## Security / moderation notes

This is intentionally a lightweight, account-free marketplace, which comes
with trade-offs worth knowing before you point real traffic at it:

- Anyone with a listing's `secret` can edit/delete it. The secret only ever
  lives in the poster's own browser `localStorage` and is returned once, at
  creation time — there's no way to recover it if it's cleared. Consider
  adding real authentication if that matters for your use case.
- There's no content moderation pipeline. If you expect public/anonymous
  listings at scale, you'll likely want to add basic abuse checks (image
  moderation, rate limiting on `/api/items` and `/api/upload`, etc.) before
  going live broadly. Cloudflare's dashboard lets you attach rate-limiting
  rules to the Worker route directly, with no code changes required.
- Phone numbers are stored in plain text in D1 (needed for the WhatsApp
  links) and are only ever exposed via listings the seller chose to post
  publicly.

## License

Do whatever you'd like with this — it's yours.
