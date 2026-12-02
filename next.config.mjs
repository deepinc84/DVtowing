import {production} from "./lib/seo.mjs";
const config={trailingSlash:true,poweredByHeader:false,async headers(){return [{source:"/:path*",headers:[...(!production?[{key:"X-Robots-Tag",value:"noindex, nofollow"}]:[]),{key:"Referrer-Policy",value:"strict-origin-when-cross-origin"}]}];},async redirects(){return [{source:"/services/",destination:"/towing-services/",permanent:true}];}};
export default config;
