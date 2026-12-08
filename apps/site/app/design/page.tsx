import type { Metadata } from 'next';
import { Button } from '@/components/ui/button';
import { Accordion } from '@/components/ds/accordion';
import { Logo } from '@/components/ds/brand';
import { CodeWindow } from '@/components/ds/code-card';
import { CopyCommand } from '@/components/ds/controls';
import { Card, Section, SectionHeading } from '@/components/ds/frame';
import * as G from '@/components/ds/glyphs';
import { Badge, Chip, Dot, Label, Mark } from '@/components/ds/marks';
import { Tabs } from '@/components/ds/tabs';

export const metadata: Metadata = {
  title: 'Design system',
  robots: { index: false, follow: false },
};

const palette: Array<[token: string, hex: string, use: string]> = [
  ['background', '#FFFFFF', 'the ground'],
  ['surface', '#F2F5F8', 'panels, the command wells'],
  ['surface-2', '#E6EBF1', 'hover on a panel'],
  ['border', '#DDE4EC', 'hairlines'],
  ['foreground', '#14202E', 'navy ink: text, list rules, the footer'],
  ['ink-2', '#3D4A59', 'subheads, table cells'],
  ['muted-foreground', '#66727F', 'footnotes, captions'],
  ['brand', '#2B6FAE', 'deep celeste: the primary button, links, step numbers'],
  ['band', '#74ACDF', 'celeste, from the logo: the closing band, tool names in the terminal'],
  ['brand-soft', '#E4EEF7', 'the OpenSequence column in the table'],
  ['code', '#14202E', 'the terminal and the code window'],
  ['lime', '#8EC3EE', 'the file tag on code'],
];

const typeScale: Array<[cls: string, spec: string, sample: string]> = [
  ['t-display', 'Schibsted Grotesk 600, 44 to 80, -0.05em', 'Let Claude Code run your outbound.'],
  [
    't-sub',
    'Schibsted Grotesk 400, 19 to 24, -0.02em',
    'An open source sequencer your agent drives over MCP.',
  ],
  ['t-h2', 'Schibsted Grotesk 600, 32 to 46, -0.04em', 'Fifteen reps, one year'],
  ['t-h3', 'Schibsted Grotesk 500, 21, -0.025em', 'Connect your agent'],
  [
    't-lead',
    'Schibsted Grotesk 400, 17 to 19',
    'The quickstart covers the API key and the mailbox.',
  ],
  [
    't-body',
    'Schibsted Grotesk 400, 16 / 1.55',
    'Gmail and Google Workspace work with an app password.',
  ],
  ['t-label', 'IBM Plex Mono 500, 12, 0.1em, uppercase', 'Not used on the landing'],
];

const snippet = `import { OpenSequence } from '@opensequence/sdk';

const oseq = new OpenSequence({ baseUrl: process.env.SEQ_URL!, apiKey: process.env.SEQ_KEY! });
await oseq.sequences.enroll('seq_01J9', { contacts: ['dana'], sender: 'max' });`;

/** The system on one page: tokens, type, then every component the landing uses. */
export default function DesignPage() {
  return (
    <main>
      <header className="wrap flex h-24 items-center justify-between">
        <Logo />
        <span className="font-mono text-[13px] text-muted-foreground">design system</span>
      </header>

      <Section labelledBy="ds-color" inner="py-16">
        <SectionHeading id="ds-color" title="White and navy, one celeste" />
        <ul className="m-0 mt-10 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-4">
          {palette.map(([token, hex, use]) => (
            <Card as="li" key={token} className="flex items-center gap-4">
              <span
                className="size-14 shrink-0 rounded-control border border-border"
                style={{ background: hex }}
              />
              <span className="min-w-0">
                <span className="block font-mono text-[13px] text-foreground">{token}</span>
                <span className="block font-mono text-[12px] text-muted-foreground">{hex}</span>
                <span className="block truncate text-[14px] text-ink-2">{use}</span>
              </span>
            </Card>
          ))}
        </ul>
      </Section>

      <Section labelledBy="ds-type" inner="py-16">
        <SectionHeading id="ds-type" title="Schibsted Grotesk and IBM Plex Mono" />
        <div className="mt-10 flex flex-col gap-4">
          {typeScale.map(([cls, spec, sample]) => (
            <Card
              key={cls}
              className="grid gap-3 p-6 md:grid-cols-[220px_minmax(0,1fr)] md:items-baseline"
            >
              <span className="font-mono text-[12px] text-muted-foreground">
                .{cls}
                <br />
                {spec}
              </span>
              <span className={cls}>{sample}</span>
            </Card>
          ))}
        </div>
      </Section>

      <Section labelledBy="ds-actions" inner="py-16">
        <SectionHeading id="ds-actions" title="Buttons, commands, links" />
        <div className="mt-10 flex flex-wrap items-center gap-3">
          <Button size="lg">
            Get started <G.ArrowGlyph />
          </Button>
          <Button variant="light" size="lg">
            Start building
          </Button>
          <Button variant="soft" size="lg">
            Read the docs
          </Button>
          <Button variant="dark">Dark</Button>
          <Button variant="light" size="sm">
            Small
          </Button>
          <Button variant="link" size="inline">
            build vs. buy
          </Button>
        </div>
        <div className="mt-6 max-w-xl">
          <CopyCommand command="docker compose up" />
        </div>
        <div className="relative mt-6 overflow-hidden rounded-panel bg-band px-6 py-10 text-foreground sm:px-12">
          <p className="text-[32px] font-semibold tracking-[-0.035em]">The celeste band</p>
          <div className="mt-6 max-w-xl">
            <CopyCommand
              tone="band"
              command="Set up OpenSequence from docs.opensequence.dev/llms.txt"
            />
          </div>
        </div>
      </Section>

      <Section labelledBy="ds-marks" inner="py-16">
        <SectionHeading id="ds-marks" title="Labels, chips, badges, glyphs" />
        <div className="mt-10 flex flex-wrap items-center gap-4">
          <Label>A group without a heading</Label>
          <Mark />
          <Chip>email</Chip>
          <Chip>sms</Chip>
          <Badge tone="done">done</Badge>
          <Badge tone="wait">wait</Badge>
          <Badge tone="reply">reply</Badge>
          <Badge tone="failed">failed</Badge>
          <Badge tone="exit">exited</Badge>
          <Dot tone="ok" />
          {Object.entries(G).map(([name, Glyph]) => (
            <span key={name} title={name} className="text-foreground">
              <Glyph className="size-6" />
            </span>
          ))}
        </div>
      </Section>

      <Section labelledBy="ds-cards" inner="py-16">
        <SectionHeading id="ds-cards" title="Panels, the code window, tabs, accordion" />
        <div className="mt-10 grid gap-5 lg:grid-cols-2">
          <Card className="flex flex-col gap-5 p-6">
            <h3 className="t-h3">A panel</h3>
            <p className="t-body">
              A step darker than the ground, panel corners. Lists and tables stay square.
            </p>
          </Card>
          <CodeWindow tag="enroll.ts" meta="@opensequence/sdk" code={snippet} lang="typescript" />
          <Card className="p-6">
            <Tabs
              name="ds-tabs"
              items={[
                { id: 'a', label: 'Email', panel: <p className="t-body mt-4">An email step.</p> },
                { id: 'b', label: 'Wait', panel: <p className="t-body mt-4">A wait step.</p> },
                {
                  id: 'c',
                  label: 'Task',
                  panel: <p className="t-body mt-4">A task for the sender.</p>,
                },
              ]}
            />
          </Card>
          <Card className="px-6 py-2">
            <Accordion
              name="ds-faq"
              items={[
                { q: 'Is it open source?', a: 'Yes, Apache-2.0.' },
                { q: 'What does it need?', a: 'Postgres 14 or newer.' },
              ]}
            />
          </Card>
        </div>
      </Section>
    </main>
  );
}
