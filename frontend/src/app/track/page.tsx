'use client';

import { useState } from 'react';
import { PublicHeader } from '@/components/public/public-header';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function Track() {
  const [status, setStatus] = useState('');
  return (
    <>
      <PublicHeader />
      <main className="mx-auto max-w-lg px-5 py-16">
        <h1 className="font-serif text-4xl">Track application</h1>
        <form
          className="mt-8 grid gap-5"
          onSubmit={async (e) => {
            e.preventDefault();
            setStatus('Checking…');
            try {
              const { data } = await api.post(
                '/admissions/track',
                Object.fromEntries(new FormData(e.currentTarget)),
              );
              setStatus(data?.status?.replaceAll('_', ' ') || 'Check the application number and guardian email.');
            } catch {
              setStatus('Could not check the application. Please try again.');
            }
          }}
        >
          <label>
            Application number
            <Input name="applicationNo" required maxLength={80} />
          </label>
          <label>
            Guardian email
            <Input name="email" type="email" autoComplete="email" required />
          </label>
          <Button>Check status</Button>
          <p role="status" className="font-bold">
            {status}
          </p>
        </form>
      </main>
    </>
  );
}
