import { Button } from '@/components/ui/button';
import { CopyCommand } from '@/components/ds/controls';
import { links } from '@/lib/links';
import { HeroCanvas } from './hero-canvas';

/** The hero: what it is, the prompt to paste into the agent, the product, then what seats cost. */
export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="wrap pb-16 sm:pb-24">
      <div className="pt-4 pb-12 sm:pt-10 sm:pb-16 lg:pt-14 lg:pb-20">
        <h1 id="hero-title" className="t-display max-w-[14ch]">
          Let Claude Code run your outbound.
        </h1>
        <p className="t-sub mt-6 max-w-[36rem] sm:mt-8">
          OpenSequence is an open source sequencer with an MCP server. Your agent writes the
          sequence and enrolls the leads. The engine sends from your reps&apos; mailboxes and stops
          when someone replies.
        </p>
        <p className="t-sub mt-4 max-w-[36rem]">No seats to pay for.</p>
        <div className="mt-10 grid max-w-[46rem] gap-3">
          <p className="font-mono text-[13px] text-muted-foreground">Paste into Claude Code or Cursor</p>
          <CopyCommand command="Build my outbound sequences with OpenSequence: docs.opensequence.dev/llms.txt" />
          <div className="mt-2 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <a href={links.quickstart}>Start building</a>
            </Button>
            <Button asChild variant="light" size="lg" className="bg-surface hover:bg-surface-2">
              <a href={links.docs}>Read the docs</a>
            </Button>
          </div>
        </div>
        <div className="mt-14 sm:mt-20">
          <HeroCanvas />
        </div>
      </div>

      <div className="relative overflow-hidden rounded-panel bg-band px-6 py-8 text-foreground sm:px-12 sm:py-11">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end lg:gap-12">
          <p className="text-[clamp(24px,2.5vw,34px)] leading-[1.1] font-semibold tracking-[-0.035em]">
            Fifteen reps on Apollo, Outreach or lemlist cost $14,200 to $31,500 a year at list
            price.
          </p>
          <p className="font-mono text-[12.5px] leading-[1.55] text-foreground/75">
            That is $79 to $175 per rep per month. OpenSequence is Apache-2.0. It runs in one
            container next to a Postgres, and the bill is the same for 5 reps or 500.
          </p>
        </div>
      </div>
    </section>
  );
}
