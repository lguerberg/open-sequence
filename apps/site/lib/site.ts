/** The canonical origin of the landing. Every absolute URL (canonical, sitemap, share image) uses it. */
export const SITE_URL = 'https://www.opensequence.dev';

export const SITE_NAME = 'OpenSequence';

/**
 * The home page <title>, at most 60 characters: the brand, then the positioning (outbound sequences
 * your AI agent builds and runs, on an open source engine instead of a per-seat sequencer).
 */
export const SITE_TITLE = 'OpenSequence: open source outbound sequences for AI agents';

/** Under 160 characters, so search results show it whole. */
export const SITE_DESCRIPTION =
  'An open source sequencer with an MCP server. Claude Code or Cursor writes your email, SMS and call sequences, and the engine sends them. No per-seat price.';

/** One sentence that says what the product is, reused by the footer, llms.txt and structured data. */
export const SITE_SUMMARY =
  'OpenSequence is an open source, self-hosted engine for outbound sequences (email, SMS, AI agent calls, call tasks and LinkedIn steps) that AI agents build and run through MCP, and your product through an API or a TypeScript SDK: the sequencing of Apollo, Outreach or lemlist without a per-seat price.';

/** The share text: the headline promise and who it is for. */
export const SHARE_TITLE = 'Let Claude Code run your outbound.';
export const SHARE_DESCRIPTION =
  'An open source sequencer with an MCP server. Your agent writes the sequence and enrolls the leads. The engine sends from your reps\' mailboxes. No seats to pay for.';
export const SHARE_ALT =
  'OpenSequence: let Claude Code run your outbound. An open source sequencer with an MCP server.';
