import { useMemo } from 'react';
import { MapPin, Route } from 'lucide-react';
import { decodePolyline } from '@/lib/polyline';
import { cn } from '@/lib/utils';

type Props = { polyline?: string | null | undefined; mapImage?: string | null | undefined; pickup: string; destination: string; className?: string | undefined };

/** Route view: Google's map image when available, otherwise an outline drawn from Google's measured route. */
export function RouteMap({ polyline, mapImage, pickup, destination, className }: Props) {
  const drawn = useMemo(() => {
    if (!polyline) return null;
    const pts = decodePolyline(polyline);
    if (pts.length < 2) return null;
    const meanLat = pts.reduce((a, p) => a + p[0], 0) / pts.length;
    const k = Math.cos((meanLat * Math.PI) / 180);
    const xy: [number, number][] = pts.map(([lat, lng]) => [lng * k, -lat]);
    const xs = xy.map(p => p[0]), ys = xy.map(p => p[1]);
    const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const W = 640, H = 360, pad = 48;
    const scale = Math.min((W - pad * 2) / Math.max(maxX - minX, 1e-6), (H - pad * 2) / Math.max(maxY - minY, 1e-6));
    const ox = (W - (maxX - minX) * scale) / 2, oy = (H - (maxY - minY) * scale) / 2;
    const proj: [number, number][] = xy.map(([x, y]) => [ox + (x - minX) * scale, oy + (y - minY) * scale]);
    return { d: proj.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' '), start: proj[0] ?? [0, 0], end: proj[proj.length - 1] ?? [0, 0] };
  }, [polyline]);
  const googleLink = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(pickup)}&destination=${encodeURIComponent(destination)}&travelmode=driving`;

  if (!mapImage && !drawn) return <div className={cn('flex min-h-[260px] flex-col items-center justify-center rounded-lg border border-dashed border-border bg-secondary/40 px-6 py-10 text-center', className)}><Route className="h-10 w-10 text-primary" /><p className="mt-4 text-lg font-medium">Route map</p><p className="mt-2 max-w-sm text-base text-muted-foreground">Calculate a point-to-point fare to see your route here.</p></div>;

  return <figure className={cn('route-map overflow-hidden rounded-lg border border-border bg-card shadow-sm', className)}>
    {mapImage ? <img src={mapImage} alt={`Driving route from ${pickup} to ${destination}`} className="aspect-[16/9] w-full object-cover" /> : drawn && <svg viewBox="0 0 640 360" role="img" aria-label={`Driving route from ${pickup} to ${destination}`} className="aspect-[16/9] w-full bg-secondary/60">
      <defs><pattern id="route-grid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" className="fill-none stroke-border" strokeWidth="1" /></pattern></defs>
      <rect width="640" height="360" fill="url(#route-grid)" />
      <path d={drawn.d} className="fill-none stroke-primary/20" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" />
      <path d={drawn.d} pathLength={1} className="route-map-line fill-none stroke-primary" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={drawn.start[0]} cy={drawn.start[1]} r="10" className="fill-background stroke-primary" strokeWidth="4" />
      <circle cx={drawn.end[0]} cy={drawn.end[1]} r="11" className="fill-primary stroke-background" strokeWidth="4" />
    </svg>}
    <figcaption className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-3 text-sm text-muted-foreground">
      <span className="flex items-center gap-2"><MapPin className="h-4 w-4 text-primary" />Route measured by Google Maps</span>
      <a href={googleLink} target="_blank" rel="noopener noreferrer" className="font-medium text-primary underline-offset-4 hover:underline">Open in Google Maps</a>
    </figcaption>
  </figure>;
}
