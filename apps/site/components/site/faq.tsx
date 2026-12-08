import { Accordion } from '@/components/ds/accordion';
import { faq } from '@/lib/content';

export function Faq() {
  return (
    <section id="faq" aria-labelledby="faq-title" className="border-t border-border">
      <div className="wrap grid gap-10 py-20 sm:py-28 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16">
        <h2 id="faq-title" className="t-h2" data-reveal>
          Questions
        </h2>
        <div>
          <div className="h-px bg-foreground" data-reveal="rule" />
          <div data-reveal data-delay={0.1}>
            <Accordion name="faq" items={faq} />
          </div>
        </div>
      </div>
    </section>
  );
}
