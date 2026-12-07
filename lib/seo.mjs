import {services,areas} from "./registry.mjs";
export const origin="https://dvtowing.ca";
export const production=process.env.DV_SITE_INDEXABLE==="true" && (!process.env.VERCEL_ENV || process.env.VERCEL_ENV==="production");
// These are the compiled customer pages, not API, demo URLs, or redirects.
// Diamond Valley is represented by the existing homepage canonical.
export const indexPaths=["/","/towing-services/","/roadside-assistance/","/service-areas/","/about-us/","/contact-us/","/towing-cost/",...services.map(s=>s.href),...areas.filter(a=>a.href!=="/").map(a=>a.href)];
export const isIndexable=path=>production && indexPaths.includes(path);
