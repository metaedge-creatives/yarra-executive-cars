import { createFileRoute } from '@tanstack/react-router';
import { pageHead } from '@/components/site/ContentPage';
import { JourneyDetailsExperience } from '@/components/site/JourneyDetailsExperience';

export const Route = createFileRoute('/journey-details')({
  head: () => ({ ...pageHead('Journey Details', 'Review your chauffeur journey, vehicle preference, route availability and quotation terms with Yarra Executive Cars.'), meta: [...pageHead('Journey Details', 'Review your chauffeur journey, vehicle preference, route availability and quotation terms with Yarra Executive Cars.').meta, { name: 'robots', content: 'noindex, nofollow' }] }),
  component: JourneyDetailsExperience,
});