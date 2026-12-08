/**
 * Event taxonomy, the single source of truth for analytics naming. Same conventions as the
 * mystoried.com landing, so the two PostHog projects read alike:
 *
 *  - Event names are Title Case with spaces:
 *      • Page views:  "<Page> Page Displayed"   (e.g. "Home Page Displayed")
 *      • Clicks:      "<Thing> Button Pressed"  (e.g. "Book Demo Button Pressed")
 *      • Milestones:  natural Title Case        (e.g. "Demo Requested")
 *  - Property keys are Title Case With Spaces ("Page Path", "Use Case").
 *  - Property values stay as natural data (slugs, ids, short labels).
 *  - Personal data (the email) goes on the PostHog person through `identifyByEmail`, never in
 *    event properties.
 *
 * To add an event: add it here, then fire it with `track(...)`, or put its name in a
 * `data-event` attribute on a link or button (AnalyticsProvider sends those on click).
 */

export const EVENTS = {
  // Page views — "<Page> Page Displayed"
  HOME_PAGE_DISPLAYED: 'Home Page Displayed',
  /** /blog, the index of guides. */
  BLOG_PAGE_DISPLAYED: 'Blog Page Displayed',
  /** /blog/<slug>, one guide. Carries "Page Path" and "Post Slug". */
  BLOG_POST_PAGE_DISPLAYED: 'Blog Post Page Displayed',
  DESIGN_PAGE_DISPLAYED: 'Design Page Displayed',

  // Buttons / clicks — "<Thing> Button Pressed". Each carries "Location" (Header, Hero, CTA…).
  BOOK_DEMO_BUTTON_PRESSED: 'Book Demo Button Pressed',
  RUN_IT_YOURSELF_BUTTON_PRESSED: 'Run It Yourself Button Pressed',
  GITHUB_BUTTON_PRESSED: 'GitHub Button Pressed',
  QUICKSTART_BUTTON_PRESSED: 'Quickstart Button Pressed',
  NAV_LINK_PRESSED: 'Nav Link Pressed',

  // Engagement
  /** A copy button. Carries "Command Kind" (shell | prompt | config) and, in the tabs, "Agent". */
  COMMAND_COPIED: 'Command Copied',
  /** A tab in the connect box. Carries "Agent". Which agent people pick is the question it answers. */
  AGENT_TAB_SELECTED: 'Agent Tab Selected',
  /** A question opened in the FAQ. Carries "Question". */
  FAQ_ITEM_TOGGLED: 'FAQ Item Toggled',

  // The demo form — the funnel is Opened → Requested, with Closed for the ones who leave.
  DEMO_FORM_OPENED: 'Demo Form Opened',
  /** Closed without sending. Carries "Use Case" if one was picked: where people stop. */
  DEMO_FORM_CLOSED: 'Demo Form Closed',
  /**
   * The lead. Carries "Use Case", "Has Message" and "Message". The email is not a property: it is
   * the person's distinct id and a person property, set by `identifyByEmail` just before.
   */
  DEMO_REQUESTED: 'Demo Requested',
} as const;

export type EventName = (typeof EVENTS)[keyof typeof EVENTS];

export type PropertyKey =
  | 'Page Name'
  | 'Page Path'
  | 'Post Slug'
  | 'Location'
  | 'Link Name'
  | 'Command Kind'
  | 'Agent'
  | 'Question'
  | 'Use Case'
  | 'Has Message'
  | 'Message'
  // Attribution super properties, registered once from the landing URL.
  | 'UTM Source'
  | 'UTM Medium'
  | 'UTM Campaign'
  | 'UTM Content'
  | 'UTM Term'
  | 'GCLID'
  | 'FBCLID'
  | 'Referrer'
  | 'Landing Path'
  | 'Site';

export type EventProperties = Partial<Record<PropertyKey, string | number | boolean | undefined>>;
