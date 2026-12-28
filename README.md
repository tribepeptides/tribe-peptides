# Tribe Compound Fieldguide

Public product and information website for Tribe Peptide Research.

## Development

```sh
npm install
npm run dev
```

The site runs without Supabase or NOWPayments credentials. Catalog pages, quality standards, resources, contact details, and policies work out of the box. Researcher sign-in stays unavailable until those services are configured. Checkout uses Caravel Pay and stores orders in the app database. On first checkout for an HTTPS site, the server connects that origin to Caravel Pay and keeps the merchant secret on the server.

## Production

```sh
npm run build
npm start
```
