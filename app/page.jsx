import ConceptPage,{conceptMetadata} from "../components/ConceptPage";
import {connection} from "next/server";
import {holidayOfferState} from "../lib/holiday-offer.mjs";
export function generateMetadata(){return conceptMetadata("/");}
export default async function Page(){
  await connection(); // Campaign availability cannot be served from a previously cached page.
  return <ConceptPage path="/" showHolidayOffer={holidayOfferState() === "active"}/>;
}
