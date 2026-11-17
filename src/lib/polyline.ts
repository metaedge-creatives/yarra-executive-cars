// Decodes a Google encoded polyline into latitude/longitude pairs.
export function decodePolyline(encoded: string): [number, number][] {
  const points: [number, number][] = [];
  let index = 0, lat = 0, lng = 0;
  while (index < encoded.length) {
    for (const axis of [0, 1] as const) {
      let result = 0, shift = 0, byte = 0;
      do {
        if (index >= encoded.length) return points;
        byte = encoded.charCodeAt(index++) - 63;
        result |= (byte & 0x1f) << shift;
        shift += 5;
      } while (byte >= 0x20);
      const delta = result & 1 ? ~(result >> 1) : result >> 1;
      if (axis === 0) lat += delta; else lng += delta;
    }
    points.push([lat / 1e5, lng / 1e5]);
  }
  return points;
}

/** Encode [lat,lng] points with Google's polyline algorithm. */
export function encodePolyline(points: [number, number][]): string {
  let out = "", pLat = 0, pLng = 0;
  const enc = (v: number) => { let n = v < 0 ? ~(v << 1) : v << 1; let s = ""; while (n >= 0x20) { s += String.fromCharCode((0x20 | (n & 0x1f)) + 63); n >>= 5; } return s + String.fromCharCode(n + 63); };
  for (const [lat, lng] of points) { const a = Math.round(lat * 1e5), b = Math.round(lng * 1e5); out += enc(a - pLat) + enc(b - pLng); pLat = a; pLng = b; }
  return out;
}

/** Shorten long routes so the Google static map URL stays within its size limit. */
export function simplifyPolyline(encoded: string, maxPoints = 300): string {
  const pts = decodePolyline(encoded);
  if (pts.length <= maxPoints) return encoded;
  const step = (pts.length - 1) / (maxPoints - 1);
  return encodePolyline(Array.from({ length: maxPoints }, (_, i) => pts[Math.round(i * step)]!));
}
