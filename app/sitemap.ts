import type { MetadataRoute } from 'next';
import { site, indexable } from '@/lib/discovery';

export default function sitemap(): MetadataRoute.Sitemap {
  return indexable.map(({path}) => ({ url:site + path }));
}
