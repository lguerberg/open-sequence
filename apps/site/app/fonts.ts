import { IBM_Plex_Mono, Schibsted_Grotesk } from 'next/font/google';

/** Self-hosted at build time by next/font: no request to Google at runtime. */
export const sans = Schibsted_Grotesk({
  subsets: ['latin'],
  variable: '--font-sans-face',
  display: 'swap',
});
export const mono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono-face',
  display: 'swap',
});
