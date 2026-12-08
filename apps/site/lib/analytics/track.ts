/**
 * Central tracking surface, ported from the mystoried.com landing (minus its ad pixels). ONE place
 * owns analytics: `track(event, props)` sends to PostHog.
 *
 * Everything no-ops when `NEXT_PUBLIC_POSTHOG_KEY` is set empty, so dev and build work with nothing
 * configured (one dev-only warning, never a throw).
 *
 * posthog-js is not in the first-load JavaScript: it is imported after mount as its own chunk.
 * Until it lands every call is queued with its original timestamp and replayed in order, so
 * nothing is dropped and nothing is re-dated.
 */

import type { PostHog } from 'posthog-js';
import type { EventName, EventProperties } from './events';

/**
 * The opensequence.dev project (PostHog US, project 799521). A project key is public by design: it
 * can only send events, and it ships in every page's JavaScript anyway. It is written here so the
 * static build sends events with no environment set up; `NEXT_PUBLIC_POSTHOG_KEY` overrides it, and
 * an empty value turns PostHog off (useful in local development).
 */
const DEFAULT_KEY = 'phc_qCcWFmR4DAtfL4KYfzgo22yAKjPJVPqFqt3oXSgoukZN';
const POSTHOG_KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY ?? DEFAULT_KEY;
const POSTHOG_HOST = process.env.NEXT_PUBLIC_POSTHOG_HOST || 'https://us.i.posthog.com';

let posthog: PostHog | null = null;
let posthogReady = false;
let posthogLoading = false;
let warnedNoKey = false;

type Pending =
  | { kind: 'capture'; event: EventName; props?: EventProperties; beacon?: boolean; at: Date }
  | { kind: 'register'; props: EventProperties }
  | { kind: 'identify'; email: string; personProps?: Record<string, unknown> };
const pending: Pending[] = [];

function replay(ph: PostHog, item: Pending): void {
  switch (item.kind) {
    case 'capture':
      ph.capture(item.event, item.props as Record<string, unknown> | undefined, {
        timestamp: item.at,
        ...(item.beacon ? { transport: 'sendBeacon' as const } : {}),
      });
      return;
    case 'register':
      ph.register(item.props as Record<string, unknown>);
      return;
    case 'identify':
      ph.identify(item.email, { email: item.email, ...item.personProps });
      ph.setPersonProperties({ email: item.email, ...item.personProps });
      return;
  }
}

const isBrowser = () => typeof window !== 'undefined';
const isDev = () => process.env.NODE_ENV !== 'production';

/** Initialize PostHog once. Called by AnalyticsProvider on mount. */
export function initAnalytics(): void {
  if (!isBrowser() || posthogReady || posthogLoading) return;
  if (!POSTHOG_KEY) {
    if (isDev() && !warnedNoKey) {
      warnedNoKey = true;
      console.warn(
        '[analytics] NEXT_PUBLIC_POSTHOG_KEY is empty — PostHog disabled (events no-op).'
      );
    }
    return;
  }
  posthogLoading = true;
  import('posthog-js')
    .then(({ default: ph }) => {
      ph.init(POSTHOG_KEY, {
        api_host: POSTHOG_HOST,
        // We fire named "<Page> Page Displayed" events ourselves.
        capture_pageview: false,
        capture_pageleave: true,
        persistence: 'localStorage+cookie',
        disable_surveys: true,
      });
      posthog = ph;
      posthogReady = true;
      for (const item of pending.splice(0)) replay(ph, item);
    })
    .catch(() => {
      // Blocked or failed download (ad blockers): stay a no-op. Allow one retry later.
      posthogLoading = false;
    });
}

/** The one function every call site uses. Names and keys are checked by the types in events.ts. */
export function track(
  event: EventName,
  properties?: EventProperties,
  options?: { beacon?: boolean }
): void {
  if (!isBrowser()) return;
  if (posthogReady && posthog) {
    posthog.capture(
      event,
      properties as Record<string, unknown> | undefined,
      options?.beacon ? { transport: 'sendBeacon' } : undefined
    );
  } else if (POSTHOG_KEY) {
    pending.push({
      kind: 'capture',
      event,
      props: properties,
      beacon: options?.beacon,
      at: new Date(),
    });
  } else if (isDev()) {
    console.debug('[analytics:noop]', event, properties ?? {});
  }
}

/** Register persisted super properties (UTM, click ids, referrer). */
export function registerSuperProperties(properties: EventProperties): void {
  if (!isBrowser() || !POSTHOG_KEY) return;
  if (posthogReady && posthog) posthog.register(properties as Record<string, unknown>);
  else pending.push({ kind: 'register', props: properties });
}

/**
 * Identify a person by email. PII stays on the PostHog person only, never in event properties.
 */
export function identifyByEmail(email: string, personProps?: Record<string, unknown>): void {
  if (!isBrowser() || !POSTHOG_KEY || !email) return;
  if (!posthogReady || !posthog) {
    pending.push({ kind: 'identify', email, personProps });
    return;
  }
  posthog.identify(email, { email, ...personProps });
  posthog.setPersonProperties({ email, ...personProps });
}
