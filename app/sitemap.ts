// app/sitemap.ts
import { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return ['', '/company', '/services', '/portfolio', '/trends', '/inquiry'].map(path => ({
    url: 'https://www.insightbuild.kr' + (path || '/'),
    changeFrequency: 'weekly' as const,
    priority: path ? 0.8 : 1,
  }));
}
