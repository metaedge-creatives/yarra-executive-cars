import { useEffect, useState } from 'react';
import { MapPin, Route } from 'lucide-react';
import { cn } from '@/lib/utils';

type Props = { polyline?: string | null | undefined; mapImage?: string | null | undefined; pickup: string; destination: string; className?: string | undefined };

/** Display the actual street map, never a streetless diagram masquerading as a map. */
export function RouteMap({ polyline, mapImage, pickup, destination, className }: Props) {
  const [failedImage, setFailedImage] = useState<string | null>(null);
  useEffect(() => { setFailedImage(null); }, [mapImage]);

  if (!mapImage || failedImage === mapImage) return <div className={cn('flex min-h-[260px] min-w-0 flex-col items-center justify-center rounded-lg border border-dashed border-border bg-secondary/40 px-6 py-10 text-center', className)}><Route className="h-10 w-10 text-primary" /><p className="mt-4 text-lg font-medium">{polyline ? 'Street map unavailable' : 'Route map'}</p><p className="mt-2 max-w-sm text-base text-muted-foreground">{polyline ? 'Your driving distance and fare are calculated. The street map could not be loaded.' : 'Calculate a point-to-point fare to see your route here.'}</p></div>;

  return <figure className={cn('route-map overflow-hidden rounded-lg border border-border bg-card shadow-sm', className)}>
    <img src={mapImage} onError={() => setFailedImage(mapImage)} alt={`Driving route from ${pickup} to ${destination}`} width={1280} height={720} className="block h-auto w-full" />
    <figcaption className="border-t border-border px-4 py-3 text-sm text-muted-foreground">
      <span className="flex min-w-0 items-center gap-2"><MapPin className="h-4 w-4 shrink-0 text-primary" />Route measured by Google Maps</span>
    </figcaption>
  </figure>;
}
