import { CodeWindow } from '@/components/ds/code-card';
import { Section, SectionHeading } from '@/components/ds/frame';
import { ArrowGlyph } from '@/components/ds/glyphs';
import { Tabs } from '@/components/ds/tabs';
import { useCases } from '@/lib/content';
import { DOCS, links } from '@/lib/links';

/**
 * The use-case switcher, in the shape of a code section: the cases as a list on the left, the dark
 * code window on the right, and what the code does under it.
 */
export function UseCases() {
  return (
    <Section id="how-it-works" labelledBy="how-it-works-title" inner="py-20 sm:py-28">
      <SectionHeading
        id="how-it-works-title"
        title="Every step is one call your agent can make"
        lede="Create a sequence, enroll contacts, add steps, read replies. Your agent makes these calls through the MCP server; your backend makes the same ones through the REST API or the TypeScript SDK."
      />
      <Tabs
        name="uc"
        variant="side"
        className="mt-12 grid gap-4 lg:grid-cols-[260px_minmax(0,1fr)] lg:items-start lg:gap-8"
        items={useCases.map((u) => ({
          id: u.id,
          label: u.label,
          panel: (
            <div>
              <CodeWindow
                tag={u.file}
                meta={u.meta}
                code={u.code}
                lang={u.lang}
                className="lg:min-h-[560px]"
              />
              <div className="mt-4 grid gap-x-8 gap-y-3 border-t border-border pt-4 sm:grid-cols-[minmax(0,1fr)_auto]">
                <p className="font-mono text-[14px] leading-[1.5] text-foreground">
                  {u.claim}
                  {u.lang === 'typescript' && (
                    <>
                      {' '}
                      <span className="text-foreground/60">
                        Install it with{' '}
                        <a href={links.npm} className="underline underline-offset-2 hover:text-foreground">
                          npm install @opensequence/sdk
                        </a>
                        .
                      </span>
                    </>
                  )}
                </p>
                <a
                  href={`${DOCS}${u.href}`}
                  className="inline-flex items-center gap-3 self-start font-mono text-[14px] text-foreground underline decoration-1 underline-offset-4 transition-colors hover:text-brand"
                >
                  Read the guide <ArrowGlyph />
                </a>
              </div>
            </div>
          ),
        }))}
      />
    </Section>
  );
}
