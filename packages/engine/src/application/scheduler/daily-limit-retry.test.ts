import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Clock } from '../../domain/shared/clock.js';
import { closeTestDb, migrateTestDb } from '../../test/db.js';
import { makeTestDeps } from '../../test/engine-stubs.js';
import { enrollmentRow, seedSequence } from '../../test/seed.js';
import { pauseEnrollment } from '../enrollments/pause-enrollment.js';
import { consumeStepMessage } from '../execution/consume-step-message.js';
import { planTick } from './plan-tick.js';

/** start -> one email -> end, at any hour and without jitter: only the daily limit can hold it. */
const definition = {
  schema_version: 1,
  entry: 'start',
  settings: { reenroll: 'never' },
  exit_on: ['reply'],
  nodes: {
    start: { type: 'start', next: { then: 'email_1' } },
    email_1: { type: 'outreach', channel: 'email', action: 'send', params: { subject: 'Hi', body: 'Hello {{ unsubscribe_url }}' }, next: { sent: 'end' } },
    end: { type: 'end' },
  },
};

describe('an enrollment held by the daily limit', () => {
  beforeAll(migrateTestDb);
  afterAll(closeTestDb);

  /** One sender capped at one email a day, `contacts` people due at 10:00, and a tick that also runs the queue. */
  async function world(contacts: number) {
    // Earlier than any other test's rows: a tick here claims every due enrollment in the shared database.
    let now = new Date('2026-02-04T10:00:00Z');
    const clock: Clock = { now: () => now };
    const sentTo: string[] = [];
    const deps = {
      ...makeTestDeps({
        clock,
        providers: {
          email: {
            send: async ({ to }) => {
              sentTo.push(to);
              return { providerId: `m${sentTo.length}`, threadRef: `t${sentTo.length}` };
            },
            findSent: async () => null,
            health: async () => 'active',
          },
        },
      }),
      optOutToken: () => 'token',
    };
    const repos = deps.uow.repos;
    const seed = await seedSequence(repos, { contacts, definition });
    await repos.senders.upsertChannel({ id: deps.ids.next('channel'), senderId: seed.senderId, projectId: seed.projectId, connectionId: null, channel: 'email', address: 'ann@example.com', status: 'active', dailyLimit: 1, weeklyLimit: null, minGapSeconds: 0, optedInAt: null, config: {} });
    const rows = await repos.enrollments.insertMany(seed.contactIds.map((id, i) => enrollmentRow(seed, id, { nextRunAt: new Date(now.getTime() - (contacts - i) * 1000) })));
    const tickAt = async (iso: string) => {
      now = new Date(iso);
      await planTick(deps);
      // One at a time, in the order the enrollments came due, so the first one takes the day's only send.
      const messages = await deps.queue.read('seq_email', { visibilityTimeoutMs: 60_000, count: 10 });
      const dueOrder = (runId: string) => repos.runs.byId(runId).then((r) => rows.findIndex((e) => e.id === r!.enrollmentId));
      const ordered = await Promise.all(messages.map(async (m) => ({ m, at: await dueOrder((m.payload as { run_id: string }).run_id) })));
      for (const { m } of ordered.sort((a, b) => a.at - b.at)) await consumeStepMessage(deps, m);
    };
    const enrollment = async (i: number) => (await repos.enrollments.byId(rows[i]!.id))!;
    return { deps, repos, seed, sentTo, tickAt, enrollment };
  }

  it('is retried after an hour, held again while the cap is full, and sent once there is room', async () => {
    const { repos, sentTo, tickAt, enrollment } = await world(2);

    await tickAt('2026-02-04T10:00:00Z');
    expect((await enrollment(0)).status).toBe('completed');
    expect(await enrollment(1)).toMatchObject({ status: 'waiting_limit', ownerRunId: null, nextRunAt: new Date('2026-02-04T11:00:00Z') });
    expect(sentTo).toEqual(['bo0@example.com']);

    // Before the hour is up nothing moves.
    await tickAt('2026-02-04T10:59:00Z');
    expect(await enrollment(1)).toMatchObject({ status: 'waiting_limit', nextRunAt: new Date('2026-02-04T11:00:00Z') });

    // The retry runs, finds the cap still full, and waits one more hour.
    await tickAt('2026-02-04T11:00:00Z');
    expect(await enrollment(1)).toMatchObject({ status: 'waiting_limit', ownerRunId: null, nextRunAt: new Date('2026-02-04T12:00:00Z') });
    expect(sentTo).toEqual(['bo0@example.com']);

    // The first send has left the rolling 24 hours: the held email goes out, once, on the same run.
    await tickAt('2026-02-05T10:00:01Z');
    expect(await enrollment(1)).toMatchObject({ status: 'completed', touchCount: 1 });
    expect(sentTo).toEqual(['bo0@example.com', 'bo1@example.com']);
    const emailRuns = (await repos.runs.byEnrollment((await enrollment(1)).id)).filter((r) => r.nodeId === 'email_1');
    expect(emailRuns.map((r) => r.status)).toEqual(['done']);
  });

  it('is never claimed once it is paused, even when its retry is due and the cap has room', async () => {
    const { deps, seed, sentTo, tickAt, enrollment } = await world(2);
    await tickAt('2026-02-04T10:00:00Z');
    const held = await enrollment(1);
    expect(held.status).toBe('waiting_limit');
    await pauseEnrollment(deps, seed.projectId, held.id);

    await tickAt('2026-02-06T10:00:00Z');
    expect(await enrollment(1)).toMatchObject({ status: 'paused', pausedUntil: null, ownerRunId: null, touchCount: 0 });
    expect(sentTo).toEqual(['bo0@example.com']);
  });
});
