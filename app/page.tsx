import { Database, FolderTree, RefreshCw, BarChart3 } from 'lucide-react';

const MODULES = [
  {
    path: 'lib/db/',
    title: 'DrawRepository Storage',
    description:
      'Unified repository contract with active JsonRepository (data/draws.json) and SheetsRepository stub for Google Apps Script.',
    icon: Database,
  },
  {
    path: 'lib/scraper/',
    title: 'Incremental Scraper',
    description:
      'Reads the latest stored date per province, requests only newer draw dates, and upserts without re-fetching stored records.',
    icon: RefreshCw,
  },
  {
    path: 'lib/stats/',
    title: 'Statistics Domain',
    description:
      'Reserved statistical contracts and pure analysis modules ready for XSMN frequency and pattern metrics.',
    icon: BarChart3,
  },
  {
    path: 'report/',
    title: 'Build Reports',
    description:
      'Append-only timestamped reports capturing actions taken, verbatim build logs, and real project trees.',
    icon: FolderTree,
  },
] as const;

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col justify-center px-6 py-16 sm:px-10">
      <section className="space-y-6 border-b border-stone-200 pb-12">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-stone-500">
          Next.js · TypeScript · Tailwind CSS
        </p>
        <h1 className="text-4xl font-semibold tracking-tight text-stone-950 sm:text-5xl">
          XSMN Stats
        </h1>
        <p className="max-w-2xl text-base leading-relaxed text-stone-600 sm:text-lg">
          Foundational project scaffold for Southern Vietnam Lottery draw
          storage, incremental synchronization, and statistical analysis.
        </p>
        <div className="pt-2">
          <a
            href="#architecture"
            className="inline-flex items-center gap-2 rounded-md bg-stone-900 px-4 py-2.5 text-sm font-medium text-stone-50 transition-colors hover:bg-stone-800"
          >
            Inspect Architecture
          </a>
        </div>
      </section>

      <section id="architecture" className="pt-12">
        <h2 className="mb-6 text-sm font-semibold uppercase tracking-wider text-stone-500">
          Module Layout
        </h2>
        <div className="grid gap-6 sm:grid-cols-2">
          {MODULES.map(({ path, title, description, icon: Icon }) => (
            <article
              key={path}
              className="rounded-lg border border-stone-200 bg-white p-6"
            >
              <div className="mb-3 flex items-center justify-between">
                <Icon className="h-5 w-5 text-stone-700" aria-hidden="true" />
                <code className="font-mono text-xs text-stone-500">{path}</code>
              </div>
              <h3 className="text-base font-semibold text-stone-900">
                {title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">
                {description}
              </p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
