import { GeoPoint } from "@/types/trip";

/** Normalized province keys for grouping itinerary items to the correct leg of the trip. */
export type AngolaProvinceId =
  | "luanda"
  | "bengo"
  | "zaire"
  | "uige"
  | "malanje"
  | "cuanza-norte"
  | "cuanza-sul"
  | "huambo"
  | "benguela"
  | "huila"
  | "namibe"
  | "cabinda"
  | "lunda-norte"
  | "lunda-sul"
  | "moxico"
  | "cuando-cubango"
  | "bie";

interface ProvincePatternRule {
  id: AngolaProvinceId;
  /** First match wins — list more specific place names before broad province labels. */
  pattern: RegExp;
}

const PROVINCE_PATTERN_RULES: ProvincePatternRule[] = [
  { id: "malanje", pattern: /malanje|kalandula|cucusse|quicasse|cambundi/i },
  {
    id: "bengo",
    pattern: /bengo|caxito|muxima|quixaxe|dande|kissama|ambriz|parque\s+nacional\s+da\s+kissama|panguila/i,
  },
  {
    id: "zaire",
    pattern: /zaire|soyo|nzeto|n['']?zeto|cuimba|mbanza[\s-]?congo|tomboco|nóqui/i,
  },
  { id: "uige", pattern: /u[ií]ge|negage|buengas|piri|damba|bembe/i },
  { id: "cuanza-norte", pattern: /cuanza[\s-]?norte|ndalatando|ngonguembo|pemba/i },
  { id: "cuanza-sul", pattern: /cuanza[\s-]?sul|sumbe|waku kungo|gabela/i },
  { id: "huambo", pattern: /huambo|bacita|écaca/i },
  { id: "benguela", pattern: /benguela|lobito|baía\s+farta|catumbela/i },
  { id: "huila", pattern: /hu[ií]la|lubango|humpata|chibia/i },
  { id: "namibe", pattern: /namibe|tombua|moçâmedes/i },
  { id: "cabinda", pattern: /cabinda(?!\s+norte)/i },
  { id: "lunda-norte", pattern: /lunda[\s-]?norte|dundo|lucapa/i },
  { id: "lunda-sul", pattern: /lunda[\s-]?sul|saurimo/i },
  { id: "moxico", pattern: /moxico|luena|cazombo/i },
  { id: "cuando-cubango", pattern: /cuando|cubango|menongue|kuito[\s-]?cuanavale/i },
  { id: "bie", pattern: /bié|\bbie\b|kuito|camacupa/i },
  {
    id: "luanda",
    pattern:
      /luanda|cacuaco|viana|talatona|kilamba|epic sana|kinaxixi|benfica|samba|kilamba\s+kiaxi|belas|ingombota/i,
  },
];

/** Rough bounding boxes (WGS84). More specific polygons first where boxes overlap. */
const PROVINCE_BBOXES: {
  id: AngolaProvinceId;
  minLat: number;
  maxLat: number;
  minLng: number;
  maxLng: number;
}[] = [
  { id: "luanda", minLat: -9.2, maxLat: -8.65, minLng: 13.05, maxLng: 13.55 },
  { id: "bengo", minLat: -8.95, maxLat: -8.35, minLng: 13.35, maxLng: 14.45 },
  { id: "zaire", minLat: -8.0, maxLat: -5.9, minLng: 12.6, maxLng: 14.35 },
  { id: "uige", minLat: -8.35, maxLat: -6.05, minLng: 14.75, maxLng: 16.45 },
  { id: "malanje", minLat: -10.2, maxLat: -8.95, minLng: 15.35, maxLng: 17.45 },
  { id: "cuanza-norte", minLat: -9.95, maxLat: -8.25, minLng: 14.35, maxLng: 15.75 },
  { id: "cuanza-sul", minLat: -12.2, maxLat: -10.35, minLng: 13.55, maxLng: 15.05 },
  { id: "huambo", minLat: -13.35, maxLat: -11.95, minLng: 14.95, maxLng: 16.45 },
  { id: "benguela", minLat: -12.95, maxLat: -12.15, minLng: 13.05, maxLng: 14.25 },
  { id: "huila", minLat: -15.35, maxLat: -14.45, minLng: 13.35, maxLng: 15.25 },
  { id: "namibe", minLat: -15.75, maxLat: -14.65, minLng: 11.65, maxLng: 12.65 },
  { id: "cabinda", minLat: -5.95, maxLat: -5.05, minLng: 12.05, maxLng: 12.45 },
];

function labelBlob(point: GeoPoint): string {
  return [point.name, point.address ?? ""].filter(Boolean).join(" ");
}

export function inferProvinceId(point: GeoPoint): AngolaProvinceId | null {
  const text = labelBlob(point);
  for (const { id, pattern } of PROVINCE_PATTERN_RULES) {
    if (pattern.test(text)) return id;
  }
  for (const box of PROVINCE_BBOXES) {
    if (point.lat >= box.minLat && point.lat <= box.maxLat && point.lng >= box.minLng && point.lng <= box.maxLng) {
      return box.id;
    }
  }
  return null;
}

export function provinceLabelPt(id: AngolaProvinceId): string {
  const labels: Record<AngolaProvinceId, string> = {
    luanda: "Luanda",
    bengo: "Bengo",
    zaire: "Zaire",
    uige: "Uíge",
    malanje: "Malanje",
    "cuanza-norte": "Cuanza Norte",
    "cuanza-sul": "Cuanza Sul",
    huambo: "Huambo",
    benguela: "Benguela",
    huila: "Huíla",
    namibe: "Namibe",
    cabinda: "Cabinda",
    "lunda-norte": "Lunda Norte",
    "lunda-sul": "Lunda Sul",
    moxico: "Moxico",
    "cuando-cubango": "Cuando Cubango",
    bie: "Bié",
  };
  return labels[id];
}
