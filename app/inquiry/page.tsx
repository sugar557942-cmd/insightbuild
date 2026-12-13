import { pages, searchMetadata } from '@/lib/discovery';
import { StructuredData } from '../StructuredData';
import { StudioHeader } from '../StudioNav';
import { studioContent } from '@/lib/studio-content';
import FitInquiryFrame from './FitInquiryFrame';
import InquirySheet from './InquirySheet';
import '../atelier.css';

type Props = { searchParams: Promise<{ embedded?: string }> };

export async function generateMetadata({ searchParams }: Props) {
  const metadata = searchMetadata(pages.inquiry);
  return (await searchParams).embedded === '1' ? { ...metadata, robots: {index:false,follow:false} } : metadata;
}

export default async function Inquiry({ searchParams }: Props) {
  const embedded = (await searchParams).embedded === '1';
  const { contact } = await studioContent();
  return (
    <main className="ib-site ib-inquiry" id="inquiry-sheet">
      {!embedded && <StructuredData entry={pages.inquiry}/>}
      {embedded ? <FitInquiryFrame/> :
        <StudioHeader page="inquiry" />}
      <InquirySheet standalone content={contact}/>
    </main>
  );
}
