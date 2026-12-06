import { GET as readContent } from '@/app/api/content/route';
import HomeClient from '@/components/HomeClient';
import defaultContent from '@/data/content.json';

export const dynamic = 'force-dynamic';

export default async function Company() {
  const response = await readContent();
  const content = response.ok ? await response.json() : defaultContent;
  // Older CMS snapshots contain the former annual figure in two places.
  // The next normal editor save persists the migration with the content.
  if (content.stats?.yearlyValue === '30+' && !content.stats.annualCountRevised && content.about?.stats?.yearly === '30+') {
    content.stats = { ...content.stats, yearlyValue: defaultContent.stats.yearlyValue, annualCountRevised: true };
    content.about = { ...content.about, stats: { ...content.about.stats, yearly: defaultContent.about.stats.yearly } };
  }
  return <HomeClient initialContent={content} />;
}
