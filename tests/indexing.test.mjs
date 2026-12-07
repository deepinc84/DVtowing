import assert from "node:assert/strict";
import {spawnSync} from "node:child_process";
import {test} from "node:test";
import {services,areas} from "../lib/registry.mjs";
import {holidaySitemapPaths} from "../lib/holiday-offer.mjs";

const canonicalPaths=["/","/towing-services/","/roadside-assistance/","/service-areas/","/about-us/","/contact-us/","/towing-cost/",...services.map(item=>item.href),...areas.filter(item=>item.id!=="diamond-valley").map(item=>item.href)];
const excludedPaths=["/api/geoposts/","/admin/","/does-not-exist/","/services/","/service-areas/diamond-valley/","/general-towing","/okotoks/","/service-areas/okotoks/?ref=site"];
const sample=JSON.stringify([...canonicalPaths,...excludedPaths]);
for (const [label,flag,environment,enabled] of [
 ["production","true","production",true],
 ["preview ignoring a set index flag","true","preview",false],
 ["production without an index flag",undefined,"production",false],
 ["development without an index flag",undefined,undefined,false],
]) {
 test(label+" uses only the public canonical route inventory",()=>{
  const env={...process.env};
  if(flag===undefined)delete env.DV_SITE_INDEXABLE;else env.DV_SITE_INDEXABLE=flag;
  if(environment===undefined)delete env.VERCEL_ENV;else env.VERCEL_ENV=environment;
  const child=spawnSync(process.execPath,["--input-type=module","-e", 'import {indexPaths,isIndexable,production} from "./lib/seo.mjs";import sitemap from "./app/sitemap.js";import robots from "./app/robots.js";process.stdout.write(JSON.stringify({paths:indexPaths,results:'+sample+'.map(isIndexable),production,sitemap:sitemap(),robots:robots()}));'],{env,cwd:new URL("../",import.meta.url),encoding:"utf8"});
  assert.equal(child.status,0,child.stderr);
  const out=JSON.parse(child.stdout);
  assert.equal(out.paths.length,30);
  assert.equal(new Set(out.paths).size,30);
  assert.deepEqual([...out.paths].sort(),[...canonicalPaths].sort());
  assert.equal(out.production,enabled);
  assert.equal(out.results.length,canonicalPaths.length+excludedPaths.length);
  assert.ok(out.results.slice(0,canonicalPaths.length).every(value=>value===enabled));
  assert.ok(out.results.slice(canonicalPaths.length).every(value=>value===false));
  assert.deepEqual(out.sitemap.map(entry=>entry.url),enabled?holidaySitemapPaths(canonicalPaths).map(path=>"https://dvtowing.ca"+path):[]);
  assert.equal(out.robots.rules.disallow,enabled?"/api/":"/");
 });
}
