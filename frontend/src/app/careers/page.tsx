'use client';

import { usePublicProgramme } from '@/components/public/website-content';
import Link from 'next/link';
import { programmes } from '@/lib/programmes';
import { PublicHeader } from '@/components/public/public-header';
import { PublicFooter } from '@/components/public/public-footer';

export default function Careers() {
  return (
    <>
      <PublicHeader />
      <main className="mx-auto max-w-6xl px-5 py-14 text-slate-950">
        <h1 className="font-serif text-5xl">Career guidance</h1>
        <p className="my-6 max-w-2xl leading-7">
          Start with a task you enjoy. Compare possible careers and further study with your family. Confirm current
          levels and entry requirements with the school before applying.
        </p>
        <div className="grid gap-6 md:grid-cols-2">
          {programmes.map((p) => (
            <Career key={p.code} original={p} />
          ))}
        </div>
        <p className="mt-8">
          For historical accreditation, see the{' '}
          <a
            className="underline"
            href="https://www.rtb.gov.rw/fileadmin/user_upload/RTB/Publications/LIST_OF_TSSs_WITH_THEIR_REACREDITED_TRADES.pdf#page=14"
          >
            NESA school list
          </a>
          . Check the current intake with the school.
        </p>
        <a className="mt-8 inline-block underline" href="https://elearning.rtb.gov.rw/">
          Rwanda TVET Board learning portal
        </a>
      </main>
      <PublicFooter />
    </>
  );
}

function Career({ original }: { original: (typeof programmes)[number] }) {
  const p = usePublicProgramme(original);
  return (
    <article key={p.slug} className="rounded-xl bg-teal-50 p-6">
      <h2 className="text-xl font-bold">{p.name}</h2>
      <p className="my-4">{p.shortDescription}</p>
      <h3 className="font-semibold">Possible careers</h3>
      <p>{p.careers.slice(0, 3).join(' · ')}</p>
      <h3 className="mt-3 font-semibold">Further study</h3>
      <p>{p.furtherStudy.join(' · ')}</p>
      <Link href={'/programmes/' + p.slug} className="mt-4 inline-block py-2 font-bold text-teal-900 underline">
        Explore {p.code}
      </Link>
    </article>
  );
}
