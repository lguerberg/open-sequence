/** All landing copy in one place. Code samples use the real @opensequence/sdk surface and node types. */

export type UseCase = {
  id: string;
  label: string;
  file: string;
  meta: string;
  lang: 'typescript' | 'json' | 'text';
  code: string;
  claim: string;
  href: string;
};

export const useCases: UseCase[] = [
  {
    id: 'create',
    label: 'Create a sequence',
    file: 'create-sequence.ts',
    meta: '@opensequence/sdk',
    lang: 'typescript',
    href: '/docs/concepts/sequence/definition',
    claim: 'A sequence is a JSON document. Create it with one call.',
    code: `import { OpenSequence } from '@opensequence/sdk';

const { SEQ_URL, SEQ_KEY } = process.env;
const oseq = new OpenSequence({ baseUrl: SEQ_URL!, apiKey: SEQ_KEY! });

const email = {
  subject: 'Hi {{ contact.first_name }}',
  body: 'Quick question…',
};

const { sequence, version } = await oseq.sequences.create({
  name: 'UK intro',
  definition: {
    entry: 'hi',
    exit_on: ['reply'],
    nodes: {
      hi: { type: 'outreach', channel: 'email', action: 'send', params: email },
    },
  },
});
await oseq.sequences.versions.publish(sequence.id, version.id);`,
  },
  {
    id: 'enroll',
    label: 'Enroll contacts',
    file: 'enroll.ts',
    meta: '@opensequence/sdk',
    lang: 'typescript',
    href: '/docs/concepts/enrollment',
    claim: 'Enroll a contact with a sender. The engine schedules and sends every step after that.',
    code: `import { OpenSequence } from '@opensequence/sdk';

const { SEQ_URL, SEQ_KEY } = process.env;
const oseq = new OpenSequence({ baseUrl: SEQ_URL!, apiKey: SEQ_KEY! });

const { items } = await oseq.sequences.list();
const ukIntro = items.find((s) => s.name === 'UK intro')!;

await oseq.senders.upsert('max', { name: 'Max Rivera', email: 'max@acme.com' });
await oseq.contacts.upsert('dana', {
  first_name: 'Dana',
  email: 'dana@example.com',
});

// First email at 09:12 Dana's time, from Max's own mailbox
await oseq.sequences.enroll(ukIntro.id, { contacts: ['dana'], sender: 'max' });`,
  },
  {
    id: 'email',
    label: 'Add an email step',
    file: 'add-email-step.ts',
    meta: '@opensequence/sdk',
    lang: 'typescript',
    href: '/docs/concepts/sequence/nodes',
    claim: 'Copy the live version, add a step, publish. Running enrollments keep their version.',
    code: `import { OpenSequence } from '@opensequence/sdk';

const { SEQ_URL, SEQ_KEY } = process.env;
const oseq = new OpenSequence({ baseUrl: SEQ_URL!, apiKey: SEQ_KEY! });

const { items } = await oseq.sequences.list();
const ukIntro = items.find((s) => s.name === 'UK intro')!;

// A new draft, copied from the live version
const draft = await oseq.sequences.versions.create(ukIntro.id, { tag: 'v2' });
const { definition, lockVersion } = draft;

// After the first email is sent, follow up in the same thread
const followUp = { subject: 'Re: hi', body: '…', reply_in_thread: true };
definition.nodes.hi.next = { sent: 'bump' };
definition.nodes.bump = { type: 'outreach', channel: 'email', action: 'send' };
definition.nodes.bump.params = followUp;

await oseq.sequences.versions.saveDraft(ukIntro.id, draft.id, {
  definition,
  lock_version: lockVersion,
});
await oseq.sequences.versions.publish(ukIntro.id, draft.id);`,
  },
  {
    id: 'call',
    label: 'Add a call task',
    file: 'add-call-task.ts',
    meta: '@opensequence/sdk',
    lang: 'typescript',
    href: '/docs/modules/sms/allo',
    claim:
      'A call step is a task for the sender. Allo dials it, and the outcome moves the sequence on.',
    code: `import { OpenSequence } from '@opensequence/sdk';

const { SEQ_URL, SEQ_KEY } = process.env;
const oseq = new OpenSequence({ baseUrl: SEQ_URL!, apiKey: SEQ_KEY! });

await oseq.senders.upsert('max', { name: 'Max Rivera', email: 'max@acme.com' });
await oseq.senders.setSms('max', { allo_user_id: 'usr-1', number: '+14155550123' });

// Use it in any sequence: Max gets a task, pushed into his Allo dialer
const callStep = {
  type: 'task',
  params: { kind: 'call', title: 'Call {{ contact.first_name }}', due: '1bd', dialer: true },
  next: { completed: 'wait_reply', no_answer: 'bump' },
};`,
  },
  {
    id: 'ai-call',
    label: 'Add an AI call',
    file: 'ai-call-step.json',
    meta: 'sequence definition',
    lang: 'json',
    href: '/docs/modules/calls/allo',
    claim:
      'An Allo agent phones the contact with your brief, inside calling hours. The outcome of the call picks the next step.',
    code: `{
  "type": "outreach",
  "channel": "call",
  "action": "agent_call",
  "params": {
    "agent_id": "agt-…",
    "title": "Confirm Friday delivery",
    "description": "Ask if Friday delivery still works. If not, offer Monday."
  }
}`,
  },
  {
    id: 'mailbox',
    label: 'Connect a mailbox',
    file: 'connect-mailbox.ts',
    meta: '@opensequence/sdk',
    lang: 'typescript',
    href: '/docs/modules/email',
    claim: 'Each sender connects their mailbox once. Every email leaves from their own inbox.',
    code: `import { OpenSequence } from '@opensequence/sdk';

const { SEQ_URL, SEQ_KEY } = process.env;
const oseq = new OpenSequence({ baseUrl: SEQ_URL!, apiKey: SEQ_KEY! });

await oseq.senders.upsert('max', { name: 'Max Rivera', email: 'max@acme.com' });

// SMTP sends, IMAP reads replies. Gmail works with an app password.
// Both logins are checked first; every email leaves from max@acme.com.
const login = { user: 'max@acme.com', password: process.env.MAX_APP_PASSWORD!, secure: true };
await oseq.senders.setSmtp('max', {
  provider: 'smtp',
  smtp: { host: 'smtp.gmail.com', port: 465, ...login },
  imap: { host: 'imap.gmail.com', port: 993, ...login },
});`,
  },
  {
    id: 'webhooks',
    label: 'Get webhooks',
    file: 'webhooks.ts',
    meta: 'Standard Webhooks',
    lang: 'typescript',
    href: '/docs/webhooks/events',
    claim: 'Register an endpoint once. Exits, replies and tasks arrive signed.',
    code: `import express from 'express';
import { OpenSequence, verifyWebhook } from '@opensequence/sdk';

const { SEQ_URL, SEQ_KEY } = process.env;
const oseq = new OpenSequence({ baseUrl: SEQ_URL!, apiKey: SEQ_KEY! });

const { secret } = await oseq.webhooks.create({
  url: 'https://crm.acme.com/hooks/seq',
  event_types: ['enrollment.exited'],
});

const app = express();
app.post('/hooks/seq', express.raw({ type: '*/*' }), (req, res) => {
  const event = verifyWebhook({ secret, headers: req.headers, body: req.body });
  console.log(event.type, event.data.exit_reason); // exited, replied
  res.sendStatus(204);
});`,
  },
  {
    id: 'results',
    label: 'Track results',
    file: 'analytics.ts',
    meta: '@opensequence/sdk',
    lang: 'typescript',
    href: '/docs/analytics/endpoints',
    claim: 'Analytics count each reply and meeting once, per sequence and per step.',
    code: `import { OpenSequence } from '@opensequence/sdk';

const { SEQ_URL, SEQ_KEY } = process.env;
const oseq = new OpenSequence({ baseUrl: SEQ_URL!, apiKey: SEQ_KEY! });

const { items } = await oseq.sequences.list();
const ukIntro = items.find((s) => s.name === 'UK intro')!;

const stats = await oseq.analytics.summary(ukIntro.id);
// enrolled: 412, replies: 61, reply_rate_per_100_enrolled: 14.8

// Which step earns the replies
const { nodes } = await oseq.analytics.nodes(ukIntro.id);`,
  },
];

/** Who runs sequences on the engine. Each card is one team's job, with the steps it usually chains. */
export type Audience = {
  label: string;
  text: string;
  steps: string[];
  /** A guide on the blog that covers this team's sequences end to end. */
  guide?: string;
};

export const audiences: Audience[] = [
  {
    label: 'Sales prospecting',
    text: "Outbound from each rep's own mailbox, with call tasks and LinkedIn steps, inside the CRM your reps already use.",
    steps: ['email', 'wait 2bd', 'call task', 'linkedin', 'exit on reply'],
    guide: '/blog/add-sales-sequences-to-your-crm',
  },
  {
    label: 'AI agents',
    text: 'The agent picks who to contact and writes the first line. The engine sends and stops on replies. With an enroll key, the agent cannot edit sequences.',
    steps: ['mcp', 'enroll scope', 'journey', 'analytics'],
    guide: '/blog/ai-sdr-sequencing-backend',
  },
  {
    label: 'Recruiting',
    text: "Candidate outreach from the recruiter's inbox that stops the moment someone answers, with every event sent back to your ATS.",
    steps: ['email', 'wait 3bd', 'follow-up in thread', 'linkedin', 'exit on reply'],
    guide: '/blog/recruiting-outreach-sequences',
  },
  {
    label: 'Customer onboarding',
    text: 'Personal check-ins from the account owner after a signup or a kickoff, branching on what the customer did in your product.',
    steps: ['email', 'wait 2d', 'if attrs.activated', 'call task'],
    guide: '/blog/customer-success-sequences',
  },
  {
    label: 'Renewals and expansion',
    text: 'Account manager sequences ahead of a renewal date, with a call task when the email goes unanswered.',
    steps: ['email', 'wait for reply 5d', 'call task', 'sms'],
    guide: '/blog/customer-success-sequences#a-renewal-sequence-that-starts-on-time',
  },
  {
    label: 'Partnerships, investors, press',
    text: 'Founder-led outreach to partners, investors or journalists, sent one at a time from a real inbox under a daily cap.',
    steps: ['email', 'wait 4bd', 'follow-up in thread', 'exit on reply'],
  },
  {
    label: 'Event and demo follow-up',
    text: "Follow up with every booth scan, webinar attendee or demo no-show, at 09:00 in each person's own time zone.",
    steps: ['email', 'wait 1bd', 'sms', 'ai call', 'exit on meeting'],
  },
  {
    label: 'SaaS platforms',
    text: 'Ship sequences as a feature of your own product. One deployment holds a project per customer, each with its own keys and data.',
    steps: ['project per tenant', 'your UI', 'webhooks'],
    guide: '/blog/email-sequence-api',
  },
];

/** Where OpenSequence sits next to the tools people compare it with. Kept to what each category does by design. */
export const comparisonColumns = [
  'OpenSequence',
  'Seat-based sequencers',
  'Lifecycle email platforms',
  'Workflow automation',
  'Build it yourself',
] as const;

export const comparisonExamples = [
  '',
  'Outreach, Salesloft, Apollo, lemlist',
  'Customer.io, Braze, Iterable',
  'n8n, Zapier, Make',
  'A cron job and a queue',
] as const;

export const comparison: Array<{ label: string; cells: [string, string, string, string, string] }> =
  [
    {
      label: 'Price model',
      cells: [
        'Free, Apache-2.0',
        'Per seat, per month',
        'Per profile or volume',
        'Per run or self-hosted',
        'Engineer time',
      ],
    },
    {
      label: 'Runs on your infrastructure',
      cells: ['Yes', 'No', 'No', 'Some', 'Yes'],
    },
    {
      label: "Sends from each person's own mailbox",
      cells: ['Yes', 'Yes', 'No, a shared sending domain', 'You wire it', 'You build it'],
    },
    {
      label: 'Stops on reply, bounce and opt-out',
      cells: ['Built in', 'Built in', 'Not for 1:1 replies', 'You build it', 'You build it'],
    },
    {
      label: 'Tasks for humans: calls, LinkedIn',
      cells: ['Built in', 'Built in', 'No', 'No', 'You build it'],
    },
    {
      label: 'Lives inside your product',
      cells: ['API and webhooks, no UI', 'Its own UI', 'Its own UI', 'Its own canvas', 'Yes'],
    },
    {
      label: 'One deployment, many customers',
      cells: ['A project per tenant', 'No', 'No', 'No', 'You build it'],
    },
  ];

/** The blog guides that go deeper on each comparison, linked from the comparison section. */
export const compareGuides = [
  { label: 'Build sequences with Claude Code', href: '/blog/claude-code-outbound-sequences' },
  { label: 'Cold email MCP servers compared', href: '/blog/cold-email-mcp-server' },
  { label: 'Outreach vs Salesloft pricing', href: '/blog/outreach-vs-salesloft-cost' },
  { label: 'Apollo.io alternatives', href: '/blog/apollo-alternatives' },
  { label: 'A self-hosted lemlist alternative', href: '/blog/lemlist-alternative-self-hosted' },
  { label: 'Customer.io for 1:1 outreach', href: '/blog/customer-io-for-sales-sequences' },
  { label: 'Build a sequencer yourself', href: '/blog/build-your-own-sales-sequencer' },
  { label: 'Email sequence API, explained', href: '/blog/email-sequence-api' },
  { label: 'What is an outreach sequence?', href: '/blog/what-is-an-outreach-sequence' },
  { label: 'Sequencing for AI SDR agents', href: '/blog/ai-sdr-sequencing-backend' },
  { label: 'Recruiting outreach sequences', href: '/blog/recruiting-outreach-sequences' },
];

/** What usually happens when a team builds sequencing itself. Illustrative, not a customer story. */
export const buildTimeline = [
  {
    when: 'Day 1',
    text: 'A cron job and a loop send the first email.',
  },
  { when: 'Week 3', text: 'A worker restarts mid-send. Forty prospects get the same email twice.' },
  {
    when: 'Month 2',
    text: 'The code matches replies by subject line, so people who answered still get the follow-up.',
  },
  {
    when: 'Month 6',
    text: "Texts arrive at 11 pm in the contact's time zone, and opt-outs go up.",
  },
];

/** The hard parts, each with how the engine already handles it and the identifier it leaves behind. */
export const hardParts = [
  {
    label: 'Per-seat pricing',
    problem:
      'Sequencing tools charge per seat, every month, and the bill grows with every person who sends.',
    handled:
      'OpenSequence is free and open source. You pay for a Postgres and a container, whether 5 people send or 500.',
    evidence: 'Apache-2.0 · unlimited seats',
  },
  {
    label: 'Omnichannel complexity',
    problem:
      'Email, SMS, calls and LinkedIn each have their own APIs, limits and failure modes, and one sequence has to coordinate all of them.',
    handled:
      'One engine and one ledger run every channel. Email, SMS, AI agent calls, call tasks and LinkedIn tasks are modules, each with its own executor and queue.',
    evidence: 'channels: email · sms · call · linkedin',
  },
  {
    label: 'Scaling',
    problem:
      'Thousands of enrollments come due at 09:00. One cron job falls behind, and two workers send the same step.',
    handled:
      'A planner claims due work under a lease, executors scale out per channel, and one worker owns a step at a time.',
    evidence: 'SEQ_ROLES=worker · SEQ_QUEUE=redis',
  },
  {
    label: 'Idempotency',
    problem: 'A crash between the send and the database write must not turn into a second email.',
    handled:
      'Every step has an idempotency key and its own Message-ID. After a crash the engine checks the Sent folder before it sends again.',
    evidence: 'Message-ID <seq.enr.01J9.intro.a1…>',
  },
  {
    label: 'Analytics',
    problem:
      'A reply has to count once, for the touch that earned it. Double counting inflates the reply rate of every step.',
    handled:
      'The engine credits each reply and meeting to one touch per enrollment, as direct or assisted, and reads the counts from the ledger.',
    evidence: 'attribution: direct · touch 1',
  },
  {
    label: 'Authentication',
    problem:
      "Every sender's mailbox password and every provider key is a secret that must never leak.",
    handled:
      'A built-in auth module checks each login before saving it and stores every secret encrypted and write-only.',
    evidence: 'AES-256-GCM · key rotation',
  },
  {
    label: 'Deliverability',
    problem:
      "Mail has to leave the sender's own mailbox, in their thread, under their limits, or it lands in spam.",
    handled:
      "OpenSequence sends through the sender's own SMTP server, threads follow-ups, and enforces a daily cap and a minimum gap between sends.",
    evidence: 'daily_limit: 60 · min_gap_seconds: 90',
  },
  {
    label: 'Time zones',
    problem:
      "Send windows and quiet hours follow the contact's clock. A text or a call at 23:00 their time brings complaints and opt-outs.",
    handled:
      "The engine reads each contact's time zone from the contact record, the phone number or the country, then waits for the window.",
    evidence: 'sms · call: 08:00 to 21:00 recipient-local',
  },
  {
    label: 'Reply detection',
    problem:
      'A reply, a bounce or an opt-out has to find its enrollment and stop it within seconds.',
    handled:
      "One signal pipeline matches each signal by thread or Message-ID, then exits the enrollment by the sequence's rules.",
    evidence: 'exit_reason: replied',
  },
];

export const faq: Array<{ q: string; a: string }> = [
  {
    q: 'What is a sequence?',
    a: 'A sequence is a series of personal messages and tasks sent to one person over days or weeks, such as an email, a wait, a threaded follow-up, then a call task, that stops on its own when the person replies, books a meeting or opts out. Sales teams call it a cadence. Recruiters, customer success and founders run the same pattern.',
  },
  {
    q: 'Is OpenSequence only for sales?',
    a: 'No. The engine runs any one-to-one, multi-step outreach: sales prospecting, candidate outreach, onboarding check-ins, renewal reminders, partner and investor outreach, and event follow-up. A step can send an email or a text, place a phone call through an AI agent, or create a task for a person, such as a call or a LinkedIn connection request. Conditions branch on any attribute your product stores on the contact.',
  },
  {
    q: 'Is it a newsletter or marketing email tool?',
    a: "No. OpenSequence sends one-to-one messages from a real person's mailbox, under a daily cap, and stops when someone answers. For newsletters and product email to people who signed up, use a lifecycle email platform next to it.",
  },
  {
    q: 'Is this a free alternative to Outreach, Apollo or lemlist?',
    a: 'It is the sequencing part of those tools, as an open source engine you run. It covers multi-step email, SMS, call and LinkedIn sequences, replies and exits, webhooks and analytics. All of it sits behind an API, so your own product is the UI. There is no per-seat price: you pay for the Postgres and the container it runs on. It is not a contact database or an inbox warm-up service.',
  },
  {
    q: 'How do I add sequences to my app?',
    a: 'Run the Docker image next to a Postgres, then npm install @opensequence/sdk in your backend. Upsert contacts and senders by your own ids, publish a sequence, enroll people and handle the signed webhooks. The integration checklist in the docs lists every call in order. From Python, Go or any other language, call the REST API or generate a client from the OpenAPI file.',
  },
  {
    q: 'Can I configure everything through the API?',
    a: 'Yes. Projects, keys, senders, channels, contacts, sequences and versions, enrollments, tasks, webhooks, settings and analytics are all endpoints, 79 operations in the OpenAPI file. The TypeScript SDK and the MCP server call the same API, and the oseq CLI runs the same use cases.',
  },
  {
    q: 'How do AI agents use it?',
    a: 'Connect the MCP server with an API key. Claude Code, Cursor and any MCP client get tools to list sequences, upsert contacts, preview and enroll, read a journey and pull analytics. Give agents a key with the enroll scope, and they cannot edit sequences, senders or settings.',
  },
  {
    q: 'Does it send email itself?',
    a: "Yes, through each sender's own mailbox over SMTP, and it reads replies over IMAP. Gmail and Google Workspace work with an app password, and so does any provider that allows SMTP and IMAP with a password. Most Microsoft 365 mailboxes cannot connect yet, because Microsoft turned off password sign-in. It sets its own Message-ID, adds List-Unsubscribe, replies in thread when asked, and never exceeds the channel's daily limit. There is no shared sending pool.",
  },
  {
    q: 'Can an AI agent make the phone calls?',
    a: "Yes. A call step asks an Allo Outbound agent to phone the contact, on the same number SMS steps use, from the rep's own Allo line. The step carries an objective and a brief, templated with contact variables like any other step, and the agent can text the contact, book a meeting or transfer to a person during the call. Allo places the call between 08:00 and 21:00 in the contact's time zone and tries up to 3 times when nobody answers. The sequence waits for the result and branches on it: reached, transferred, not interested, wrong number, or not reached after voicemail, no answer or busy. A do-not-call answer suppresses the contact. The step needs the contact's outreach consent and a phone number. Call tasks for a human rep work as before.",
  },
  {
    q: 'What do I need to run it?',
    a: 'You need the Docker image (Node 22), Postgres 14 or newer, and Redis only if you want it as the queue. Migrations run at boot. One process serves the API and runs the workers, and you can split the roles when you scale.',
  },
];
