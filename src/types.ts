export type Lens =
  | "home"
  | "access"
  | "costs"
  | "opportunities"
  | "atlas"
  | "ownership"
  | "prices"
  | "flows"
  | "library"
  | "coverage";
export interface Facility {
  id: string;
  name: string;
  city: string;
  state: string;
  zip: string;
  address: string;
  type: string;
  ownership: string;
  rating: string;
  emergency: string;
  lat: number | null;
  lon: number | null;
  ownerCount: number;
  payment: number | null;
  discharges: number | null;
}
export interface Owner {
  id: string;
  ownerId: string;
  name: string;
  type: string;
  role: string;
  percentage: number | null;
  since: string | null;
  enrollmentId: string;
  privateEquity: string;
  relatedFacilities?: number;
}
export interface Price {
  id: string;
  ccn: string;
  drg: string;
  description: string;
  discharges: number;
  charge: number;
  payment: number;
  medicare: number;
  year: number;
  name?: string;
  city?: string;
  state?: string;
}
export interface Source {
  id: string;
  title: string;
  url: string;
  landing: string;
  modified: string;
  period: string;
  retrieved: string;
  status: string;
  rows: number;
  bytes: number;
  sha256: string;
  note?: string;
}
export interface Stats {
  facilities: number;
  states: number;
  owners: number;
  linkedFacilities: number;
  prices: number;
  pricedFacilities: number;
  located: number;
  totalPayments: number;
  sources: Source[];
  stateStats: StateStats[];
}
export interface StateStats {
  state: string;
  count: number;
  owners: number;
  priced: number;
  payment: number;
}
export interface MapPoint {
  zip: string;
  lat: number;
  lon: number;
  count: number;
  ownerCount: number;
  payment: number;
  state: string;
  city: string;
  ccn: string;
}
export interface FacilityDetail {
  facility: Facility;
  owners: Owner[];
  prices: Price[];
  ownerTotal: number;
  priceTotal: number;
  enrollments: { id: string; name: string; npi: string; ccn: string }[];
}
export interface SearchResponse {
  results: Facility[];
  total: number;
  offset: number;
  limit: number;
}
export interface PriceResponse {
  results: Price[];
  total: number;
  median: number;
  min: number;
  max: number;
  description: string;
  drg: string;
  year: number;
  offset: number;
  limit: number;
}
export interface NheRow {
  label: string;
  values: Record<string, number>;
}
export interface NheData {
  source: string;
  title: string;
  year: number;
  units: string;
  years: Record<string, NheRow[]>;
  history: { year: number; billions: number; hospitalBillions: number }[];
}
export interface Video {
  id: string;
  title: string;
  url: string;
  duration: number;
  transcriptStatus: string;
}
export interface Investigation {
  version: 1;
  name: string;
  lens: Lens;
  state: string;
  facilityId: string | null;
  drg: string;
  year: number;
  notes: string;
  countyId?: string | null;
  discipline?: "primary" | "dental" | "mental";
}
export interface Scene extends Investigation {
  sceneId: string;
}
