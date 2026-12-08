/**
 * Analytics, the single source of truth for event tracking.
 *
 *   import { track, EVENTS } from '@/lib/analytics';
 *   track(EVENTS.DEMO_REQUESTED, { 'Use Case': 'sales' });
 *
 * See events.ts for the naming conventions and the full taxonomy.
 */
export { track, identifyByEmail } from './track';
export { EVENTS } from './events';
export type { EventName, EventProperties, PropertyKey } from './events';
export { AnalyticsProvider } from './AnalyticsProvider';
