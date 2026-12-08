import { ClaudeMark, CodexMark, CursorMark } from '@/components/ds/agents';
import { Button } from '@/components/ui/button';
import { links } from '@/lib/links';

/** The agents the headline names in turn. The first is the one a reader without motion sees. */
const agents = [
  { name: 'Claude', Mark: ClaudeMark },
  { name: 'Codex', Mark: CodexMark },
  { name: 'Cursor', Mark: CursorMark },
];

/**
 * The hero, centred: the promise and the one thing to do. The connect section follows directly.
 *
 * The agent in the headline changes every few seconds (`data-roll`, played by `lib/scripts.ts`).
 * Every name is in the page; only the first is read out, and it is the one that stays when motion
 * is off.
 */
export function Hero() {
  return (
    <section
      aria-labelledby="hero-title"
      className="wrap pt-10 pb-12 text-center sm:pt-16 sm:pb-14"
    >
      <h1
        id="hero-title"
        className="t-display text-[clamp(38px,10.4vw,56px)] lg:text-[clamp(60px,5.9vw,80px)]"
      >
        Let{' '}
        <span className="roll" data-roll="2400" suppressHydrationWarning>
          {agents.map(({ name, Mark }, i) => (
            <span
              key={name}
              data-roll-item
              aria-hidden={i > 0 || undefined}
              suppressHydrationWarning
            >
              <Mark />
              {name}{' '}
            </span>
          ))}
        </span>
        <br />
        build your <span className="text-brand">sequences</span>.
      </h1>
      <div className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-4">
        <Button asChild size="lg">
          <a href={links.demo} data-demo data-event="Book Demo Button Pressed" data-location="Hero">
            Book a demo
          </a>
        </Button>
        <a
          href="/#open-source"
          data-event="Run It Yourself Button Pressed"
          data-location="Hero"
          className="text-[16px] text-brand underline underline-offset-4"
        >
          Or run it yourself
        </a>
      </div>
    </section>
  );
}
