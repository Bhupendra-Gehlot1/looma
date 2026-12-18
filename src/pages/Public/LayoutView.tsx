import { Check, Circle } from 'lucide-react';
import type { ReactNode } from 'react';

/**
 * How each page layout is drawn. `data` is the page's front matter as the API returns it, so
 * nothing here can be trusted: every list is checked, every address must be https, and Markdown
 * only ever comes in as HTML that renderMarkdown already sanitised.
 */
type Data = Record<string, unknown>;

const list = (value: unknown): Data[] =>
  Array.isArray(value) ? value.filter((v): v is Data => typeof v === 'object' && v !== null) : [];
const str = (value: unknown): string => (typeof value === 'string' ? value : '');
const https = (value: unknown): string | undefined => {
  const v = str(value);
  return /^https:\/\/[^/]/i.test(v) ? v : undefined;
};
const lines = (value: unknown): string[] =>
  str(value)
    .split('\n')
    .map((l) => l.replace(/^[-*]\s*/, '').trim())
    .filter(Boolean);

const PROSE =
  'space-y-4 text-[15px] leading-7 [&_a]:underline [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-bold [&_h3]:mt-6 [&_h3]:font-bold [&_li]:ml-5 [&_ol]:list-decimal [&_ul]:list-disc [&_table]:w-full [&_table]:border-collapse [&_th]:border [&_th]:bg-secondary [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_td]:border [&_td]:px-3 [&_td]:py-2 [&_img]:rounded-lg [&_blockquote]:border-l-4 [&_blockquote]:pl-4 [&_blockquote]:text-muted-foreground [&_code]:rounded [&_code]:bg-secondary [&_code]:px-1';

function Img({ src, alt, className }: { src: unknown; alt?: string; className?: string }) {
  const url = https(src);
  return url ? <img src={url} alt={alt ?? ''} loading="lazy" className={className} /> : null;
}

/** The sanitised Markdown body, when the page has one. */
function Body({ html }: { html: string }) {
  return html ? <div className={PROSE} dangerouslySetInnerHTML={{ __html: html }} /> : null;
}

function Wrap({ html, children }: { html: string; children: ReactNode }) {
  return (
    <div className="mt-6 space-y-8">
      <Body html={html} />
      {children}
    </div>
  );
}

export default function LayoutView({ data, html }: { data: Data; html: string }) {
  switch (str(data.layout)) {
    case 'table': {
      const headers = Array.isArray(data.headers) ? data.headers.map(str) : [];
      const rows = list(data.rows).map((r) => (Array.isArray(r.cells) ? r.cells.map(str) : []));
      return (
        <Wrap html={html}>
          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full border-collapse text-left text-[15px]">
              {headers.length > 0 && (
                <thead className="bg-secondary">
                  <tr>
                    {headers.map((h, i) => (
                      <th key={i} className="px-4 py-3 font-bold tracking-pop">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
              )}
              <tbody className="divide-y">
                {rows.map((cells, i) => (
                  <tr key={i} className="even:bg-secondary/40">
                    {cells.map((c, j) => (
                      <td key={j} className="px-4 py-3">
                        {c}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Wrap>
      );
    }

    case 'gallery':
      return (
        <Wrap html={html}>
          <ul className="grid gap-4 sm:grid-cols-2">
            {list(data.images).map((item, i) =>
              https(item.image) ? (
                <li key={i} className="overflow-hidden rounded-xl border bg-card">
                  <Img
                    src={item.image}
                    alt={str(item.alt) || str(item.caption)}
                    className="aspect-[4/3] w-full object-cover"
                  />
                  {str(item.caption) && (
                    <p className="px-4 py-3 text-sm font-medium text-muted-foreground">
                      {str(item.caption)}
                    </p>
                  )}
                </li>
              ) : null,
            )}
          </ul>
        </Wrap>
      );

    case 'sections':
      return (
        <Wrap html={html}>
          <div className="space-y-10">
            {list(data.sections).map((s, i) => (
              <section
                key={i}
                className={`grid items-center gap-6 sm:grid-cols-2 ${str(s.side) === 'right' ? '[&>:first-child]:sm:order-2' : ''}`}
              >
                {https(s.image) && (
                  <Img
                    src={s.image}
                    alt={str(s.heading)}
                    className="w-full rounded-xl border object-cover"
                  />
                )}
                <div className={https(s.image) ? '' : 'sm:col-span-2'}>
                  <h2 className="font-display text-xl font-bold tracking-pop">{str(s.heading)}</h2>
                  <p className="mt-2 whitespace-pre-line text-[15px] leading-7 text-muted-foreground">
                    {str(s.text)}
                  </p>
                </div>
              </section>
            ))}
          </div>
        </Wrap>
      );

    case 'cards':
      return (
        <Wrap html={html}>
          <ul className="grid gap-4 sm:grid-cols-2">
            {list(data.cards).map((c, i) => {
              const href = https(c.url);
              const inner = (
                <>
                  <Img
                    src={c.image}
                    alt={str(c.title)}
                    className="aspect-[16/9] w-full object-cover"
                  />
                  <div className="p-4">
                    <div className="font-bold tracking-pop">{str(c.title)}</div>
                    {str(c.text) && (
                      <p className="mt-1 text-sm text-muted-foreground">{str(c.text)}</p>
                    )}
                  </div>
                </>
              );
              return (
                <li
                  key={i}
                  className="overflow-hidden rounded-xl border bg-card transition-all hover:-translate-y-0.5 hover:shadow-md"
                >
                  {href ? (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      className="block"
                    >
                      {inner}
                    </a>
                  ) : (
                    inner
                  )}
                </li>
              );
            })}
          </ul>
        </Wrap>
      );

    case 'people':
      return (
        <Wrap html={html}>
          <ul className="grid gap-6 sm:grid-cols-2">
            {list(data.people).map((p, i) => (
              <li key={i} className="flex items-center gap-4">
                <Img
                  src={p.image}
                  alt={str(p.name)}
                  className="size-16 rounded-full object-cover"
                />
                <div>
                  <div className="font-bold tracking-pop">{str(p.name)}</div>
                  <div className="text-sm text-muted-foreground">{str(p.role)}</div>
                  {str(p.quote) && (
                    <p className="mt-1 text-sm italic text-muted-foreground">“{str(p.quote)}”</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </Wrap>
      );

    case 'faq':
      return (
        <Wrap html={html}>
          <div className="divide-y rounded-lg border">
            {list(data.faqs).map((q, i) => (
              <details key={i} className="group p-4 [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer items-center justify-between gap-4 font-bold tracking-pop">
                  {str(q.question)}
                  <span className="text-muted-foreground transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-3 whitespace-pre-line text-[15px] leading-7 text-muted-foreground">
                  {str(q.answer)}
                </p>
              </details>
            ))}
          </div>
        </Wrap>
      );

    case 'steps':
      return (
        <Wrap html={html}>
          <ol className="space-y-6">
            {list(data.steps).map((s, i) => (
              <li key={i} className="flex gap-4">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-foreground text-sm font-bold text-background">
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="font-bold tracking-pop">{str(s.title)}</div>
                  {str(s.text) && (
                    <p className="mt-1 whitespace-pre-line text-[15px] leading-7 text-muted-foreground">
                      {str(s.text)}
                    </p>
                  )}
                  <Img src={s.image} alt={str(s.title)} className="mt-3 rounded-lg border" />
                </div>
              </li>
            ))}
          </ol>
        </Wrap>
      );

    case 'timeline':
      return (
        <Wrap html={html}>
          <ol className="space-y-8 border-l pl-6">
            {list(data.events).map((e, i) => (
              <li key={i} className="relative">
                <span className="absolute -left-[29px] top-1.5 size-2 rounded-full bg-success" />
                <div className="text-[13px] font-bold text-muted-foreground">{str(e.date)}</div>
                <div className="font-bold tracking-pop">{str(e.title)}</div>
                {str(e.text) && (
                  <p className="mt-1 whitespace-pre-line text-[15px] leading-7 text-muted-foreground">
                    {str(e.text)}
                  </p>
                )}
              </li>
            ))}
          </ol>
        </Wrap>
      );

    case 'changelog':
      return (
        <Wrap html={html}>
          <ol className="space-y-8 border-l pl-6">
            {list(data.releases).map((r, i) => (
              <li key={i} className="relative">
                <span className="absolute -left-[29px] top-1.5 size-2 rounded-full bg-success" />
                <div className="flex items-baseline gap-3">
                  <span className="font-bold tracking-pop">{str(r.version)}</span>
                  <span className="text-[13px] text-muted-foreground">{str(r.date)}</span>
                </div>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-[15px] leading-7">
                  {lines(r.notes).map((line, j) => (
                    <li key={j}>{line}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </Wrap>
      );

    case 'checklist':
      return (
        <Wrap html={html}>
          <ul className="space-y-2">
            {list(data.items).map((it, i) => {
              const done = it.done === true;
              return (
                <li key={i} className="flex items-center gap-3 rounded-lg border bg-card px-4 py-3">
                  {done ? (
                    <Check className="size-4 text-success" />
                  ) : (
                    <Circle className="size-4 text-muted-foreground/50" />
                  )}
                  <span className={done ? 'text-muted-foreground line-through' : ''}>
                    {str(it.text)}
                  </span>
                </li>
              );
            })}
          </ul>
        </Wrap>
      );

    case 'quotes':
      return (
        <Wrap html={html}>
          <div className="space-y-4">
            {list(data.quotes).map((q, i) => (
              <figure
                key={i}
                className="rounded-xl border-l-4 border-l-success bg-card p-5 shadow-sm"
              >
                <blockquote className="text-lg font-medium leading-7">“{str(q.text)}”</blockquote>
                {(str(q.author) || str(q.role)) && (
                  <figcaption className="mt-3 text-sm text-muted-foreground">
                    <span className="font-bold text-foreground">{str(q.author)}</span>
                    {str(q.role) && ` · ${str(q.role)}`}
                  </figcaption>
                )}
              </figure>
            ))}
          </div>
        </Wrap>
      );

    case 'stats':
      return (
        <Wrap html={html}>
          <dl className="grid gap-4 sm:grid-cols-3">
            {list(data.stats).map((s, i) => (
              <div key={i} className="rounded-xl border bg-card p-5 text-center shadow-sm">
                <dt className="order-2 text-sm font-medium text-muted-foreground">
                  {str(s.label)}
                </dt>
                <dd className="font-display text-3xl font-bold tracking-pop">{str(s.value)}</dd>
              </div>
            ))}
          </dl>
        </Wrap>
      );

    case 'links':
      return (
        <Wrap html={html}>
          <ul className="space-y-3">
            {list(data.links).map((l, i) => {
              const href = https(l.url);
              return href ? (
                <li key={i}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="block rounded-xl border bg-card p-4 transition-all hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <div className="font-bold tracking-pop">{str(l.label)}</div>
                    {str(l.description) && (
                      <div className="mt-0.5 text-sm text-muted-foreground">
                        {str(l.description)}
                      </div>
                    )}
                  </a>
                </li>
              ) : null;
            })}
          </ul>
        </Wrap>
      );

    case 'contact':
      return (
        <Wrap html={html}>
          <dl className="divide-y rounded-lg border">
            {list(data.contacts).map((c, i) => {
              const href = https(c.url);
              return (
                <div
                  key={i}
                  className="flex flex-wrap items-baseline justify-between gap-2 px-4 py-3"
                >
                  <dt className="text-sm font-bold text-muted-foreground">{str(c.label)}</dt>
                  <dd className="font-medium">
                    {href ? (
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer nofollow"
                        className="underline"
                      >
                        {str(c.value)}
                      </a>
                    ) : (
                      str(c.value)
                    )}
                  </dd>
                </div>
              );
            })}
          </dl>
        </Wrap>
      );

    default:
      // The text layout: just the Markdown body.
      return (
        <div className="mt-6">
          <Body html={html} />
        </div>
      );
  }
}
