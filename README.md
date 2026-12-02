# Diamond Valley Tow & Recovery website

Commercial Next.js website with 30 standalone service, area and business routes. See SERVICES_ARCHITECTURE.md for the route registry and GEOPOST_INTEGRATION.md for the signed, approved GeoPost feed.

Run npm install, npm test, and npm run dev. Run npm run build for the production build. The production hosting environment must set DV_SITE_INDEXABLE=true; preview and development deployments remain non-indexable. Only approved routes are included in the sitemap. Synthetic GeoPost fixtures require an explicit DV_DEMO_FIXTURES=true and are never shown in production. Keep genuine availability and contact information accurate; dispatch confirms service, pricing and coverage. The inquiry form prepares an email rather than promising a confirmed booking.
