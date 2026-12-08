import { Button } from '@/components/ui/button';
import { CopyCommand } from '@/components/ds/controls';
import { links } from '@/lib/links';
import { HeroCanvas } from './hero-canvas';

/**
 * The hero: the promise (your agent builds the outbound, on an engine you own), the prompt to paste
 * into the agent, the sequence it builds, then the celeste band with what the seat-based tools cost.
 */
export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="wrap pb-16 sm:pb-24">
      <div className="pt-4 pb-12 sm:pt-10 sm:pb-16 lg:pt-14 lg:pb-20">
        <h1 id="hero-title" className="t-display max-w-[15ch]">
          Build your outbound sequences{' '}
          <span className="text-brand">with your AI&nbsp;agent.</span>
        </h1>
        <p className="t-sub mt-6 max-w-[40rem] sm:mt-8">
          Tell Claude Code, Cursor or any MCP agent who to reach and what to say. It writes the
          sequence, enrolls the contacts and reads the replies. OpenSequence sends every email, text
          and call from your reps&apos; own accounts: the sequencing you rent from Apollo, Outreach or
          lemlist, open source and with no per-seat price.
        </p>
        <div className="mt-10 grid max-w-[46rem] gap-3">
          <p className="font-mono text-[13px] text-muted-foreground">Paste this into your agent</p>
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
            15 reps on Apollo, Outreach or lemlist: $14,200 to $31,500 a year. On OpenSequence: one
            container and a Postgres.
          </p>
          <p className="font-mono text-[12.5px] leading-[1.55] text-foreground/75">
            Seat-based sequencers list at $79 to $175 per user each month. OpenSequence is
            Apache-2.0: the same engine for 5 senders or 500, with email, SMS, AI calls, call tasks
            and LinkedIn steps, and every reply stopping the sequence.
          </p>
        </div>
      </div>
    </section>
  );
}
