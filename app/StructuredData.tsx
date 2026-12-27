import { name, site, overview, coverImage, pages, type Entry } from '@/lib/discovery';
import { email, telephone } from '@/lib/contact';

const company = { '@id':site + '/#organization' };
const website = { '@id':site + '/#website' };
type Subject = { name:string; description:string; url?: string; audience?:string };

export function StructuredData({ entry, services, projects }: {
  entry: Entry; services?: Subject[]; projects?: Subject[];
}) {
  const url = site + entry.path;
  const guide = entry.path.startsWith('/services/');
  const pageType = entry === pages.company ? 'AboutPage' : entry === pages.inquiry ? 'ContactPage'
    : projects || entry === pages.trends ? 'CollectionPage' : 'WebPage';
  const crumbs = [
    [name,'/'], ...(guide ? [['컨설팅 분야','/services']] : []),
    [entry.title.split(' | ')[0],entry.path],
  ];
  const graph: object[] = [
    { '@type':'Organization', ...company, name, alternateName:'INSIGHTBUILD', url:site + '/',
      email, telephone, description:overview, contactPoint:{ '@type':'ContactPoint', contactType:'프로젝트 문의',
        email, telephone, url:site + pages.inquiry.path, availableLanguage:'ko' } },
    { '@type':'WebSite', ...website, url:site + '/', name, alternateName:'INSIGHTBUILD', publisher:company, inLanguage:'ko-KR' },
    { '@type':pageType, '@id':url + '#page', url, name:entry.title, description:entry.description,
      image:site + coverImage(entry.image), inLanguage:'ko-KR', isPartOf:website, publisher:company,
      about:company, mainEntity: projects?.length ? { '@id':url+'#cases' }
        : services?.map((_,i) => ({'@id':url+'#service-'+i})),
      breadcrumb:entry.path==='/' ? undefined : { '@type':'BreadcrumbList',
        itemListElement:crumbs.map(([label,path],i)=>({ '@type':'ListItem',position:i+1,name:label,item:site+path })) } },
  ];
  services?.forEach(({ name, description, audience }, i) => graph.push({
    '@type':'Service', '@id': url + '#service-' + i, name, serviceType:name, description,
    url, provider:company, audience:audience ? { '@type':'Audience', audienceType:audience } : undefined,
  }));
  if (projects?.length) graph.push({ '@type':'ItemList', '@id':url+'#cases', name:'공개 프로젝트 사례',
    numberOfItems:projects.length, itemListElement:projects.map((item,i)=>({
      '@type':'ListItem',position:i+1,item:{ '@type':'CreativeWork',...item,creator:company,inLanguage:'ko-KR' },
    })) });
  return <script type="application/ld+json" dangerouslySetInnerHTML={{
    __html: JSON.stringify({ '@context':'https://schema.org', '@graph':graph }).replace(/</g,'\\u003c'),
  }}/>;
}
