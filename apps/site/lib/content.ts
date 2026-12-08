/** All landing copy in one place. */

/** OpenSequence next to the two things people weigh it against. */
export const comparisonColumns = [
  { name: 'OpenSequence', note: 'Open source, or our cloud' },
  { name: 'Seat-based tools', note: 'Apollo, Outreach, Salesloft, lemlist' },
  { name: 'Build it yourself', note: 'A cron job and a queue' },
] as const;

/** A cell is a mark (yes, some, no) and at most a few words. */
export type Cell = { mark: 'yes' | 'some' | 'no'; text?: string };

/** The price row, read first: a figure and what it is for. */
export const comparisonPrice: Array<{ figure: string; text: string }> = [
  { figure: '$0', text: 'Apache 2.0, every feature' },
  { figure: '$79–180', text: 'a seat, each month' },
  { figure: 'Months', text: 'of an engineer' },
];

export const comparison: Array<{ label: string; cells: [Cell, Cell, Cell] }> = [
  {
    label: 'Your agent drives it over MCP',
    cells: [{ mark: 'yes', text: '27 tools' }, { mark: 'some', text: 'In some' }, { mark: 'no' }],
  },
  {
    label: 'Runs on your own servers',
    cells: [{ mark: 'yes', text: 'Or our cloud' }, { mark: 'no' }, { mark: 'yes' }],
  },
  {
    label: "Sends from each rep's mailbox",
    cells: [{ mark: 'yes', text: 'Not Microsoft 365 yet' }, { mark: 'yes' }, { mark: 'no' }],
  },
  {
    label: 'Stops on a reply, bounce or opt-out',
    cells: [{ mark: 'yes' }, { mark: 'yes' }, { mark: 'no' }],
  },
  {
    label: 'Contact database and warm-up',
    cells: [
      { mark: 'no', text: 'Bring your own' },
      { mark: 'some', text: 'In some' },
      { mark: 'no' },
    ],
  },
  {
    label: 'An app for the reps',
    cells: [{ mark: 'no', text: 'Your agent or CRM' }, { mark: 'yes' }, { mark: 'no' }],
  },
];

export const faq: Array<{ q: string; a: string }> = [
  {
    q: 'Does it replace Apollo, Outreach or lemlist?',
    a: 'It replaces the sequencing: multi-step email, SMS, calls and LinkedIn tasks, reply detection and per-step analytics. It has no contact database and no inbox warm-up, so keep a data provider for lists.',
  },
  {
    q: 'What can the agent do?',
    a: 'Through the MCP server, Claude Code, Codex, Cursor or any MCP client can create and publish sequences, save contacts, preview and enroll, read what happened to a contact and pull analytics. A key with the enroll scope cannot edit sequences, senders or settings.',
  },
  {
    q: 'Which mailboxes work?',
    a: 'Gmail and Google Workspace with an app password, and any provider that allows SMTP and IMAP with a password. Most Microsoft 365 mailboxes cannot connect yet, because Microsoft turned off password sign-in.',
  },
  {
    q: 'Can an AI agent make the phone calls?',
    a: 'Yes. A call step has an AI voice agent from Allo phone the contact between 08:00 and 21:00 in their time zone, with your brief. The sequence branches on the result. Call steps can also be tasks for a rep.',
  },
  {
    q: 'Do I have to host it?',
    a: 'No. OpenSequence Cloud runs it for you: book a demo. To run it yourself you need Docker and Postgres 14 or newer. Redis is optional, as the queue.',
  },
  {
    q: 'Can I build custom sequences inside my own CRM?',
    a: 'Yes. Your CRM keeps the people and the screens; OpenSequence runs the sequences next to it. Add an Enroll button that calls the API, and webhooks tell your CRM when someone replies, books a meeting or bounces. With Attio, a step can branch on live person, company and deal data. The guide "How to add sequences to your own CRM or ATS" walks through it with code.',
  },
  {
    q: 'Which teams use it besides sales?',
    a: 'Recruiters for candidate outreach from their ATS, customer success for onboarding and renewal check-ins, and teams building AI SDRs that need a sending backend. Each has a guide on the blog.',
  },
  {
    q: 'Can I use it without an agent?',
    a: 'Yes. The REST API and the TypeScript SDK do everything the MCP server does, so you can build sequencing into your own product or CRM.',
  },
];
