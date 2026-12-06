import assert from "node:assert/strict";
import {test} from "node:test";
import {ready,validate,submit,INBOX} from "../lib/dispatch.mjs";
const env={DV_DISPATCH_ONLINE:"true",DV_DISPATCH_RATE_LIMIT_READY:"true",DV_RESEND_API_KEY:"test",DV_DISPATCH_FROM:"dispatch@dvtowing.ca"};
const s=Object.assign(Object.create(null),{"flatbed-towing":"Flatbed towing"});
const p={key:"8a665ac7-6506-4e85-9808-156bb613d8a0",location:"Test location",vehicle:"Motorcycle",phone:"403-555-0102",service:"flatbed-towing",consent:true};
test("hard off until sender, rate control and enablement are configured",()=>{
 assert.equal(ready(env),true);
 for(const key of Object.keys(env))assert.equal(ready({...env,[key]:""}),false);
 assert.equal(ready({...env,DV_DISPATCH_FROM:"dispatch@trustedexteriors.ca"}),false);
});
test("rejects invalid fields and formats a non-booking inquiry",()=>{
 for(const pair of [["consent",false],["phone","1"],["location","a".repeat(221)],["vehicle","Other"],["website","filled"],["service","constructor"],["key","fake"]])
   assert.equal(validate({...p,[pair[0]]:pair[1]},s),null);
 assert.match(validate(p,s).text,/not a confirmed booking/);
});
test("only attaches the fixed DV address and uses Resend acceptance, never a customer supplied recipient",async()=>{
 const input=validate({...p,to:"another@example.invalid"},s);
 assert.equal(await submit(input,env,async(url,config)=>{
  assert.equal(url,"https://api.resend.com/emails");
  assert.equal(config.headers["Idempotency-Key"],"dv-dispatch/"+p.key);
  assert.deepEqual(JSON.parse(config.body).to,[INBOX]);
  return Response.json({id:"test-id"});
 }),true);
 assert.equal(await submit(input,env,async()=>Response.json({error:"sender unverified"},{status:403})),false);
 assert.equal(await submit(input,env,async()=>Response.json({})),false);
});
