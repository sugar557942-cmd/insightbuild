import { pages, searchMetadata } from '@/lib/discovery';
import { StructuredData } from './StructuredData';
import { GuideLinks } from './services/GuideLinks';
import StudioFilm from './StudioFilm';
import InquirySheet from './inquiry/InquirySheet';

export const metadata = searchMetadata(pages.home);

export default function Home() {
  return <>
    <StructuredData entry={pages.home}/>
    <StudioFilm guides={<GuideLinks home/>}><InquirySheet /></StudioFilm>
  </>;
}
