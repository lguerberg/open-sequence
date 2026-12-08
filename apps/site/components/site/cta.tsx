import { Button } from '@/components/ui/button';
import { CopyCommand } from '@/components/ds/controls';
import { links } from '@/lib/links';

/** The closing band: celeste, the call to action, and the wordmark, cropped at the bottom. */
export function Cta() {
  return (
    <section aria-labelledby="cta-title" className="overflow-hidden bg-sky">
      <div className="wrap pt-16 sm:pt-20">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end">
          <div>
            <h2
              id="cta-title"
              className="text-[clamp(36px,4.4vw,60px)] leading-[1.02] font-semibold tracking-[-0.045em]"
            >
              Try it on your laptop first.
            </h2>
            <p className="t-body mt-6 max-w-[34rem]">
              <code>docker compose up</code> starts it with fake mail and SMS providers. Nothing is
              sent until you connect a real mailbox.
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <CopyCommand tone="band" command="npm install @opensequence/sdk" />
            <CopyCommand tone="band" command="docker compose up" />
            <div className="flex flex-wrap gap-3">
              <Button asChild variant="dark" size="lg">
                <a href={links.quickstart}>Start building</a>
              </Button>
              <Button asChild variant="light" size="lg">
                <a href={links.docs}>Read the docs</a>
              </Button>
            </div>
          </div>
        </div>
      </div>
      <p
        aria-hidden="true"
        className="mt-12 -mb-[0.2em] px-3 text-[clamp(64px,15vw,220px)] leading-[0.8] font-semibold tracking-[-0.06em] whitespace-nowrap text-foreground select-none sm:mt-16 lg:px-6"
      >
        open<span className="text-brand">sequence</span>
      </p>
    </section>
  );
}
