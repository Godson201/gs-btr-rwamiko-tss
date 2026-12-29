'use client';

import { useQuery } from '@tanstack/react-query';
import Image from 'next/image';
import Link from 'next/link';
import { useLanguage } from '@/contexts/language-context';
import type { Programme } from '@/lib/programmes';
import { api } from '@/lib/api';

export type Asset = {
  id: string;
  source: string;
  alt: string;
  category: string;
  description: string;
  uploadedBy: string;
  createdAt: string;
};
export type Copy = {
  section: string;
  title: string;
  titleRw: string;
  body: string;
  bodyRw: string;
  position: number;
  visible: boolean;
  destination: string;
  label: string;
  mediaId?: string | null;
};
export type Story = Copy & { media?: Asset | null };

export function StoryView({ item, preview = false }: { item: Story; preview?: boolean }) {
  const { language } = useLanguage();
  const title = (language === 'rw' && item.titleRw) || item.title;
  const body = (language === 'rw' && item.bodyRw) || item.body;
  const hero = item.section === 'hero';
  const Heading = hero ? 'h1' : 'h2';
  const image = item.media;
  const src = image
    ? '/api/backend/website/' + (preview ? 'preview/' : 'images/') + image.id
    : '/web-art/school-campus-uniform-v3.webp';
  return (
    <section
      data-no-translate
      className={
        hero
          ? 'relative isolate overflow-hidden bg-[#072637] text-white'
          : 'mx-auto grid max-w-7xl items-center gap-6 px-5 py-10 text-slate-950 sm:px-8 ' +
            (image ? 'md:grid-cols-2' : '')
      }
    >
      {(image || hero) && (
        <figure
          className={
            hero ? 'absolute inset-0 -z-10' : 'relative aspect-[3/2] overflow-hidden rounded-lg bg-slate-100'
          }
        >
          <Image
            src={src}
            unoptimized={!!image}
            alt={image?.alt || 'Illustration of learners outdoors'}
            fill
            sizes={hero ? '100vw' : '50vw'}
            priority={hero}
            className="object-cover"
          />
          {hero && <div className="absolute inset-0 bg-linear-to-r from-[#042332] via-[#042332]/85 to-black/30" />}
          <figcaption className="absolute right-2 bottom-2 rounded bg-black/80 px-2 py-1 text-xs text-white">
            {image?.source || 'AI illustration'}
          </figcaption>
        </figure>
      )}
      <div className={hero ? 'mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-28' : 'min-w-0'}>
        <Heading className={'max-w-2xl font-serif wrap-anywhere ' + (hero ? 'text-5xl sm:text-7xl' : 'text-3xl')}>
          {title}
        </Heading>
        <p className="mt-5 max-w-2xl whitespace-pre-line wrap-anywhere leading-7">{body}</p>
        {item.destination && (
          <Link
            href={item.destination}
            className="mt-6 inline-block rounded-md bg-cyan-300 px-5 py-3 font-semibold text-slate-950"
          >
            {item.label}
          </Link>
        )}
      </div>
    </section>
  );
}

export function WebsiteContent({ slot, children }: { slot: string; children?: React.ReactNode }) {
  const data = usePublished();
  const rows = data.filter((r) =>
    slot === 'home' ? r.section !== 'hero' && !r.section.startsWith('trade-') : r.section === slot,
  );
  return rows?.length ? rows.map((item) => <StoryView item={item} key={item.section} />) : children;
}

function usePublished() {
  const { data } = useQuery({
    queryKey: ['website'],
    queryFn: async () => (await api.get<Story[]>('/website/published')).data,
    staleTime: 15000,
    refetchInterval: 60000,
  });
  return Array.isArray(data) ? data : [];
}

const summariesRw: Record<string,string> = {
  CSA: 'Menya uko mudasobwa iteranywa, uko porogaramu zishyirwamo n’uko bakemura ibibazo byayo.',
  SWD: 'Iga gukora no kugerageza porogaramu n’imbuga za interineti.',
  NIT: 'Iga guhuza mudasobwa, gushyiraho imiyoboro no gukemura ibibazo bya interineti.',
  ELT: 'Menya uko amashanyarazi ashyirwa mu nyubako n’uko ibikoresho byayo bigenzurwa mu mutekano.',
  ETE: 'Iga uko ibikoresho bya elegitoroniki n’itumanaho bikora n’uko bisuzumwa.',
  BDC: 'Iga gusoma igishushanyo cy’inyubako, gupima no kubaka.',
  ACC: 'Iga kwandika amafaranga yinjiye n’ayasohotse no gukora raporo z’ibaruramari.',
};

export function usePublicProgramme(original: Programme) {
  const rows = usePublished();
  const { language } = useLanguage();
  const get = (part = '') => rows.find((r) => r.section === 'trade-' + original.code + part);
  const text = (row?: Story) => ((language === 'rw' && row?.bodyRw) || row?.body)?.trim();
  const list = (part: string, fallback: string[]) => text(get(part))?.split('\n').filter(Boolean) || fallback;
  const summary = get();
  const gallery = original.gallery.map((entry, i) => {
    const media = get('-gallery' + (i + 1))?.media || (i === 0 ? summary?.media : null);
    return media
      ? { src: '/api/backend/website/images/' + media.id, alt: media.alt, source: media.source }
      : { ...entry, source: 'AI illustration' };
  });
  return {
    ...original,
    gallery,
    name: (language === 'rw' && summary?.titleRw) || summary?.title || original.name,
    shortDescription: text(summary) || (language === 'rw' && summariesRw[original.code]) || original.shortDescription,
    overview: text(get('-overview')) || original.overview,
    careers: list('-careers', original.careers),
    skills: list('-skills', original.skills),
    furtherStudy: list('-study', original.furtherStudy),
  };
}

export function TradeCover({ programme }: { programme: Programme }) {
  const p = usePublicProgramme(programme);
  const image = p.gallery[0];
  return (
    <>
      <Image
        src={image.src}
        unoptimized={image.src.startsWith('/api/')}
        alt={image.alt}
        fill
        sizes="(max-width:640px) 100vw, 33vw"
        className="object-cover"
      />
      <span className="absolute bottom-2 left-2 z-10 rounded bg-black/80 px-2 py-1 text-xs text-white">
        {image.source}
      </span>
    </>
  );
}
