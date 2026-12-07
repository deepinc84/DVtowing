import { cache } from "react";
import { connection } from "next/server";
import { origin, production } from "../../lib/seo.mjs";
import { HOLIDAY_OFFER as offer, holidayOfferSchema, holidayOfferState } from "../../lib/holiday-offer.mjs";

const getCurrentTime = cache(async () => {
  await connection();
  return Date.now();
});
const descriptions = {
  active: "Get 15% off towing with Diamond Valley Towing from December 7, 2026 through January 5, 2027. Call dispatch to confirm whether your tow qualifies.",
  upcoming: "Check back December 7 for Diamond Valley Towing’s holiday offer.",
  expired: "Diamond Valley Towing’s holiday offer ended January 5, 2027. Find towing services or call dispatch for a current quote.",
};

export async function generateMetadata() {
  const state = holidayOfferState(await getCurrentTime());
  const active = state === "active";
  const title = (active ? "15% Off Towing | Holiday Offer" : "Holiday Towing Offer") + " | Diamond Valley Towing";
  const description = descriptions[state] || descriptions.expired;
  return {
    title, description,
    alternates: { canonical: origin + offer.path },
    robots: { index: production && active, follow: production },
    ...(active ? { openGraph: { title, description, url: origin + offer.path, images: [{ url: origin + offer.image, width: 1254, height: 1254, alt: "Diamond Valley Towing holiday offer" }] } } : {})
  };
}

export default async function HolidayOfferPage() {
  const now = await getCurrentTime();
  const state = holidayOfferState(now);
  const active = state === "active";
  const schema = holidayOfferSchema(origin, now);

  return <main className="dv-offer-page" id="main">
    {schema && <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(schema).replace(/</g, "\\u003c")}} />}
    <section className={"wrap dv-offer-layout" + (active ? " dv-offer-layout--active" : "")} aria-labelledby="holiday-heading">
      <div className="dv-offer-copy">
        <nav aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true"> / </span><span aria-current="page">Holiday offer</span></nav>
        <p className="eyebrow">Diamond Valley Towing</p>
        <h1 id="holiday-heading">{active ? offer.title : state === "upcoming" ? "Holiday towing offer starts December 7" : "The holiday towing offer has ended"}</h1>
        {active ? <>
          <p className="dv-offer-dates">{offer.displayDates}, Mountain Time.</p>
          <p>Need a tow over the holidays? Call Diamond Valley Towing to confirm whether your tow qualifies for 15% off and get a quote before arranging service.</p>
          <aside aria-label="What to tell dispatch">
            <h2>What dispatch needs to know</h2>
            <p>Share your pickup location, the vehicle type and where it needs to go. Tell dispatch you’re asking about the holiday towing offer.</p>
          </aside>
        </> : <p>{descriptions[state] || descriptions.expired}</p>}
        <div className="dv-offer-actions">
          <a className="btn red" href="tel:+14035610126">Call dispatch · (403) 561-0126</a>
          <a className="btn ghost" href="/towing-services/">Browse towing services</a>
        </div>
      </div>
      {active && <img className="dv-offer-image" src={offer.image} width={1254} height={1254} fetchPriority="high" alt="Diamond Valley Towing holiday artwork offering 15% off towing from December 7, 2026 through January 5, 2027." />}
    </section>
  </main>;
}
