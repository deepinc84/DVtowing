import {services,areas} from "./registry.mjs";
export const origin="https://dvtowing.ca";
export const production=process.env.DV_SITE_INDEXABLE==="true" && (!process.env.VERCEL_ENV || process.env.VERCEL_ENV==="production");
const approvedServices=new Set(["general-towing","24-7-emergency-towing","flatbed-towing","car-lockout","battery-boost","fuel-delivery","local-hauling","wrecker","motorcycle-towing","rv-towing","equipment-towing"]);
export const indexPaths=["/","/towing-services/","/roadside-assistance/","/service-areas/","/about-us/","/contact-us/","/towing-cost/",...services.filter(s=>approvedServices.has(s.id)).map(s=>s.href),...areas.filter(a=>["black-diamond","turner-valley"].includes(a.id)).map(a=>a.href)];
export const isIndexable=path=>production && indexPaths.includes(path);
