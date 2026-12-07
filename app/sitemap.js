import {origin,production,indexPaths} from "../lib/seo.mjs";
import {holidaySitemapPaths} from "../lib/holiday-offer.mjs";
export const dynamic = "force-dynamic";
export default function sitemap(){
  return production ? holidaySitemapPaths(indexPaths).map(path=>({url:origin+path})) : [];
}
