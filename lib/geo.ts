/**
 * GPS route math — shared by the client recorder (live stats) and the server
 * (authoritative recompute on save, mirroring the price_amount trust model).
 *
 * Route point shape: [lng, lat, epochMs] — GeoJSON axis order, timestamp in ms.
 */

/**
 * OpenFreeMap basemap provider (MapLibre GL style JSON URL).
 * No API key or registration required. Attribution is added automatically.
 */
export const OPENFREEMAP_STYLE_URL =
  "https://tiles.openfreemap.org/styles/liberty";

export type RoutePoint = [number, number, number];

const EARTH_RADIUS_M = 6_371_008.8;

/** Great-circle distance between two coordinates in meters (Haversine). */
export function haversineM(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const toRad = Math.PI / 180;
  const dLat = (lat2 - lat1) * toRad;
  const dLng = (lng2 - lng1) * toRad;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * toRad) * Math.cos(lat2 * toRad) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(a)));
}

/** Total route length in meters, summing consecutive point pairs. */
export function routeDistanceM(points: RoutePoint[]): number {
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    total += haversineM(
      points[i - 1][1],
      points[i - 1][0],
      points[i][1],
      points[i][0],
    );
  }
  return total;
}

export function formatDistance(meters: number): string {
  if (meters < 1000) return `${Math.round(meters)} ม.`;
  return `${(meters / 1000).toFixed(2)} กม.`;
}

/** mm:ss for a duration in seconds. */
export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

/** min/km pace; returns "—" when distance is negligible. */
export function formatPace(distanceM: number, durationS: number): string {
  if (distanceM < 10 || durationS < 1) return "—";
  const secPerKm = durationS / (distanceM / 1000);
  const min = Math.floor(secPerKm / 60);
  const sec = Math.round(secPerKm % 60);
  return sec === 60 ? `${min + 1}:00 นาที/กม.` : `${min}:${String(sec).padStart(2, "0")} นาที/กม.`;
}
