export const INBOX = "info@dvtowing.ca";
export const VEHICLES = ["Car, SUV or light truck","Motorcycle","RV or camper","Equipment or other"];
const clean = (x,n) => typeof x === "string" && x.trim().length<=n ? x.trim().replace(/[\r\n\u0000-\u001f]+/g," ") : "";
export function ready(e) {
  return e.DV_DISPATCH_ONLINE==="true" && e.DV_DISPATCH_RATE_LIMIT_READY==="true" &&
    !!e.DV_RESEND_API_KEY && /^[-+.a-z0-9]+@(?:[a-z0-9-]+\.)?dvtowing\.ca$/i.test(e.DV_DISPATCH_FROM||"");
}
export function validate(body, services) {
  if(!body || typeof body!=="object" || Array.isArray(body) || body.consent!==true || body.website) return null;
  const location=clean(body.location,220),vehicle=clean(body.vehicle,45),phone=clean(body.phone,30),service=clean(body.service,80),key=clean(body.key,36);
  const digits=phone.replace(/[^0-9]/g,"");
  if(!location || !VEHICLES.includes(vehicle) || !services[service] ||
    !/^\+?[\d ().-]+$/.test(phone) || digits.length<10 || digits.length>15 ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(key)) return null;
  return {text:["Non-urgent website inquiry (not a confirmed booking)","Pickup: "+location,"Vehicle: "+vehicle,"Service: "+services[service],"Callback: "+phone].join("\n"),key};
}
export async function submit(input, env, http=fetch) {
  const r=await http("https://api.resend.com/emails",{
    method:"POST",cache:"no-store",signal:AbortSignal.timeout(7000),
    headers:{Authorization:"Bearer "+env.DV_RESEND_API_KEY,"Content-Type":"application/json","Idempotency-Key":"dv-dispatch/"+input.key},
    body:JSON.stringify({from:env.DV_DISPATCH_FROM,to:[INBOX],subject:"Non-urgent towing inquiry",text:input.text})
  });
  if(!r.ok)return false;
  const payload=await r.json();
  return typeof payload?.id==="string" && payload.id.length>0;
}
