/** The poll job reads each mailbox from its IMAP cursor, records the events as smtp and checks health. */
import { ensureBuiltins, type ChannelRef } from '@opensequence/core';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { closeTestDb, migrateTestDb } from '../../test/db.js';
import { makeTestDeps } from '../../test/engine-stubs.js';
import { enrollmentRow, seedSequence } from '../../test/seed.js';
import { setChannel } from '../senders/set-channel.js';
import { pollChannel } from './poll-tick.js';

describe('pollChannel', () => {
  beforeAll(async () => {
    ensureBuiltins();
    await migrateTestDb();
  });
  afterAll(closeTestDb);

  it('reads from imap_cursor, records events as smtp, checks health', async () => {
    const polled: Array<{ cursor: string | null; config: Record<string, unknown>; outsideThread: boolean | undefined }> = [];
    const health: ChannelRef[] = [];
    const deps = makeTestDeps({
      providers: {
        email: {
          send: async () => ({ providerId: 'x', threadRef: 'x' }),
          findSent: async () => null,
          poll: async (req) => {
            polled.push({ cursor: req.cursor, config: req.channel.config, outsideThread: req.outsideThread });
            return {
              events: [
                {
                  kind: 'bounce',
                  channel: 'email',
                  externalId: `dsn-${req.channel.channelId}@mx.example`,
                  occurredAt: new Date(),
                  address: 'bo0@example.com',
                  hard: true,
                },
              ],
              cursor: '7:42',
            };
          },
          health: async (channel) => {
            health.push(channel);
            return 'active';
          },
        },
      },
    });
    const seed = await seedSequence(deps.uow.repos);
    const channel = await setChannel(deps, seed.projectId, seed.senderId, {
      channel: 'email',
      address: 'ann@example.com',
      connectionId: 'con_smtp',
      config: { provider: 'smtp', imap_cursor: '7:40' },
    });

    expect(await pollChannel(deps, channel, new Date())).toBe(1);
    expect(polled).toEqual([
      { cursor: '7:40', config: expect.objectContaining({ provider: 'smtp' }), outsideThread: false },
    ]);
    expect(health).toHaveLength(1);

    const after = (await deps.uow.repos.senders.channel(seed.senderId, 'email'))!;
    expect(after.config).toMatchObject({
      provider: 'smtp',
      imap_cursor: '7:42',
    });
    const signals = await deps.uow.repos.signals.byContact(seed.contactIds[0]!, 10);
    expect(signals.map((s) => [s.kind, s.source])).toEqual([['bounce', 'smtp']]);
  });

  it('asks for reply bodies and stores them only when the project keeps them', async () => {
    const asked: Array<boolean | undefined> = [];
    const outside: Array<boolean | undefined> = [];
    let n = 0;
    const deps = makeTestDeps({
      providers: {
        email: {
          send: async () => ({ providerId: 'x', threadRef: 'x' }),
          findSent: async () => null,
          poll: async (req) => {
            asked.push(req.includeBodies);
            outside.push(req.outsideThread);
            n++;
            return {
              events: [
                {
                  kind: 'reply',
                  channel: 'email',
                  externalId: `reply-${n}-${req.channel.channelId}@acme.com`,
                  occurredAt: new Date(),
                  from: 'bo0@example.com',
                  to: 'ann@example.com',
                  subject: 'Re: Hello',
                  body: 'Thursday works.',
                },
              ],
              cursor: `7:${40 + n}`,
            };
          },
          health: async () => 'active',
        },
      },
    });
    const seed = await seedSequence(deps.uow.repos);
    await deps.uow.repos.projects.updateSettings(seed.projectId, { match_replies_outside_thread: true });
    const channel = await setChannel(deps, seed.projectId, seed.senderId, {
      channel: 'email',
      address: 'ann@example.com',
      connectionId: 'con_smtp',
      config: { provider: 'smtp', imap_cursor: '7:40' },
    });

    await pollChannel(deps, channel, new Date());
    await deps.uow.repos.projects.updateSettings(seed.projectId, { match_replies_outside_thread: true, store_inbound_bodies: true });
    await pollChannel(deps, channel, new Date());

    expect(asked).toEqual([false, true]);
    expect(outside).toEqual([true, true]);
    const inbound = (await deps.uow.repos.messages.byContact(seed.contactIds[0]!, 10)).filter((m) => m.direction === 'in');
    expect(inbound.map((m) => [m.providerId, m.body]).sort()).toEqual([
      [`reply-1-${channel.id}@acme.com`, null],
      [`reply-2-${channel.id}@acme.com`, 'Thursday works.'],
    ]);
  });
  it('outside a thread, credits the contact this sender is running a sequence for when two share the address', async () => {
    const deps = makeTestDeps({
      providers: {
        email: {
          send: async () => ({ providerId: 'x', threadRef: 'x' }),
          findSent: async () => null,
          poll: async (req) => ({
            events: [
              {
                kind: 'reply',
                channel: 'email',
                externalId: `rewritten-${req.channel.channelId}@ses.example`,
                occurredAt: new Date(),
                from: 'BO0@example.com',
                to: 'ann@example.com',
                subject: 'Re: Hello',
                inReplyTo: 'some-id-we-never-stored@ses.example',
              },
            ],
            cursor: '7:41',
          }),
          health: async () => 'active',
        },
      },
    });
    const seed = await seedSequence(deps.uow.repos);
    await deps.uow.repos.projects.updateSettings(seed.projectId, { match_replies_outside_thread: true });
    // A CRM sync made a second contact with the same address after the enrollment.
    const twin = await deps.uow.repos.contacts.upsertByExternalId(
      { id: `ctc_twin${Date.now()}`, projectId: seed.projectId, externalId: 'crm-bo0', firstName: 'Bo', lastName: null, email: 'bo0@example.com', phone: null, linkedinUrl: null, country: null, timezone: null, outreachConsent: false, outreachConsentAt: null, outreachConsentSource: null, attrs: {} },
      false
    );
    // Updating the enrolled contact moves its row behind the twin's, so an unordered lookup by address finds the twin first.
    await deps.uow.repos.contacts.patch(seed.projectId, seed.contactIds[0]!, { firstName: 'Bo-updated' }, false);
    const [enrolled] = await deps.uow.repos.enrollments.insertMany([enrollmentRow(seed, seed.contactIds[0]!)]);
    const channel = await setChannel(deps, seed.projectId, seed.senderId, { channel: 'email', address: 'ann@example.com', connectionId: 'con_smtp', config: { provider: 'smtp', imap_cursor: '7:40' } });

    await pollChannel(deps, channel, new Date());

    const onEnrolled = await deps.uow.repos.signals.byContact(seed.contactIds[0]!, 10);
    expect(onEnrolled.map((x) => x.kind)).toEqual(['reply']);
    expect(await deps.uow.repos.signals.byContact(twin.id, 10)).toEqual([]);
    expect(enrolled).toBeDefined();
  });
});
