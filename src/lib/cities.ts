export interface City {
  name: string;
  hindi: string;
  /** Name in the local script, when that isn't Hindi/Devanagari. */
  local?: { text: string; lang: string };
  lat: number;
  lon: number;
  /** Other names in current use. The news search covers these too. */
  alsoKnownAs?: string[];
  /** District names a geocoder returns for this city. Used for matching only. */
  districts?: string[];
}

export const FALLBACK_CITY = "Delhi";

export const CITIES: City[] = [
  { name: "Ahmedabad", hindi: "अहमदाबाद", local: { text: "અમદાવાદ", lang: "gu" }, lat: 23.02, lon: 72.57 },
  { name: "Amritsar", hindi: "अमृतसर", local: { text: "ਅੰਮ੍ਰਿਤਸਰ", lang: "pa" }, lat: 31.63, lon: 74.87 },
  { name: "Bengaluru", hindi: "बेंगलूरु", local: { text: "ಬೆಂಗಳೂರು", lang: "kn" }, lat: 12.97, lon: 77.59, alsoKnownAs: ["Bangalore"] },
  { name: "Bhopal", hindi: "भोपाल", lat: 23.26, lon: 77.41 },
  { name: "Bhubaneswar", hindi: "भुवनेश्वर", local: { text: "ଭୁବନେଶ୍ୱର", lang: "or" }, lat: 20.3, lon: 85.82, districts: ["Khordha", "Khurda"] },
  { name: "Chandigarh", hindi: "चंडीगढ़", local: { text: "ਚੰਡੀਗੜ੍ਹ", lang: "pa" }, lat: 30.73, lon: 76.78 },
  { name: "Chennai", hindi: "चेन्नई", local: { text: "சென்னை", lang: "ta" }, lat: 13.08, lon: 80.27, districts: ["Madras"] },
  { name: "Coimbatore", hindi: "कोयंबटूर", local: { text: "கோயம்புத்தூர்", lang: "ta" }, lat: 11.02, lon: 76.96 },
  { name: "Dehradun", hindi: "देहरादून", lat: 30.32, lon: 78.03 },
  { name: "Delhi", hindi: "दिल्ली", local: { text: "ਦਿੱਲੀ", lang: "pa" }, lat: 28.61, lon: 77.21, districts: ["New Delhi", "Central Delhi", "North Delhi", "South Delhi", "East Delhi", "West Delhi", "North East Delhi", "North West Delhi", "South East Delhi", "South West Delhi", "Shahdara"] },
  { name: "Guwahati", hindi: "गुवाहाटी", local: { text: "গুৱাহাটী", lang: "as" }, lat: 26.14, lon: 91.74, districts: ["Kamrup Metropolitan"] },
  { name: "Hyderabad", hindi: "हैदराबाद", local: { text: "హైదరాబాద్", lang: "te" }, lat: 17.39, lon: 78.49 },
  { name: "Indore", hindi: "इंदौर", lat: 22.72, lon: 75.86 },
  { name: "Jaipur", hindi: "जयपुर", lat: 26.91, lon: 75.79 },
  { name: "Kanpur", hindi: "कानपुर", lat: 26.45, lon: 80.33, districts: ["Kanpur Nagar"] },
  { name: "Kochi", hindi: "कोच्चि", local: { text: "കൊച്ചി", lang: "ml" }, lat: 9.93, lon: 76.27, alsoKnownAs: ["Cochin"], districts: ["Ernakulam"] },
  { name: "Kolkata", hindi: "कोलकाता", local: { text: "কলকাতা", lang: "bn" }, lat: 22.57, lon: 88.36, districts: ["Calcutta"] },
  { name: "Lucknow", hindi: "लखनऊ", lat: 26.85, lon: 80.95 },
  { name: "Mumbai", hindi: "मुंबई", lat: 19.08, lon: 72.88, districts: ["Bombay", "Mumbai City", "Mumbai Suburban"] },
  { name: "Nagpur", hindi: "नागपुर", lat: 21.15, lon: 79.09 },
  { name: "Patna", hindi: "पटना", lat: 25.59, lon: 85.14 },
  { name: "Pune", hindi: "पुणे", lat: 18.52, lon: 73.86, districts: ["Poona"] },
  { name: "Raipur", hindi: "रायपुर", lat: 21.25, lon: 81.63 },
  { name: "Ranchi", hindi: "राँची", lat: 23.34, lon: 85.31 },
  { name: "Surat", hindi: "सूरत", local: { text: "સુરત", lang: "gu" }, lat: 21.17, lon: 72.83 },
  { name: "Thiruvananthapuram", hindi: "तिरुवनंतपुरम", local: { text: "തിരുവനന്തപുരം", lang: "ml" }, lat: 8.52, lon: 76.94, alsoKnownAs: ["Trivandrum"] },
  { name: "Varanasi", hindi: "वाराणसी", lat: 25.32, lon: 82.97, districts: ["Banaras", "Kashi"] },
  { name: "Visakhapatnam", hindi: "विशाखपट्टनम", local: { text: "విశాఖపట్నం", lang: "te" }, lat: 17.69, lon: 83.22, alsoKnownAs: ["Vizag"] },
];

const byName = new Map<string, City>();
for (const city of CITIES) {
  for (const name of [city.name, ...(city.alsoKnownAs ?? []), ...(city.districts ?? [])]) {
    byName.set(name.toLowerCase(), city);
  }
}

export function findCity(name: string): City | undefined {
  return byName.get(name.trim().toLowerCase());
}

const MAX_CITY_LENGTH = 60;

/**
 * Turns whatever was typed (or put in the URL) into a safe place name.
 * Quotes and brackets are operators in the news search, so they are dropped.
 * Returns null when nothing usable is left.
 */
export function cleanCityName(input: string | null | undefined): string | null {
  if (!input) return null;
  const cleaned = input
    .normalize("NFC")
    .replace(/[^\p{L}\p{M}\p{N}\s.'-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAX_CITY_LENGTH)
    .trim();
  if (!/\p{L}/u.test(cleaned)) return null;

  const known = findCity(cleaned);
  if (known) return known.name;
  return cleaned.replace(/(^|[\s-])(\p{Ll})/gu, (_, gap: string, letter: string) => gap + letter.toUpperCase());
}

/** "Pune District" and "Bangalore Urban" are poor search terms; "Pune" and "Bengaluru" are good ones. */
export function cityFromDistrict(district: string): string | null {
  const known = findCity(district);
  if (known) return known.name;
  return cleanCityName(district.replace(/\s+(district|division|urban|rural|metropolitan)\b.*$/i, ""));
}

const EARTH_RADIUS_KM = 6371;
const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

function distanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(a));
}

/** Nearest listed city, or null when none is close enough to count as local. */
export function nearestCity(lat: number, lon: number, withinKm = 100): City | null {
  let best: City | null = null;
  let bestDistance = withinKm;
  for (const city of CITIES) {
    const distance = distanceKm(lat, lon, city.lat, city.lon);
    if (distance <= bestDistance) {
      best = city;
      bestDistance = distance;
    }
  }
  return best;
}

export function newsPath(city: string): string {
  return `/news?city=${encodeURIComponent(city)}`;
}
