import type { Investigation, Lens, NheRow } from "./types";
export const STATE_NAMES: Record<string, string> = {
  AL: "Alabama",
  AK: "Alaska",
  AZ: "Arizona",
  AR: "Arkansas",
  CA: "California",
  CO: "Colorado",
  CT: "Connecticut",
  DE: "Delaware",
  DC: "District of Columbia",
  FL: "Florida",
  GA: "Georgia",
  HI: "Hawaii",
  ID: "Idaho",
  IL: "Illinois",
  IN: "Indiana",
  IA: "Iowa",
  KS: "Kansas",
  KY: "Kentucky",
  LA: "Louisiana",
  ME: "Maine",
  MD: "Maryland",
  MA: "Massachusetts",
  MI: "Michigan",
  MN: "Minnesota",
  MS: "Mississippi",
  MO: "Missouri",
  MT: "Montana",
  NE: "Nebraska",
  NV: "Nevada",
  NH: "New Hampshire",
  NJ: "New Jersey",
  NM: "New Mexico",
  NY: "New York",
  NC: "North Carolina",
  ND: "North Dakota",
  OH: "Ohio",
  OK: "Oklahoma",
  OR: "Oregon",
  PA: "Pennsylvania",
  RI: "Rhode Island",
  SC: "South Carolina",
  SD: "South Dakota",
  TN: "Tennessee",
  TX: "Texas",
  UT: "Utah",
  VT: "Vermont",
  VA: "Virginia",
  WA: "Washington",
  WV: "West Virginia",
  WI: "Wisconsin",
  WY: "Wyoming",
};
export const FIPS: Record<string, string> = {
  "01": "AL",
  "02": "AK",
  "04": "AZ",
  "05": "AR",
  "06": "CA",
  "08": "CO",
  "09": "CT",
  "10": "DE",
  "11": "DC",
  "12": "FL",
  "13": "GA",
  "15": "HI",
  "16": "ID",
  "17": "IL",
  "18": "IN",
  "19": "IA",
  "20": "KS",
  "21": "KY",
  "22": "LA",
  "23": "ME",
  "24": "MD",
  "25": "MA",
  "26": "MI",
  "27": "MN",
  "28": "MS",
  "29": "MO",
  "30": "MT",
  "31": "NE",
  "32": "NV",
  "33": "NH",
  "34": "NJ",
  "35": "NM",
  "36": "NY",
  "37": "NC",
  "38": "ND",
  "39": "OH",
  "40": "OK",
  "41": "OR",
  "42": "PA",
  "44": "RI",
  "45": "SC",
  "46": "SD",
  "47": "TN",
  "48": "TX",
  "49": "UT",
  "50": "VT",
  "51": "VA",
  "53": "WA",
  "54": "WV",
  "55": "WI",
  "56": "WY",
};
export const titleCase = (s: string) =>
  s
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .replace(/\bLlc\b/g, "LLC")
    .replace(/\bHca\b/g, "HCA")
    .replace(/\bVa\b/g, "VA");
export const number = (n: number) => new Intl.NumberFormat("en-US").format(n);
export const money = (cents: number | null | undefined, compact = false) =>
  cents == null
    ? "Not reported"
    : new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: compact ? 1 : 0,
        notation: compact ? "compact" : "standard",
      }).format(cents / 100);
export function toCents(raw: string): number | null {
  const m = raw
    .trim()
    .replace(/,/g, "")
    .match(/^(-?)(\d+)(?:\.(\d+))?$/);
  if (!m) return null;
  const fraction = (m[3] ?? "").padEnd(3, "0");
  const value =
    Number(m[2]) * 100 +
    Number(fraction.slice(0, 2)) +
    (Number(fraction[2]) >= 5 ? 1 : 0);
  return Number.isSafeInteger(value) ? value * (m[1] ? -1 : 1) : null;
}
export function allocate(totalCents: number, weights: number[]): number[] {
  if (
    !Number.isSafeInteger(totalCents) ||
    totalCents < 0 ||
    weights.some((w) => !Number.isFinite(w) || w < 0)
  )
    throw Error("Invalid allocation");
  const sum = weights.reduce((a, b) => a + b, 0);
  if (sum === 0) return weights.map(() => 0);
  const exact = weights.map((w) => (totalCents * w) / sum),
    base = exact.map(Math.floor);
  let rest = totalCents - base.reduce((a, b) => a + b, 0);
  const ranks = exact
    .map((v, i) => ({ i, r: v - base[i] }))
    .sort((a, b) => b.r - a.r || a.i - b.i);
  for (let j = 0; j < rest; j++) base[ranks[j % ranks.length].i]++;
  return base;
}
export function scenario(
  allowed: number,
  deductibleRemaining: number,
  coinsurance: number,
  oopRemaining: number,
) {
  if (
    ![allowed, deductibleRemaining, oopRemaining].every(
      (v) => Number.isSafeInteger(v) && v >= 0,
    ) ||
    !Number.isFinite(coinsurance) ||
    coinsurance < 0 ||
    coinsurance > 100
  )
    throw Error("Invalid scenario input");
  const deductible = Math.min(allowed, deductibleRemaining);
  const uncapped =
    deductible + Math.round(((allowed - deductible) * coinsurance) / 100);
  const patient = Math.min(uncapped, oopRemaining);
  return { patient, plan: allowed - patient, total: allowed };
}
const lenses: Lens[] = [
  "home",
  "access",
  "costs",
  "opportunities",
  "atlas",
  "ownership",
  "prices",
  "flows",
  "library",
  "coverage",
];
export const defaultInvestigation: Investigation = {
  version: 1,
  name: "Untitled investigation",
  lens: "home",
  state: "",
  facilityId: null,
  drg: "470",
  year: 2024,
  notes: "",
};
export function parseInvestigation(value: unknown): Investigation {
  if (!value || typeof value !== "object") throw Error("Invalid investigation");
  const x = value as Record<string, unknown>;
  if (
    x.version !== 1 ||
    !lenses.includes(x.lens as Lens) ||
    typeof x.name !== "string" ||
    x.name.length > 120 ||
    typeof x.notes !== "string" ||
    x.notes.length > 12000 ||
    typeof x.state !== "string" ||
    (x.state && !STATE_NAMES[x.state]) ||
    !(
      x.facilityId === null ||
      (typeof x.facilityId === "string" &&
        /^[A-Za-z0-9]{6}$/.test(x.facilityId))
    ) ||
    typeof x.drg !== "string" ||
    !/^\d{3}$/.test(x.drg) ||
    !Number.isInteger(x.year) ||
    Number(x.year) < 2017 ||
    Number(x.year) > 2024
  )
    throw Error("Unsupported investigation format");
  return {
    version: 1,
    name: x.name,
    lens: x.lens as Lens,
    state: x.state,
    facilityId: x.facilityId as string | null,
    drg: x.drg,
    year: Number(x.year),
    notes: x.notes,
    countyId:
      typeof x.countyId === "string" && /^\d{5}$/.test(x.countyId)
        ? x.countyId
        : null,
    discipline:
      x.discipline === "dental" || x.discipline === "mental"
        ? x.discipline
        : "primary",
  };
}
/** Public links allowlist public selections. Free text never leaves in a URL. */
export function publicInvestigation(x: Investigation): Investigation {
  const parsed = parseInvestigation(x);
  return {
    version: 1,
    name: "Public investigation",
    notes: "",
    lens: parsed.lens,
    state: parsed.state,
    facilityId: parsed.facilityId,
    drg: parsed.drg,
    year: parsed.year,
    countyId: parsed.countyId,
    discipline: parsed.discipline,
  };
}
export function encodeInvestigation(x: Investigation) {
  const {
    name: _name,
    notes: _notes,
    ...publicFields
  } = publicInvestigation(x);
  return "#investigation=" + encodeURIComponent(JSON.stringify(publicFields));
}
export function decodeInvestigation(hash: string) {
  if (hash.length > 30000) throw Error("Investigation link is too large");
  const value = JSON.parse(
    decodeURIComponent(hash.replace(/^#investigation=/, "")),
  );
  return publicInvestigation({
    ...value,
    name: "Public investigation",
    notes: "",
  });
}
export function selectMoneyRows(rows: NheRow[]) {
  const find = (name: string) =>
    rows.find((r) => r.label.startsWith(name))?.values.B ?? 0;
  const groups = [
    { label: "Hospital care", value: find("Hospital Care"), color: "#6ed4c5" },
    {
      label: "Physician & clinical",
      value: find("Physician and Clinical"),
      color: "#76b7e8",
    },
    {
      label: "Prescription drugs",
      value: find("Prescription Drugs"),
      color: "#b59de9",
    },
    {
      label: "Long-term & home care",
      value: find("Nursing Care") + find("Home Health Care"),
      color: "#d8ae6a",
    },
    {
      label: "Other health services",
      value:
        find("Other Professional") +
        find("Dental Services") +
        find("Other Health, Residential"),
      color: "#89bca4",
    },
    {
      label: "Medical products",
      value: find("Durable Medical") + find("Other Non-Durable"),
      color: "#729baa",
    },
    {
      label: "Administration & insurance",
      value: find("Government Administration") + find("Non-Medical Insurance"),
      color: "#c899a0",
    },
    {
      label: "Public health & investment",
      value: find("Government Public Health") + find("Investment"),
      color: "#96a9c0",
    },
  ];
  return groups;
}
