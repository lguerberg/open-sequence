import { Button } from '@/components/ui/button';
import { links } from '@/lib/links';

/** The closing band: celeste, one line, and the same single action as the hero. */
export function Cta() {
  return (
    <section id="demo" aria-labelledby="cta-title" className="bg-band">
      <div className="wrap flex flex-col gap-8 py-16 sm:py-20 lg:flex-row lg:items-end lg:justify-between lg:gap-16">
        <h2
          id="cta-title"
          data-reveal
          className="max-w-[14ch] text-[clamp(36px,4.4vw,60px)] leading-[1.02] font-semibold tracking-[-0.045em]"
        >
          Put your agent on outbound.
        </h2>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-4" data-reveal data-delay={0.12}>
          <Button asChild variant="dark" size="lg">
            <a
              href={links.demo}
              data-demo
              data-event="Book Demo Button Pressed"
              data-location="CTA"
            >
              Book a demo
            </a>
          </Button>
          <a
            href={links.github}
            data-event="GitHub Button Pressed"
            data-location="CTA"
            className="text-[16px] underline underline-offset-4"
          >
            Read the code on GitHub
          </a>
        </div>
      </div>
    </section>
  );
}
