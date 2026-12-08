import { Section } from '@/components/ds/frame';
import { ArrowGlyph } from '@/components/ds/glyphs';
import { DOCS } from '@/lib/links';

const guide = `${DOCS}/docs/concepts/enrollment/where-a-contact-is`;

/**
 * A screenshot of the real docs: the page that turns one enrollment's journey into a picture, with
 * the GET /v1/enrollments/{id} response it reads. One big image, no cards, between the code and the
 * argument against building it yourself.
 */
export function Journey() {
  return (
    <Section id="journey" labelledBy="journey-title" inner="py-20 sm:py-28">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-end lg:gap-16">
        <h2 id="journey-title" className="t-h2">
          One GET returns everything that happened to a contact
        </h2>
        <p className="t-lead">
          <code className="font-mono text-[0.9em]">GET /v1/enrollments/{'{id}'}</code> returns the
          enrollment, the contact, the sequence version, every run with the branch it took and the
          facts it read, every message, signal and task. The docs show how to draw it.
        </p>
      </div>
      <figure className="m-0 mt-12">
        <a href={guide} className="block">
          <img
            src="/images/docs-journey.png"
            width={1440}
            height={900}
            loading="lazy"
            decoding="async"
            alt="The OpenSequence docs page 'Show where a contact is in a sequence': the curl call to GET /v1/enrollments/{id} and the JSON it returns, with the enrollment, the contact, the version and each run's node, status and branch."
            className="block h-auto w-full rounded-panel border border-border"
          />
        </a>
        <figcaption className="mt-4 flex flex-wrap items-center justify-between gap-3 font-mono text-[13px] text-muted-foreground">
          <span>docs.opensequence.dev, the journey guide</span>
          <a
            href={guide}
            className="inline-flex items-center gap-2 text-foreground underline decoration-1 underline-offset-4 transition-colors hover:text-brand"
          >
            Read the guide <ArrowGlyph />
          </a>
        </figcaption>
      </figure>
    </Section>
  );
}
