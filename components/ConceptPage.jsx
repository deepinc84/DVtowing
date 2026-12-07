import {isIndexable,origin,production} from "../lib/seo.mjs";
import {notFound} from "next/navigation";
import generated from "../generated/concept-pages.json";
import {readPublicFeed} from "../lib/geopost-store.mjs";
import {selectPosts} from "../lib/geoposts.mjs";
import {HOLIDAY_OFFER} from "../lib/holiday-offer.mjs";
import {getService,getArea} from "../lib/registry.mjs";
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const business={
 name:"Diamond Valley Towing",
 alternateName:"Diamond Valley Tow & Recovery",
 telephone:"+14035610126",
 address:{
  "@type":"PostalAddress",
  streetAddress:"394081 168 St W",
  addressLocality:"Foothills County",
  addressRegion:"AB",
  postalCode:"T0L 0H0",
  addressCountry:"CA"
 },
 hoursLabel:"24/7 towing dispatch",
 mapUrl:"https://www.google.com/maps/search/?api=1&query=Diamond%20Valley%20Towing%20394081%20168%20St%20W&query_place_id=ChIJ18tLImKlcVMR4lw4z10c40I"
};
const businessJsonLd={
 "@context":"https://schema.org",
 "@type":"LocalBusiness",
 "@id":origin+"/#business",
 url:origin+"/",
 name:business.name,
 alternateName:business.alternateName,
 telephone:business.telephone,
 address:business.address,
 hasMap:business.mapUrl,
 openingHoursSpecification:[{
  "@type":"OpeningHoursSpecification",
  dayOfWeek:["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"],
  opens:"00:00",
  closes:"23:59"
 }]
};
const businessDetails='<p><strong>'+esc(business.hoursLabel)+'</strong><br><a href="'+esc(business.mapUrl)+'">'+esc(business.address.streetAddress)+', '+esc(business.address.addressLocality)+', '+esc(business.address.addressRegion)+' '+esc(business.address.postalCode)+'</a><br>Call dispatch before visiting.</p>';
function actualSection(records){return '<section class="geo-section" data-geopost-feed data-source="approved"><div class="wrap"><div class="geo-heading interior-reveal"><div><p class="eyebrow">From the road</p><h2>Recent local work.</h2><p class="geo-intro">Towing and roadside assistance stories from our service area.</p></div></div><div class="geo-track" tabindex="0" role="region" aria-label="Recent service stories">'+records.map(p=>'<article class="geo-card"><div class="geo-image">'+(p.photo?'<img loading="lazy" referrerpolicy="no-referrer" src="'+esc(p.photo.url)+'" alt="'+esc(p.photo.alt)+'">':'<div class="svc-icon">DV</div>')+'</div><div class="geo-copy"><div class="geo-meta">'+esc(getArea(p.areaId).label)+' · <time datetime="'+esc(p.completedOn)+'">'+esc(p.completedOn)+'</time></div><h3>'+esc(p.title)+'</h3><p>'+esc(p.summary)+'</p><div class="geo-links">'+p.serviceIds.map(id=>'<a href="'+esc(getService(id).href)+'">'+esc(getService(id).label)+' →</a>').join('')+'<a href="'+esc(getArea(p.areaId).href)+'">'+esc(getArea(p.areaId).label)+' →</a></div></div></article>').join('')+'</div><div class="geo-bottom"><p>Local service stories, published with approval.</p><div class="geo-controls"><span class="geo-counter" aria-live="polite">'+records.length+' stories</span><button type="button" class="circle geo-prev" aria-label="Previous GeoPost">←</button><button type="button" class="circle geo-next" aria-label="Next GeoPost">→</button></div></div></div></section>';}
export function conceptMetadata(path){const p=generated.pages[path];return p?{title:p.title.replace(" | Concept 07",""),description:p.description,alternates:{canonical:path},robots:{index:isIndexable(path),follow:production}}:{};}
export default async function ConceptPage({path,showHolidayOffer = false}){const p=generated.pages[path];if(!p)notFound();let section="";
if(p.scope){let records=[];try{let feed=await readPublicFeed();if(p.scope.group)feed=feed.filter(x=>x.serviceIds.some(id=>getService(id)?.group===p.scope.group));records=selectPosts(feed,{serviceId:p.scope.serviceId||undefined,areaId:p.scope.areaId||undefined,limit:p.scope.serviceId?3:6});}catch(e){console.warn("GeoPost feed unavailable");}
if(records.length)section=actualSection(records);else if(!production && process.env.DV_DEMO_FIXTURES==="true")section=p.samples||"";else section="";}
let html=p.html.replace("<!--GEOPost_SLOT-->",section);
const contact=path==="/contact-us/";
const home=path==="/";
if(home && showHolidayOffer) {
 const anchor=/<\/section>(?=\s*<div class="ticker-wrap")/;
 if(!anchor.test(html)) throw Error("Holiday offer homepage insertion point not found");
 html=html.replace(anchor,closing=>closing+
  '<section class="dv-offer-banner" aria-label="Holiday towing offer"><div class="wrap">'+
  '<div><strong>'+esc(HOLIDAY_OFFER.title)+'</strong><span>'+esc(HOLIDAY_OFFER.displayDates)+'</span></div>'+
  '<a class="btn ghost" href="'+esc(HOLIDAY_OFFER.path)+'">See the holiday offer <span aria-hidden="true">↗</span></a>'+
  '</div></section>');
}
if(contact){
 const anchor="<p>For non-urgent inquiries, use email.";
 if(!html.includes(anchor)) throw Error("Contact details insertion point not found");
 html=html.replace(anchor,businessDetails+anchor);
}
return <>
 {(home || contact) && <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(businessJsonLd).replace(/</g,"\\u003c")}}/>}
 <div style={{display:"contents"}} dangerouslySetInnerHTML={{__html:html}}/>
 {home && <section className="section wrap" aria-label="Dispatch hours and address"><h2>Dispatch hours and address</h2><div dangerouslySetInnerHTML={{__html:businessDetails}}/></section>}
 </>;}
