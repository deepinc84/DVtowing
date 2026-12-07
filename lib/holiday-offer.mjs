export const HOLIDAY_OFFER = Object.freeze({
  path: "/holiday-offer/",
  start: "2026-12-07T00:00:00-07:00",
  endExclusive: "2027-01-06T00:00:00-07:00",
  lastValidTime: "2027-01-05T23:59:59.999-07:00",
  displayDates: "December 7, 2026 through January 5, 2027",
  title: "15% off towing this holiday season",
  image: "/promotions/dv-holiday-2026.webp",
});
const startsAt = Date.parse(HOLIDAY_OFFER.start);
const expiresAt = Date.parse(HOLIDAY_OFFER.endExclusive);
export function holidayOfferState(now = Date.now()) {
  if (!Number.isFinite(now)) return "unavailable";
  if (now < startsAt) return "upcoming";
  return now < expiresAt ? "active" : "expired";
}
export function holidayOfferSchema(origin, now = Date.now()) {
  if (holidayOfferState(now) !== "active") return null;
  return {
    "@context": "https://schema.org",
    "@type": "Offer",
    "@id": origin + HOLIDAY_OFFER.path + "#offer",
    url: origin + HOLIDAY_OFFER.path,
    name: HOLIDAY_OFFER.title,
    description: "Call Diamond Valley Towing to confirm whether your tow qualifies and get a quote.",
    image: origin + HOLIDAY_OFFER.image,
    validFrom: HOLIDAY_OFFER.start,
    validThrough: HOLIDAY_OFFER.lastValidTime,
    seller: { "@id": origin + "/#business" },
    itemOffered: { "@type": "Service", name: "Towing" },
  };
}
export function holidaySitemapPaths(basePaths, now = Date.now()) {
  return holidayOfferState(now) === "active" ? [...basePaths, HOLIDAY_OFFER.path] : basePaths;
}
