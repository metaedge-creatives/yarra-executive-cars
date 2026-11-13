import portrait1 from '@/assets/testimonial-portrait-1.webp';
import portrait2 from '@/assets/testimonial-portrait-2.webp';
import portrait3 from '@/assets/testimonial-portrait-3.webp';
import portrait4 from '@/assets/testimonial-portrait-4.webp';
import portrait5 from '@/assets/testimonial-portrait-5.webp';
import portrait6 from '@/assets/testimonial-portrait-6.webp';

const portraits = [portrait1, portrait2, portrait3, portrait4, portrait5, portrait6];
export function TestimonialPortrait({ index, className }: { index: number; className?: string }) {
  return <img src={portraits[index % portraits.length]} alt="Illustrative portrait" width={400} height={400} loading="lazy" className={className} />;
}