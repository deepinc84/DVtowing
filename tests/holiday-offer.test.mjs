import assert from "node:assert/strict";
import {test} from "node:test";
import {HOLIDAY_OFFER,holidayOfferSchema,holidayOfferState,holidaySitemapPaths} from "../lib/holiday-offer.mjs";

const at = input => Date.parse(input);

test("holiday offer runs entire Calgary calendar dates, through January 5",()=>{
  assert.equal(holidayOfferState(at("2026-12-07T06:59:59.999Z")),"upcoming");
  assert.equal(holidayOfferState(at("2026-12-07T07:00:00.000Z")),"active");
  assert.equal(holidayOfferState(at("2027-01-06T06:59:59.999Z")),"active");
  assert.equal(holidayOfferState(at("2027-01-06T07:00:00.000Z")),"expired");
  assert.equal(holidayOfferState(NaN),"unavailable");
});

test("sitemap and schema suppress the offer after the cutoff",()=>{
  const routes=["/","/towing-services/"];
  const active=at("2027-01-06T06:59:59.999Z");
  const expired=at("2027-01-06T07:00:00.000Z");
  assert.deepEqual(holidaySitemapPaths(routes,active),[...routes,HOLIDAY_OFFER.path]);
  assert.deepEqual(holidaySitemapPaths(routes,expired),routes);
  assert.deepEqual(routes,["/","/towing-services/"]);
  const obj=holidayOfferSchema("https://dvtowing.ca",active);
  assert.equal(obj["@type"],"Offer");
  assert.equal(obj.itemOffered.name,"Towing");
  assert.equal(obj.validThrough,"2027-01-05T23:59:59.999-07:00");
  assert.equal(obj.price,undefined);
  assert.equal(obj.priceSpecification,undefined);
  assert.equal(holidayOfferSchema("https://dvtowing.ca",expired),null);
});
