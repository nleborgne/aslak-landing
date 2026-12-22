import type { Acquisition } from "@/lib/acquisition";
import type { TrialRequest } from "@/lib/trial-request";

// Make lit ce texte ligne par ligne : un champ libre ne doit pas pouvoir en ajouter
function toSingleLine(value: string) {
  return value.replace(/[\r\n\u0085\u2028\u2029]+/g, " ").trim();
}

export function renderTrialRequestText(
  { name, email, phone, interest }: TrialRequest,
  acquisition: Acquisition,
) {
  return [
    "Nouvelle demande de séance d'essai gratuite",
    "",
    `Nom : ${toSingleLine(name)}`,
    `Email : ${toSingleLine(email)}`,
    `Téléphone : ${toSingleLine(phone)}`,
    `Intérêt : ${interest === "hyrox" ? "Hyrox" : "CrossFit"}`,
    `Acquisition : ${acquisition}`,
    "",
    "Envoyée depuis crossfitaslak.com",
  ].join("\n");
}
