import { cityFromCoordinates } from "@/lib/geocode";

function isCoordinate(value: unknown, limit: number): value is number {
  return typeof value === "number" && Number.isFinite(value) && Math.abs(value) <= limit;
}

export async function POST(request: Request) {
  let body: { latitude?: unknown; longitude?: unknown } | null;
  try {
    body = await request.json();
  } catch {
    body = null;
  }
  if (!isCoordinate(body?.latitude, 90) || !isCoordinate(body?.longitude, 180)) {
    return Response.json({ error: "Send a numeric latitude and longitude." }, { status: 400 });
  }
  return Response.json({ city: await cityFromCoordinates(body.latitude, body.longitude) });
}
