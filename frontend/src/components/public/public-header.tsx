'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { LanguageSwitcher } from '@/components/shared/language-switcher';

const links = [
  ['/', 'Home'],
  ['/our-story', 'Our story'],
  ['/programmes', 'Programmes'],
  ['/careers', 'Career guidance'],
  ['/admissions', 'Admissions'],
  ['/#parents', 'Parents'],
  ['/#school-updates', 'News and events'],
  ['/#contact', 'Contact'],
];

export function PublicHeader() {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  return (
    <header
      className="relative z-30 bg-white text-slate-950"
      onKeyDown={(e) => {
        if (open && e.key === 'Escape') {
          setOpen(false);
          toggle.current?.focus();
        }
      }}
    >
      <div className="bg-[#072637] text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 text-xs sm:px-8">
          <span className="hidden sm:block">Ruramba · Nyaruguru · Rwanda</span>
          <Link className="py-3 sm:ml-auto" href="/track">
            Track application
          </Link>
          <Link className="whitespace-nowrap py-3 font-bold text-cyan-200 sm:px-2" href="/auth/login">
            Sign in
          </Link>
          <LanguageSwitcher compact />
        </div>
      </div>
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between px-4 py-3 sm:px-8">
        <Link href="/" className="flex items-center gap-3 font-bold">
          <Image src="/web-art/school-logo.webp" width={62} height={42} alt="" className="h-auto w-14" />
          <span className="text-sm leading-tight">
            G.S BTR
            <br />
            RWAMIKO TSS
          </span>
        </Link>
        <button
          ref={toggle}
          className="grid size-12 place-items-center xl:hidden"
          aria-expanded={open}
          aria-controls="public-nav"
          aria-label="Menu"
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
        <nav
          id="public-nav"
          className={
            (open ? 'flex' : 'hidden') +
            ' w-full flex-col text-sm font-semibold xl:flex xl:w-auto xl:flex-row xl:gap-6'
          }
        >
          {links.map(([href, label]) => (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className="py-3 hover:text-cyan-800 hover:underline"
            >
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
