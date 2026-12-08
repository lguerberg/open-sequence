import { GithubIcon } from '@/components/ds/brand';
import { CopyCommand } from '@/components/ds/controls';
import { Button } from '@/components/ui/button';
import { links } from '@/lib/links';

/**
 * The one section about running it yourself. Everything else on the page is the hosted product;
 * this is where the code, the licence and the way to start on your own machine live.
 */
export function OpenSource() {
  return (
    <section id="open-source" aria-labelledby="oss-title">
      <div className="wrap grid gap-10 py-20 sm:py-28 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:gap-16">
        <div>
          <h2 id="oss-title" className="t-h2 max-w-[14ch]" data-reveal>
            Add sequences to your custom CRM
          </h2>
          <p className="t-lead mt-5 max-w-[32rem]" data-reveal data-delay={0.08}>
            You can vibe-code a CRM. You can't vibe-code the sending: replies, bounces, time zones.
            That part is open source.
          </p>
          <div className="mt-8 flex flex-wrap gap-3" data-reveal data-delay={0.14}>
            <Button asChild variant="dark">
              <a href={links.github} data-event="GitHub Button Pressed" data-location="Open Source">
                <GithubIcon className="size-4" /> Read the code
              </a>
            </Button>
            <Button asChild variant="light">
              <a
                href={links.quickstart}
                data-event="Quickstart Button Pressed"
                data-location="Open Source"
              >
                Quickstart
              </a>
            </Button>
          </div>
        </div>
        <div data-reveal data-delay={0.18}>
          <CopyCommand
            kind="prompt"
            tone="light"
            className="bg-background"
            command="Set up my sequencing infrastructure with OpenSequence, following docs.opensequence.dev/llms.txt"
          />
          <p className="mt-3 text-[14px] text-muted-foreground">
            Paste it into your agent. Nothing is sent until you connect a mailbox.
          </p>
        </div>
      </div>
    </section>
  );
}
