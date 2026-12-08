import type { Metadata } from 'next';
import { Compare } from '@/components/site/compare';
import { Connect } from '@/components/site/connect';
import { Cta } from '@/components/site/cta';
import { Faq } from '@/components/site/faq';
import { SiteFooter } from '@/components/site/footer';
import { SiteHeader } from '@/components/site/header';
import { Hero } from '@/components/site/hero';
import { JsonLd } from '@/components/site/json-ld';
import { OpenSource } from '@/components/site/open-source';

/** Only the home page points its canonical at `/`: the layout's metadata is inherited by the 404 and design pages too. */
export const metadata: Metadata = { alternates: { canonical: '/' } };

export default function Page() {
  return (
    <>
      <JsonLd />
      <SiteHeader />
      <main>
        <Hero />
        <Connect />
        <Compare />
        <OpenSource />
        <Faq />
        <Cta />
      </main>
      <SiteFooter />
    </>
  );
}
