import { pages, searchMetadata } from '@/lib/discovery';
import { StructuredData } from './StructuredData';
import { GuideLinks } from './services/GuideLinks';
import StudioFilm from './StudioFilm';
import InquirySheet from './inquiry/InquirySheet';

export const metadata = {
  ...searchMetadata(pages.home),
  // Public ownership tags for the canonical homepage.
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION || 'cVJoi14e3gwnR6rCh3Oqfv6itU-PNAtWrgVb2K97OcU',
    other: {
      'naver-site-verification': process.env.NAVER_SITE_VERIFICATION || '8342fe5e6214315df29d81cd0732c94eecd6bff2',
    },
  },
};

export default function Home() {
  return <>
    <StructuredData entry={pages.home}/>
    <StudioFilm guides={<GuideLinks home/>}><InquirySheet /></StudioFilm>
  </>;
}
