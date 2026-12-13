import type { MetadataRoute } from 'next';
import { site } from '@/lib/discovery';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent:'*', allow:'/', disallow:['/admin','/api/','/auth/','/trends/'] },
    sitemap:site + '/sitemap.xml',
  };
}
