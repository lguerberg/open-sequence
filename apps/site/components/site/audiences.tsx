import { Section, SectionHeading } from '@/components/ds/frame';
import { ArrowGlyph } from '@/components/ds/glyphs';
import { audiences } from '@/lib/content';

/**
 * Who runs sequences on the engine: one row per team, with the steps its sequences usually chain,
 * written in mono as the sequence itself so each row reads like a definition, not a slogan.
 */
export function Audiences() {
  return (
    <Section id="use-cases" labelledBy="use-cases-title" inner="py-20 sm:py-28">
      <SectionHeading
        id="use-cases-title"
        title="Every sequence your product sends, on one engine"
        lede="Whoever writes to people one at a time, over days, across channels, runs the same loop: send, wait, follow up, hand a task to a human, stop on a reply. OpenSequence runs that loop for any team."
      />
      <ul className="m-0 mt-12 grid list-none gap-x-16 border-t border-foreground p-0 lg:grid-cols-2">
        {audiences.map((a) => (
          <li key={a.label} className="flex flex-col border-b border-border py-7">
            <div className="flex items-baseline justify-between gap-6">
              <h3 className="t-h3">{a.label}</h3>
              {a.guide ? (
                <a
                  href={a.guide}
                  className="inline-flex shrink-0 items-center gap-2 font-mono text-[13px] text-foreground underline decoration-1 underline-offset-4 transition-colors hover:text-brand"
                >
                  Guide<span className="sr-only">: {a.label}</span>
                  <ArrowGlyph className="size-3.5" />
                </a>
              ) : null}
            </div>
            <p className="t-body mt-3 text-ink-2">{a.text}</p>
            <ol
              aria-label={`A typical ${a.label.toLowerCase()} sequence`}
              className="m-0 mt-4 flex list-none flex-wrap items-center gap-x-2 gap-y-1 p-0 font-mono text-[12.5px] text-brand"
            >
              {a.steps.map((step, i) => (
                <li key={step} className="inline-flex items-center gap-2">
                  {i > 0 ? (
                    <span aria-hidden="true" className="text-faint">
                      →
                    </span>
                  ) : null}
                  {step}
                </li>
              ))}
            </ol>
          </li>
        ))}
      </ul>
    </Section>
  );
}
