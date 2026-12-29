import { TradeDetail } from '@/components/public/trade-detail';
import { notFound } from 'next/navigation';
import { findProgramme, programmes } from '@/lib/programmes';

export function generateStaticParams() { return programmes.map(({ slug }) => ({ slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) { const programme = findProgramme((await params).slug); return programme ? { title: `${programme.name} | G.S BTR Rwamiko TSS`, description: programme.shortDescription } : {}; }

export default async function ProgrammeDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const programme = findProgramme((await params).slug); if (!programme) notFound();
  return <TradeDetail original={programme}/>;
}
