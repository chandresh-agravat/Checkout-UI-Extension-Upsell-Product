# Checkout Upsell - Dynamic Collection (Checkout UI Extension)

This repo contains a Checkout UI Extension that fetches products from a collection
(using the Storefront API) and displays them in a horizontal upsell slider inside checkout.

## Files
- extensions/checkout-upsell/shopify.extension.toml
- extensions/checkout-upsell/src/Checkout.jsx
- package.json (root) - minimal for development

## Setup & Development

1. Install dependencies:
   npm install

2. Create a development app and configure your Storefront access token:
   - In the Shopify Admin: Settings -> Apps and sales channels -> Develop apps for your store
   - Create an app and enable Storefront API access with `Read products and collections`
   - Copy the Storefront access token

3. Set environment variables or replace placeholders in `extensions/checkout-upsell/src/Checkout.jsx`:
   - STORE_DOMAIN (e.g. your-store.myshopify.com)
   - STOREFRONT_TOKEN (Storefront access token)
   - COLLECTION_HANDLE (collection handle to fetch)

4. Start the app:
   shopify app dev

5. Enable and test the extension in your development store checkout.

## GitHub
Create a new repo and push:
git init
git add .
git commit -m "Add checkout upsell extension"
# create repo on GitHub and push per your flow

## Notes & Caveats
- Some checkout extension capabilities require a Shopify Plus store.
- `applyCartLinesChange` may not work with some accelerated checkouts; handle errors gracefully.
- Use server-side Admin API if you prefer secrets on the server (recommended for production).
