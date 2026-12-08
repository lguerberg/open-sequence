/** Every outbound link in one place. The docs are a separate deployment; paths mirror packages/docs/content. */
export const DOCS = 'https://docs.opensequence.dev';
export const GITHUB = 'https://github.com/lguerberg/open-sequence';

/**
 * Where "Book a demo" links. With JavaScript the click opens the demo form (components/site/
 * demo-dialog.tsx) instead; without it, the link lands on the closing band of the home page.
 */
export const DEMO = '/#demo';

/**
 * The address an agent is given for the hosted MCP server, and the key it sends. The cloud has no
 * public endpoint yet, so the commands on the page show placeholders; swap the real address in here.
 */
export const MCP_URL = 'YOUR-MCP-URL';
export const MCP_KEY = 'YOUR-API-KEY';

export const links = {
  docs: DOCS,
  quickstart: `${DOCS}/docs/get-started/quickstart`,
  concepts: `${DOCS}/docs/concepts/project`,
  install: `${DOCS}/docs/self-hosting/install`,
  configuration: `${DOCS}/docs/self-hosting/configuration`,
  api: `${DOCS}/api/conventions`,
  sdk: `${DOCS}/sdks/typescript`,
  webhooks: `${DOCS}/docs/webhooks/verifying`,
  definition: `${DOCS}/docs/concepts/sequence/definition`,
  extending: `${DOCS}/docs/modules`,
  email: `${DOCS}/docs/modules/email`,
  changelog: `${GITHUB}/blob/main/CHANGELOG.md`,
  security: `${DOCS}/docs/security/security`,
  architecture: `${GITHUB}/blob/main/docs/ARCHITECTURE.md`,
  demo: DEMO,
  github: GITHUB,
  issues: `${GITHUB}/issues`,
  npm: 'https://www.npmjs.com/package/@opensequence/sdk',
} as const;
