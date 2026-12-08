import { Section, SectionHeading } from '@/components/ds/frame';
import { Label, Mark } from '@/components/ds/marks';
import { buildTimeline, hardParts } from '@/lib/content';
import { links } from '@/lib/links';
import { cn } from '@/lib/utils';

/**
 * The argument against building it yourself: the claim, a band with what usually happens, then the
 * nine hard parts as a plain list, each with how the engine handles it and the identifier it leaves.
 */
export function HardParts() {
  return (
    <>
      <Section id="hard-parts" labelledBy="hard-parts-title" inner="py-16 sm:py-20">
        <SectionHeading
          id="hard-parts-title"
          title="What breaks when you build sequencing yourself"
          lede="A cron job sends the first email on day one. Double sends, missed replies, time zones and opt-outs fill the months after."
        />
      </Section>

      <section
        aria-label="If you build it yourself"
        className="relative border-t border-border bg-peri"
      >
        <div className="wrap pt-16 pb-24 sm:pt-20 sm:pb-28">
          <Label>If you build it yourself</Label>
          <ol className="m-0 mt-10 grid list-none gap-10 p-0 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
            {buildTimeline.map((t, i) => (
              <li key={t.when} className="flex gap-4">
                <Mark className={cn('mt-2', i === buildTimeline.length - 1 && 'bg-bad')} />
                <div>
                  <h3 className="t-h3">{t.when}</h3>
                  <p className="t-body mt-3 max-w-[17rem]">{t.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <a
          href={links.architecture}
          className="absolute right-0 bottom-0 hidden bg-background py-4 pr-8 pl-8 font-mono text-[15px] text-foreground sm:block lg:pr-[max(32px,calc((100vw-1216px)/2))]"
        >
          See how it is built in the{' '}
          <span className="link-corner underline decoration-1 underline-offset-[5px]">
            architecture document
          </span>
        </a>
      </section>

      <Section labelledBy="problems-title" inner="py-20 sm:py-28">
        <h2 id="problems-title" className="t-h2 max-w-3xl">
          Nine problems, and how the engine handles each
        </h2>
        <div
          aria-hidden="true"
          className="mt-12 hidden grid-cols-[200px_minmax(0,1fr)_minmax(0,1fr)] gap-8 border-b border-foreground pb-3 font-mono text-[12px] tracking-[0.08em] text-muted-foreground uppercase lg:grid"
        >
          <span>Problem</span>
          <span>What goes wrong</span>
          <span>How OpenSequence handles it</span>
        </div>
        <ul className="m-0 mt-12 list-none p-0 lg:mt-0">
          {hardParts.map((h) => (
            <li
              key={h.label}
              className="grid gap-3 border-b border-border py-6 lg:grid-cols-[200px_minmax(0,1fr)_minmax(0,1fr)] lg:gap-8"
            >
              <h3 className="t-h3">{h.label}</h3>
              <p className="t-body text-ink-2">{h.problem}</p>
              <div>
                <p className="t-body">{h.handled}</p>
                <code className="mt-3 inline-block rounded-control bg-surface-2 px-2 py-0.5 font-mono text-[12px] text-foreground">
                  {h.evidence}
                </code>
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-10 sm:hidden">
          <a
            href={links.architecture}
            className="link-corner font-mono text-[15px] underline decoration-1 underline-offset-[5px]"
          >
            Read the architecture document
          </a>
        </div>
      </Section>
    </>
  );
}
