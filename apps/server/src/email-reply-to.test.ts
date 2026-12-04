/**
 * Reply-To on a sender's email channel, end to end through the real HTTP app with mock providers
 * and the real workers: PATCH sets and clears it, every email the channel sends carries it,
 * reconnecting the mailbox keeps it, and it is refused on the SMS channel.
 * Needs the throwaway Postgres from scripts/test-db.sh (or SEQ_TEST_DB_DSN).
 */
import pino from 'pino';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { bootstrap, type Runtime } from './bootstrap.js';
import { loadEnv } from './config/env.js';
import { buildApp } from './http/app.js';
import { consumerSpecs, startConsumer, type ConsumerHandle } from './workers/consumers.js';
import { startScheduler, type SchedulerHandle } from './workers/scheduler.js';

const TEST_DSN = process.env['SEQ_TEST_DB_DSN'] ?? 'postgres://oseq@127.0.0.1:54329/opensequence_test';
const ADMIN = 'test-admin-token';

const definition = {
  schema_version: 1,
  entry: 'start',
  settings: { reenroll: 'never' },
  exit_on: ['reply'],
  nodes: {
    start: { type: 'start', next: { then: 'email' } },
    email: { type: 'outreach', channel: 'email', action: 'send', params: { subject: 'Hello', body: 'Hi {{ contact.first_name | "there" }}', format: 'text' }, next: { sent: 'end', skipped: 'end', failed: 'end' } },
    end: { type: 'end' },
  },
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- response bodies are asserted field by field below
type Json = Record<string, any>;

describe('reply_to on the email channel', () => {
  let rt: Runtime;
  let app: Awaited<ReturnType<typeof buildApp>>;
  let scheduler: SchedulerHandle;
  const consumers: ConsumerHandle[] = [];

  beforeAll(async () => {
    const env = loadEnv({
      SEQ_DB_DSN: TEST_DSN,
      SEQ_ENCRYPTION_KEYS: `kb:${Buffer.alloc(32, 3).toString('base64')}`,
      SEQ_ADMIN_TOKEN: ADMIN,
      SEQ_PUBLIC_URL: 'http://127.0.0.1:8099',
      SEQ_DEV_MOCK_PROVIDERS: '1',
      SEQ_RUN_MIGRATIONS: '1',
      SEQ_ROLES: 'all',
      SEQ_LOG_LEVEL: 'fatal',
    });
    const log = pino({ level: 'silent' });
    rt = await bootstrap(env, log);
    app = await buildApp(rt, log);
    await app.ready();
    scheduler = startScheduler(rt.deps);
    for (const spec of consumerSpecs()) consumers.push(startConsumer(rt.deps, spec, 2));
  });

  afterAll(async () => {
    await scheduler?.stop();
    await Promise.all(consumers.map((c) => c.stop()));
    await app?.close();
    await rt?.close();
  });

  const call = async (method: 'GET' | 'POST' | 'PUT' | 'PATCH', url: string, opts: { key?: string; body?: unknown; json?: boolean } = {}) => {
    const headers: Record<string, string> = {};
    if (opts.key) headers['authorization'] = `Bearer ${opts.key}`;
    if (opts.body !== undefined || opts.json) headers['content-type'] = 'application/json';
    const res = await app.inject({ method, url, headers, payload: opts.body === undefined ? undefined : JSON.stringify(opts.body) });
    return { status: res.statusCode, json: res.json() as Json };
  };

  const until = async (check: () => Promise<boolean>, what: string, ms = 40_000) => {
    const deadline = Date.now() + ms;
    while (Date.now() < deadline) {
      if (await check()) return;
      await new Promise((r) => setTimeout(r, 300));
    }
    throw new Error(`timed out waiting for ${what}`);
  };

  const mailbox = (host: string, port: number) => ({ host, port, secure: true, user: 'max@outbound.test', password: 'app-password' });
  const connect = (key: string) =>
    call('PUT', '/v1/senders/u_1/channels/email', { key, body: { provider: 'smtp', smtp: mailbox('smtp.example.com', 465), imap: mailbox('imap.example.com', 993) } });

  const setup = async () => {
    const slug = `rt${Date.now()}${Math.random().toString(36).slice(2, 6)}`;
    const created = await call('POST', '/v1/admin/projects', { key: ADMIN, body: { slug, name: 'Outbound' } });
    const key = created.json.data.api_key as string;
    expect((await call('PUT', '/v1/senders/u_1', { key, body: { name: 'Max', email: 'max@main.test' } })).status).toBe(200);
    expect((await connect(key)).status).toBe(200);
    const seq = await call('POST', '/v1/sequences', { key, body: { name: 'Cold' } });
    const seqId = seq.json.data.sequence.id as string;
    const verId = seq.json.data.version.id as string;
    expect((await call('PUT', `/v1/sequences/${seqId}/versions/${verId}/draft`, { key, body: { definition, lock_version: 0 } })).status).toBe(200);
    expect((await call('POST', `/v1/sequences/${seqId}/versions/${verId}/publish`, { key, json: true })).status).toBe(200);
    return { key, seqId };
  };

  const sendTo = async (key: string, seqId: string, contactId: string, email: string) => {
    expect((await call('PUT', `/v1/contacts/${contactId}`, { key, body: { first_name: 'Erin', email } })).status).toBe(200);
    const enrolled = await call('POST', `/v1/sequences/${seqId}/enrollments`, { key, body: { contacts: [contactId], sender: 'u_1' } });
    expect(enrolled.status, JSON.stringify(enrolled.json)).toBe(201);
    const enrId = enrolled.json.data.enrollments[0].id as string;
    await until(async () => ((await call('GET', `/v1/enrollments/${enrId}`, { key })).json.data as Json).runs.some((r: Json) => r.nodeId === 'email' && ['done', 'failed', 'skipped'].includes(r.status)), 'the email step');
    const sent = rt.mock!.outbox.filter((m) => m.kind === 'email' && m.to === email);
    expect(sent).toHaveLength(1);
    return sent[0]!;
  };

  it('puts the channel reply_to in the Reply-To header, and drops it once cleared', async () => {
    const { key, seqId } = await setup();
    const patched = await call('PATCH', '/v1/senders/u_1/channels/email', { key, body: { reply_to: ['max@outbound.test', 'Max@Main.test', 'max@main.test'], min_gap_seconds: 0 } });
    expect(patched.status, JSON.stringify(patched.json)).toBe(200);
    expect(patched.json.data.config.reply_to).toEqual(['max@outbound.test', 'max@main.test']);
    expect(patched.json.data.config.provider).toBe('smtp');

    const first = await sendTo(key, seqId, 'p_1', 'erin1@example.com');
    expect(first.headers!['Reply-To']).toBe('max@outbound.test, max@main.test');
    expect(first.headers!['List-Unsubscribe']).toBeDefined();

    const cleared = await call('PATCH', '/v1/senders/u_1/channels/email', { key, body: { reply_to: null } });
    expect(cleared.status).toBe(200);
    expect(cleared.json.data.config).not.toHaveProperty('reply_to');
    const second = await sendTo(key, seqId, 'p_2', 'erin2@example.com');
    expect(second.headers).not.toHaveProperty('Reply-To');
  });

  it('keeps reply_to when the mailbox is connected again', async () => {
    const { key } = await setup();
    expect((await call('PATCH', '/v1/senders/u_1/channels/email', { key, body: { reply_to: ['max@main.test'] } })).status).toBe(200);
    const again = await connect(key);
    expect(again.status).toBe(200);
    expect(again.json.data.config.reply_to).toEqual(['max@main.test']);
    expect(again.json.data.config.imap_cursor).toBeNull();
  });

  it('refuses a bad address, and reply_to on the SMS channel', async () => {
    const { key } = await setup();
    const bad = await call('PATCH', '/v1/senders/u_1/channels/email', { key, body: { reply_to: ['not-an-address'] } });
    expect(bad.status).toBe(400);
    expect((await call('PATCH', '/v1/senders/u_1/channels/email', { key, body: { reply_to: [] } })).status).toBe(400);
    expect((await call('PUT', '/v1/senders/u_1/channels/sms', { key, body: { allo_user_id: 'usr-1', number: '+15550000001' } })).status).toBe(200);
    const sms = await call('PATCH', '/v1/senders/u_1/channels/sms', { key, body: { reply_to: ['max@main.test'] } });
    expect(sms.status).toBe(422);
    expect(sms.json.error.code).toBe('INVALID_CHANNEL');
  });
});
