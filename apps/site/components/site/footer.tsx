import { Logo } from '@/components/ds/brand';
import { getAllPosts } from '@/lib/blog';
import { links } from '@/lib/links';

const cols = [
  {
    title: 'Product',
    items: [
      ['Quickstart', links.quickstart],
      ['Docs', links.docs],
      ['API reference', links.api],
      ['TypeScript SDK', links.sdk],
      ['Security', links.security],
    ],
  },
  {
    title: 'Open source',
    items: [
      ['GitHub', links.github],
      ['Architecture', links.architecture],
      ['Changelog', links.changelog],
      ['Issues', links.issues],
    ],
  },
] as const;

/** The dark footer. Every blog guide is linked here, so each one is one click from every page. */
export async function SiteFooter() {
  const posts = await getAllPosts();
  return (
    <footer className="bg-foreground text-surface">
      <div className="wrap grid gap-10 py-14 sm:grid-cols-2 sm:py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,2fr)]">
        <div>
          <Logo tone="light" />
          <p className="mt-5 max-w-xs text-[15px] leading-[1.4] text-faint">
            Open source sequencing with an MCP server. Apache-2.0.
          </p>
        </div>
        {cols.map((c) => (
          <nav key={c.title} aria-label={c.title}>
            <h3 className="text-[16px] font-semibold tracking-[-0.02em]">{c.title}</h3>
            <ul className="m-0 mt-5 flex list-none flex-col gap-3 p-0 text-[15px]">
              {c.items.map(([label, href]) => (
                <li key={label}>
                  <a href={href} className="text-faint transition-colors hover:text-surface">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ))}
        <nav aria-label="Guides">
          <h3 className="text-[16px] font-semibold tracking-[-0.02em]">
            <a href="/blog" className="hover:text-faint">
              Guides
            </a>
          </h3>
          <ul className="m-0 mt-5 list-none columns-1 gap-x-10 p-0 text-[15px] sm:columns-2 [&>li]:mb-3 [&>li]:break-inside-avoid">
            {posts.map((p) => (
              <li key={p.slug}>
                <a
                  href={`/blog/${p.slug}`}
                  className="text-faint transition-colors hover:text-surface"
                >
                  {p.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="border-t border-white/10">
        <div className="wrap py-6 text-[13px] text-faint">© 2026 OpenSequence, Apache-2.0</div>
      </div>
    </footer>
  );
}
