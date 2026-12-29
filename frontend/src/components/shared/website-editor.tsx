'use client';

import { useState, type FormEvent } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import Image from 'next/image';
import { api } from '@/lib/api';
import { useAuth } from '@/contexts/auth-context';
import { StoryView, type Asset, type Copy, type Story } from '@/components/public/website-content';
import { programmes } from '@/lib/programmes';
import { Button } from '@/components/ui/button';

type Revision = Copy & {
  id: string;
  createdBy: string;
  createdAt: string;
  publishedAt: string | null;
  publishedBy: string | null;
};
const empty: Copy = {
  section: 'hero',
  title: '',
  body: '',
  titleRw: '',
  bodyRw: '',
  destination: '',
  label: '',
  position: 10,
  visible: true,
};
const sections = [
  'hero',
  'about',
  'mission',
  'vision',
  'values',
  'statistics',
  'facilities',
  'contact',
  'fees',
  'calendar',
  'admissions',
  ...['news', 'gallery', 'faq', 'banner'].flatMap((key) =>
    Array.from({ length: 10 }, (_, i) => key + '-' + (i + 1)),
  ),
  ...programmes.flatMap((p) =>
    [
      '',
      '-overview',
      '-careers',
      '-skills',
      '-study',
      '-business',
      '-requirements',
      '-facilities',
      '-L3',
      '-L4',
      '-L5',
      '-gallery1',
      '-gallery2',
      '-gallery3',
    ].map((s) => 'trade-' + p.code + s),
  ),
];
const field = 'mt-1 block w-full rounded-md border border-slate-400 bg-background p-3 text-sm';

export function WebsiteEditor() {
  const { hasPermission, isLoading, user } = useAuth();
  const allowed = hasPermission('website.content.manage');
  const cache = useQueryClient();
  const { data, error } = useQuery({
    queryKey: ['website-editor', user?.id],
    enabled: allowed,
    queryFn: async () =>
      (await api.get<{ media: Asset[]; revisions: Revision[]; live: Story[] }>('/website/editor')).data,
  });
  const [copy, setCopy] = useState(empty);
  const [draft, setDraft] = useState('');
  const [search, setSearch] = useState('');
  const [busy, setBusy] = useState(false);
  if (isLoading) return <p>Loading…</p>;
  if (!allowed) return <p>Website management permission required.</p>;
  if (!data) return <p>{error?.message || 'Loading…'}</p>;
  const media = data.media.find((m) => m.id === copy.mediaId);
  const live = data.live.find((r) => r.section === copy.section);
  function change(values: Partial<Copy>) {
    setCopy((old) => ({ ...old, ...values }));
    setDraft('');
  }
  function load(row: Revision) {
    const { section, title, titleRw, body, bodyRw, label, destination, position, visible, mediaId } = row;
    setCopy({ section, title, titleRw, body, bodyRw, label, destination, position, visible, mediaId });
    setDraft(row.publishedAt ? '' : row.id);
  }
  async function run(action: () => Promise<void>) {
    setBusy(true);
    try {
      await action();
      await cache.invalidateQueries({ queryKey: ['website-editor'] });
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  function upload(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const payload = new FormData(form);
    void run(async () => {
      const r = await api.post('/website/media', payload);
      change({ mediaId: r.data.id });
      form.reset();
      toast.success('Private image added. Review the preview.');
    });
  }
  return (
    <div data-no-translate className="space-y-5">
      <h1 className="text-2xl font-bold">Website management</h1>
      <p>
        Choose a section and load a revision to edit it. Save a new draft to restore a previous version. The
        homepage uses the school layout when an override is archived.
      </p>
      <fieldset disabled={busy} className="min-w-0 space-y-5 rounded-xl border bg-background p-5">
        <label>
          Website section
          <select
            className={field}
            value={copy.section}
            onChange={(e) => {
              setCopy({ ...empty, section: e.target.value });
              setDraft('');
            }}
          >
            {sections.map((key) => (
              <option key={key}>{key}</option>
            ))}
          </select>
        </label>
        {copy.section.startsWith('trade-') && (
          <p className="text-sm">
            Use the main trade section for its name, summary and cover. Use one line per career, skill or study
            option. Enter verified level modules with the curriculum version and source. Gallery slots replace the
            example images in order.
          </p>
        )}
        <details open>
          <summary className="cursor-pointer py-2 font-semibold">Revision history</summary>
          {data.revisions
            .filter((r) => r.section === copy.section)
            .map((r) => (
              <button key={r.id} className="block w-full border-b py-3 text-left text-sm" onClick={() => load(r)}>
                {r.title} · {r.publishedAt ? (r.visible ? 'Published' : 'Archived') : 'Draft'} ·{' '}
                {new Date(r.publishedAt || r.createdAt).toLocaleString()} · {r.publishedBy || r.createdBy}
              </button>
            ))}
        </details>
        {live && (
          <details>
            <summary className="cursor-pointer">View current publication</summary>
            <StoryView item={live} />
          </details>
        )}
        <div className="grid gap-4 md:grid-cols-2">
          {(
            [
              ['title', 'Title (English)'],
              ['titleRw', 'Umutwe'],
              ['body', 'Description (English)'],
              ['bodyRw', 'Ibisobanuro'],
              ['label', 'Link label'],
            ] as const
          ).map(([key, name]) => (
            <label key={key}>
              {name}
              <textarea
                rows={key.startsWith('body') ? 7 : 1}
                className={field}
                value={copy[key]}
                onChange={(e) => change({ [key]: e.target.value })}
              />
            </label>
          ))}
          <label>
            Link destination
            <select
              className={field}
              value={copy.destination}
              onChange={(e) => change({ destination: e.target.value })}
            >
              <option value="">No link</option>
              {[
                '/admissions',
                '/careers',
                '/programmes',
                '/our-story',
                '/student-life',
                '/auth/signup',
                '/track',
                '/#contact',
              ].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          <label>
            Display order
            <input
              className={field}
              type="number"
              min="0"
              max="999"
              value={copy.position}
              onChange={(e) => change({ position: Number(e.target.value) })}
            />
          </label>
          <label className="self-center">
            <input
              type="checkbox"
              checked={copy.visible}
              onChange={(e) => change({ visible: e.target.checked })}
            />{' '}
            Visible after publication (clear to archive)
          </label>
        </div>
        <details>
          <summary className="cursor-pointer py-3 font-bold">Media library · Replace image</summary>
          <form onSubmit={upload} className="grid gap-3 rounded-lg border p-4 sm:grid-cols-2">
            <label>
              Image (8 MB maximum)
              <input
                required
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className={field}
                name="image"
              />
            </label>
            <label>
              Alternative text
              <input className={field} name="alt" required maxLength={180} />
            </label>
            <label>
              Source
              <select name="source" className={field}>
                {['AI illustration', 'School photograph', 'School graphic', 'Approved external asset'].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
            <label>
              Category
              <input name="category" required className={field} />
            </label>
            <label>
              Description
              <input name="description" className={field} />
            </label>
            <label>
              <input required type="checkbox" name="approved" value="yes" /> Approved for public use with all
              necessary consent. No student ID or private records.
            </label>
            <Button>Upload for preview</Button>
          </form>
          <input
            aria-label="Search media"
            className={field}
            placeholder="Search media"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button className="py-3 underline" onClick={() => change({ mediaId: null })}>
            Remove image from draft
          </button>
          <div className="grid max-h-96 gap-3 overflow-auto sm:grid-cols-3">
            {data.media
              .filter((m) =>
                [m.alt, m.source, m.category, m.description]
                  .join(' ')
                  .toLowerCase()
                  .includes(search.toLowerCase()),
              )
              .map((m) => (
                <button
                  key={m.id}
                  className="rounded border p-2 text-left text-xs"
                  onClick={() => change({ mediaId: m.id })}
                >
                  <Image
                    unoptimized
                    src={'/api/backend/website/preview/' + m.id}
                    width={280}
                    height={170}
                    alt={m.alt}
                  />
                  {m.alt} · {m.category} · {m.source} · {new Date(m.createdAt).toLocaleDateString()} ·{' '}
                  {m.uploadedBy}
                  <br />
                  {data.live
                    .filter((r) => r.media?.id === m.id)
                    .map((r) => r.section)
                    .join(', ') || 'Unpublished'}
                </button>
              ))}
          </div>
        </details>
        <h2 className="font-bold">Preview</h2>
        {copy.visible ? <StoryView preview item={{ ...copy, media }} /> : <p>This section will be archived.</p>}
        <div className="flex flex-wrap gap-3">
          <Button
            disabled={!copy.title.trim()}
            onClick={() =>
              run(async () => {
                const result = await api.post('/website/drafts', copy);
                setDraft(result.data.id);
                toast.success('Draft saved');
              })
            }
          >
            Save draft
          </Button>
          {hasPermission('website.content.publish') && (
            <Button
              disabled={!draft}
              onClick={() =>
                run(async () => {
                  if (!window.confirm('Publish this revision for all visitors?')) return;
                  await api.post('/website/publish/' + draft);
                  setDraft('');
                  await cache.invalidateQueries({ queryKey: ['website'] });
                  toast.success('Published');
                })
              }
            >
              {copy.visible ? 'Publish' : 'Archive'}
            </Button>
          )}
        </div>
      </fieldset>
    </div>
  );
}
