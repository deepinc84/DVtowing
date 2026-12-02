import {origin,production,indexPaths} from "../lib/seo.mjs";
export default function sitemap(){return production?indexPaths.map(path=>({url:origin+path})):[];}
