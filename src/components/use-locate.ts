"use client";

import { useCallback, useState } from "react";

function currentPosition(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) reject(new Error("Geolocation is not available"));
    else navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 10_000, maximumAge: 10 * 60_000 });
  });
}

/** Resolves to the visitor's city, or null when it can't be found or they said no. */
export async function locateCity(): Promise<string | null> {
  try {
    const { coords } = await currentPosition();
    const response = await fetch("/api/locate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ latitude: coords.latitude, longitude: coords.longitude }),
    });
    if (!response.ok) return null;
    const { city } = (await response.json()) as { city: string | null };
    return city;
  } catch {
    return null;
  }
}

export function useLocate(onFound: (city: string) => void) {
  const [state, setState] = useState<"idle" | "locating" | "failed">("idle");
  const locate = useCallback(async () => {
    setState("locating");
    const city = await locateCity();
    setState(city ? "idle" : "failed");
    if (city) onFound(city);
  }, [onFound]);
  return { state, locate };
}
