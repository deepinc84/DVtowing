import {ready,validate,submit} from "../../../lib/dispatch.mjs";
import {services} from "../../../lib/registry.mjs";
export const runtime="nodejs";
const catalog=Object.assign(Object.create(null),Object.fromEntries(services.map(s=>[s.id,s.label])));
const reply=(error,status)=>Response.json({error},{status,headers:{"Cache-Control":"no-store"}});
export async function POST(request){
  if(!ready(process.env))return reply("Online inquiries are unavailable. Please call dispatch or send an email.",503);
  const origin=request.headers.get("Origin");
  const expected=process.env.VERCEL_ENV==="preview"&&process.env.VERCEL_URL ? ["https://"+process.env.VERCEL_URL] :
    ["https://dvtowing.ca","https://www.dvtowing.ca"];
  if(!expected.includes(origin))return reply("Use the towing website to submit this form.",403);
  if(!/^application\/json(?:\s*;|$)/i.test(request.headers.get("content-type")||""))return reply("Expected JSON.",415);
  const reader=request.body?.getReader();
  if(!reader)return reply("Missing form data.",400);
  try{
    let size=0;const chunks=[];
    while(true){
      const {value,done}=await reader.read();
      if(done)break;
      size+=value.length;
      if(size>4096){await reader.cancel();return reply("Request too large.",413);}
      chunks.push(Buffer.from(value));
    }
    let raw;
    try{raw=JSON.parse(Buffer.concat(chunks).toString("utf8"));}catch{return reply("Invalid form data.",400);}
    const input=validate(raw,catalog);
    if(!input)return reply("Check the pickup, vehicle, service, callback and consent fields.",400);
    if(!await submit(input,process.env))return reply("Could not confirm your inquiry was accepted. Please call dispatch.",502);
    return Response.json({accepted:true},{status:202,headers:{"Cache-Control":"no-store"}});
  }catch{return reply("Could not confirm your inquiry was accepted. Please call dispatch.",503);}
}
