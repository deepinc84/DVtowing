import {origin,production} from "../lib/seo.mjs";
export default function robots(){return production?{rules:{userAgent:"*",allow:"/",disallow:"/api/"},sitemap:origin+"/sitemap.xml",host:origin}:{rules:{userAgent:"*",disallow:"/"}};}
