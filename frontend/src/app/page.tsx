import { TradeCover, WebsiteContent } from '@/components/public/website-content';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { PublicHeader } from '@/components/public/public-header';
import { PublicFooter } from '@/components/public/public-footer';
import { SchoolUpdates } from '@/components/shared/school-updates';
import { programmes } from '@/lib/programmes';

export default function HomePage() {
  return (
    <div className="bg-white text-[#072637]">
      <PublicHeader />
      <main>
        <WebsiteContent slot="hero">
          <section className="relative isolate bg-[#072637] text-white">
            <picture>
              <source media="(max-width: 700px)" srcSet="/web-art/campus-mobile.webp" />
              {/* Pre-sized WebP art direction keeps phones from downloading the desktop scene. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/web-art/school-campus-uniform-v3.webp" fetchPriority="high"
                alt="Illustration of learners gathering outdoors" width={1440} height={960}
                className="absolute inset-0 -z-20 size-full object-cover object-center" />
            </picture>
            <div className="absolute inset-0 -z-10 bg-linear-to-r from-[#042332] via-[#042332]/80 to-[#042332]/25" />
            <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-28">
              <p className="text-sm font-semibold tracking-wide text-cyan-100">
                GS Benjamin Tito Robert Rwamiko TSS
              </p>
              <h1 className="mt-6 max-w-2xl text-balance font-serif text-5xl leading-[1.05] sm:text-7xl">
                What would you like to build?
              </h1>
              <p className="mt-5 max-w-lg text-lg leading-8">
                Explore technical trades, see where they can lead and plan your next step with your family.
              </p>
              <div className="mt-8 flex flex-wrap gap-3 font-bold">
                <Link
                  href="/admissions"
                  className="rounded-md bg-cyan-300 px-6 py-4 text-slate-950 hover:bg-cyan-100"
                >
                  Apply for admission
                </Link>
                <Link
                  href="/careers"
                  className="rounded-md border border-white bg-slate-950/50 px-6 py-4 hover:underline"
                >
                  Career guidance
                </Link>
              </div>
            </div>
            <span className="absolute right-3 bottom-2 rounded bg-black/70 px-2 py-1 text-xs">
              AI illustration
            </span>
          </section>
        </WebsiteContent>
        <section id="parents" className="bg-[#e9f5f3]">
          <div className="mx-auto grid max-w-7xl items-center gap-3 px-5 py-8 sm:grid-cols-2 sm:px-8 lg:grid-cols-4">
            <h2 className="font-serif text-3xl">For parents</h2>
            {[
              ['Create a parent account', '/auth/signup'],
              ['Track application', '/track'],
              ['Sign in', '/auth/login'],
            ].map(([label, href]) => (
              <Link
                key={href}
                href={href}
                className="flex items-center justify-between border-b border-teal-800/30 py-3 font-semibold hover:underline lg:mx-3"
              >
                {label}
                <ArrowUpRight size={18} />
              </Link>
            ))}
          </div>
        </section>
        <SchoolUpdates />
        <WebsiteContent slot="home" />
        <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
          <h2 className="font-serif text-4xl">Explore our programmes</h2>
          <div className="mt-7 grid gap-6 sm:grid-cols-3">
            {programmes.slice(0, 3).map((p) => (
              <Link key={p.slug} href={'/programmes/' + p.slug} className="group">
                <div className="relative aspect-[3/2] overflow-hidden rounded-lg bg-slate-100">
                  <TradeCover programme={p} />
                </div>
                <h3 className="mt-4 text-xl font-bold group-hover:underline">{p.name}</h3>
              </Link>
            ))}
          </div>
          <Link className="mt-6 inline-block py-3 font-bold text-teal-800 underline" href="/programmes">
            All programmes
          </Link>
        </section>
        <section className="bg-[#f6f5ee]">
          <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-2">
            <div>
              <h2 className="font-serif text-4xl">About our school</h2>
              <p className="my-5 max-w-md leading-7">
                In Ruramba, Nyaruguru, learners combine classroom study with practical work in technology,
                construction and accounting.
              </p>
              <Link className="mr-6 font-bold underline" href="/our-story">
                Our story
              </Link>
              <Link className="font-bold underline" href="/student-life">
                Student life
              </Link>
            </div>
            <div>
              <h2 className="mb-4 font-serif text-3xl">Frequently asked questions</h2>
              {[
                [
                  'What should I prepare?',
                  'The application form asks for a PDF report card or result slip and a JPG student photo.',
                ],
                [
                  'How can I follow my application?',
                  'Use Track application with your application number and guardian email.',
                ],
                [
                  'How do I link my child?',
                  'Create a parent account and submit your child’s details for school review.',
                ],
              ].map(([q, answer]) => (
                <details key={q} className="border-b border-slate-300 py-4">
                  <summary className="cursor-pointer font-semibold">{q}</summary>
                  <p className="mt-2 leading-7">{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
        <section
          id="contact"
          className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-5 px-5 py-12 sm:px-8"
        >
          <div>
            <h2 className="font-serif text-3xl">Visit our school</h2>
            <p className="mt-2">Ruramba Sector · Nyaruguru District · Rwanda</p>
          </div>
          <a
            href="https://www.google.com/maps/search/?api=1&query=GS+BTR+Rwamiko+TSS%2C+Ruramba%2C+Nyaruguru%2C+Rwanda"
            className="font-semibold underline"
          >
            View Google Map
          </a>
          <Link className="font-semibold underline" href="/install">
            Install the school app
          </Link>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
