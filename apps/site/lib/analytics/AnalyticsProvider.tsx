'use client';

/**
 * Mounted once in the root layout. Renders nothing. It:
 *  1. initializes PostHog;
 *  2. registers UTM params, click ids, referrer and landing path from the entry URL as super
 *     properties, so every later event carries the attribution;
 *  3. fires "<Page> Page Displayed" on each route;
 *  4. sends the page's clicks. The landing is server-rendered HTML, so instead of handlers on each
 *     button it listens once: any element with `data-event` sends that event on click, with its
 *     `data-location` and `data-link-name`; copy buttons, the agent tabs and the FAQ send theirs.
 */

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { EVENTS, type EventName, type EventProperties } from './events';
import { initAnalytics, registerSuperProperties, track } from './track';

function pageFor(
  pathname: string
): { event: EventName; name: string; extra?: EventProperties } | null {
  if (pathname === '/') return { event: EVENTS.HOME_PAGE_DISPLAYED, name: 'Home' };
  if (pathname === '/blog') return { event: EVENTS.BLOG_PAGE_DISPLAYED, name: 'Blog' };
  if (pathname.startsWith('/blog/'))
    return {
      event: EVENTS.BLOG_POST_PAGE_DISPLAYED,
      name: 'Blog Post',
      extra: { 'Post Slug': pathname.slice('/blog/'.length) },
    };
  if (pathname === '/design') return { event: EVENTS.DESIGN_PAGE_DISPLAYED, name: 'Design' };
  return null;
}

function readAttribution(): EventProperties {
  const params = new URLSearchParams(window.location.search);
  const props: EventProperties = {
    Referrer: document.referrer || undefined,
    'Landing Path': window.location.pathname,
  };
  const map: Record<string, keyof EventProperties> = {
    utm_source: 'UTM Source',
    utm_medium: 'UTM Medium',
    utm_campaign: 'UTM Campaign',
    utm_content: 'UTM Content',
    utm_term: 'UTM Term',
    gclid: 'GCLID',
    fbclid: 'FBCLID',
  };
  for (const [param, key] of Object.entries(map)) {
    const value = params.get(param);
    if (value) props[key] = value;
  }
  return props;
}

const isEvent = (name: string | null): name is EventName =>
  !!name && (Object.values(EVENTS) as string[]).includes(name);

export function AnalyticsProvider() {
  const pathname = usePathname();
  const lastPath = useRef<string | null>(null);

  useEffect(() => {
    initAnalytics();
    registerSuperProperties({ ...readAttribution(), Site: 'opensequence.dev' });

    const onClick = (e: MouseEvent) => {
      const el = e.target instanceof Element ? e.target : null;
      if (!el) return;
      const tagged = el.closest<HTMLElement>('[data-event]');
      const name = tagged?.getAttribute('data-event') ?? null;
      if (tagged && isEvent(name)) {
        const isLink = tagged instanceof HTMLAnchorElement;
        track(
          name,
          {
            Location: tagged.dataset.location,
            'Link Name': tagged.dataset.linkName,
          },
          // A link that leaves the page: send by beacon so the event survives the navigation.
          { beacon: isLink }
        );
      }
      const copy = el.closest<HTMLElement>('[data-copy]');
      if (copy) {
        track(EVENTS.COMMAND_COPIED, {
          'Command Kind': copy.dataset.copyKind,
          Agent: copy.dataset.agent,
          Location: copy.dataset.location,
        });
      }
    };
    const onChange = (e: Event) => {
      const input = e.target instanceof HTMLInputElement ? e.target : null;
      if (input?.name === 'client' && input.checked) {
        track(EVENTS.AGENT_TAB_SELECTED, { Agent: input.id.replace(/^client-/, '') });
      }
    };
    // <details> toggle events do not bubble; listen in the capture phase.
    const onToggle = (e: Event) => {
      const d = e.target instanceof HTMLDetailsElement ? e.target : null;
      if (d?.open && d.closest('.faq')) {
        track(EVENTS.FAQ_ITEM_TOGGLED, { Question: d.querySelector('summary')?.textContent ?? '' });
      }
    };
    document.addEventListener('click', onClick);
    document.addEventListener('change', onChange);
    document.addEventListener('toggle', onToggle, true);
    return () => {
      document.removeEventListener('click', onClick);
      document.removeEventListener('change', onChange);
      document.removeEventListener('toggle', onToggle, true);
    };
  }, []);

  useEffect(() => {
    if (!pathname || lastPath.current === pathname) return;
    lastPath.current = pathname;
    const page = pageFor(pathname);
    if (page) track(page.event, { 'Page Name': page.name, 'Page Path': pathname, ...page.extra });
  }, [pathname]);

  return null;
}
