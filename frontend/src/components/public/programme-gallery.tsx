'use client';

import Image from 'next/image';
import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export function ProgrammeGallery({ images }: { images: Array<{ src: string; alt: string; source?: string }> }) {
  const [active, setActive] = useState(0);
  const move = (direction: number) => setActive((current) => (current + direction + images.length) % images.length);
  return <div className="relative overflow-hidden rounded-[2rem] bg-slate-900 shadow-2xl">
    <div className="relative aspect-[16/9]"><span className="absolute right-3 top-3 z-10 rounded bg-black/80 px-2 py-1 text-xs text-white">{images[active].source || 'AI illustration'}</span><Image unoptimized={images[active].src.startsWith('/api/')} src={images[active].src} alt={images[active].alt} fill className="object-cover" sizes="(max-width: 1024px) 100vw, 60vw" priority /><div className="absolute inset-0 bg-linear-to-t from-slate-950/65 via-transparent to-transparent" /></div>
    <button type="button" onClick={() => move(-1)} aria-label="Previous image" className="absolute left-4 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-slate-950/65 text-white backdrop-blur hover:bg-cyan-400 hover:text-slate-950"><ChevronLeft /></button>
    <button type="button" onClick={() => move(1)} aria-label="Next image" className="absolute right-4 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-slate-950/65 text-white backdrop-blur hover:bg-cyan-400 hover:text-slate-950"><ChevronRight /></button>
    <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-2">{images.map((image, index) => <button key={index+'-'+image.src} type="button" onClick={() => setActive(index)} aria-label={`Show image ${index + 1}`} aria-pressed={index === active} className="grid size-11 place-items-center"><span className={index === active ? 'h-2.5 w-8 rounded-full bg-cyan-300' : 'size-2.5 rounded-full bg-white/80'} /></button>)}</div>
  </div>;
}
