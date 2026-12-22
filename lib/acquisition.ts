import { z } from "zod";

export const acquisitionSchema = z
  .enum([
    "chatgpt_ads",
    "google_ads",
    "meta_ads",
    "recherche_naturelle",
    "inconnue",
  ])
  .catch("inconnue");

export type Acquisition = z.infer<typeof acquisitionSchema>;

const SITE_ORIGINS = [
  "https://crossfitaslak.com",
  "https://www.crossfitaslak.com",
];
const SEARCH_ENGINES = [
  "google",
  "bing",
  "yahoo",
  "duckduckgo",
  "ecosia",
  "qwant",
];
const META_SOURCES = ["facebook", "instagram", "meta", "fb", "ig"];
const PAID_MEDIUMS = ["cpc", "ppc", "paid"];
const GOOGLE_CLICK_IDS = ["gclid", "gbraid", "wbraid"];
const CAMPAIGN_PARAMS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
];

export function isCampaignArrival(params: Pick<URLSearchParams, "getAll">) {
  return CAMPAIGN_PARAMS.every((key) => {
    const values = params.getAll(key);
    return values.length === 1 && values[0] !== "";
  });
}

// Indication tirée du lien, pas une conversion certifiée : au moindre doute, "inconnue"
export function getAcquisition(
  href: string,
  measurementAllowed: boolean,
): Acquisition {
  if (!measurementAllowed) {
    return "inconnue";
  }

  const { origin, searchParams } = new URL(href);
  if (!SITE_ORIGINS.includes(origin)) {
    return "inconnue";
  }

  const isRepeated = (key: string) => searchParams.getAll(key).length > 1;
  if (
    ["utm_source", "utm_medium", "fbclid", ...GOOGLE_CLICK_IDS].some(isRepeated)
  ) {
    return "inconnue";
  }

  const read = (key: string) =>
    (searchParams.get(key) ?? "").trim().toLowerCase();
  const source = read("utm_source");
  const medium = read("utm_medium").replace(/[- ]/g, "_");
  const hasGoogleClick = GOOGLE_CLICK_IDS.some((key) => read(key) !== "");
  const hasMetaClick = read("fbclid") !== "";
  const isPaid = PAID_MEDIUMS.includes(medium);
  const isPaidSearch = isPaid || medium === "paid_search";
  const isMetaSource = META_SOURCES.includes(source);

  if (hasGoogleClick) {
    const isContradicted =
      hasMetaClick ||
      (source !== "" && source !== "google") ||
      (medium !== "" && !isPaidSearch);
    return isContradicted ? "inconnue" : "google_ads";
  }
  // fbclid est aussi ajouté aux liens non sponsorisés : seul, il ne prouve rien
  if (hasMetaClick && !isMetaSource) {
    return "inconnue";
  }
  if (source === "chatgpt" && medium === "paid") {
    return "chatgpt_ads";
  }
  if (source === "google" && isPaidSearch) {
    return "google_ads";
  }
  if (isMetaSource && (isPaid || medium === "paid_social")) {
    return "meta_ads";
  }
  if (SEARCH_ENGINES.includes(source) && medium === "organic") {
    return "recherche_naturelle";
  }
  return "inconnue";
}
