import "server-only";
import { cityFromDistrict, nearestCity } from "./cities";

interface OpenCageResponse {
  results?: { components?: Record<string, string | undefined> }[];
}

/**
 * Coordinates to city. Asks OpenCage first; if there is no key or the call
 * fails, falls back to the nearest city in our own list.
 */
export async function cityFromCoordinates(lat: number, lon: number): Promise<string | null> {
  // NEXT_PUBLIC_GEO_API_KEY is the old name. It still works, but only the server reads it now.
  const key = process.env.GEO_API_KEY || process.env.NEXT_PUBLIC_GEO_API_KEY;
  if (key) {
    try {
      const params = new URLSearchParams({
        key,
        // Two decimals is about 1 km: enough to find a district, not a home.
        q: `${lat.toFixed(2)},${lon.toFixed(2)}`,
        language: "en",
        limit: "1",
        no_annotations: "1",
        no_record: "1",
      });
      const response = await fetch(`https://api.opencagedata.com/geocode/v1/json?${params}`, {
        cache: "no-store",
        signal: AbortSignal.timeout(6000),
      });
      if (response.ok) {
        const data = (await response.json()) as OpenCageResponse;
        const place = data.results?.[0]?.components;
        const district = place?.state_district ?? place?._normalized_city ?? place?.county ?? place?.state;
        const city = district ? cityFromDistrict(district) : null;
        if (city) return city;
      } else {
        console.error(`OpenCage answered ${response.status}`);
      }
    } catch (error) {
      console.error("OpenCage request failed:", error instanceof Error ? error.name : "unknown error");
    }
  }
  return nearestCity(lat, lon)?.name ?? null;
}
