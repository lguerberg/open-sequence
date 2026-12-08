import { Button } from '@/components/ui/button';
import { GithubIcon, Logo } from '@/components/ds/brand';
import { links } from '@/lib/links';

const nav = [
  { href: '/#open-source', label: 'Open source' },
  { href: '/#connect', label: 'Connect' },
  { href: '/#compare', label: 'Compare' },
  { href: links.docs, label: 'Docs' },
  { href: '/blog', label: 'Blog' },
];

/** Logo, the links, then GitHub and the blue call to action. */
export function SiteHeader() {
  return (
    <header id="top" className="wrap flex h-24 items-center justify-between gap-3 sm:h-28 sm:gap-6">
      <a href="/" aria-label="OpenSequence, home" className="shrink-0">
        <Logo />
      </a>
      <nav aria-label="Primary" className="hidden h-12 items-center gap-1 lg:flex">
        {nav.map((n) => (
          <a
            key={n.label}
            href={n.href}
            data-event="Nav Link Pressed"
            data-link-name={n.label}
            data-location="Header"
            className="rounded-control px-3 py-2 text-[15px] font-medium tracking-[-0.01em] whitespace-nowrap transition-colors hover:bg-surface-2"
          >
            {n.label}
          </a>
        ))}
      </nav>
      <div className="flex items-center gap-2 sm:gap-3">
        <Button
          asChild
          variant="light"
          size="sm"
          className="hidden h-12 bg-surface hover:bg-surface-2 sm:inline-flex"
        >
          <a href={links.github} data-event="GitHub Button Pressed" data-location="Header">
            <GithubIcon className="size-4" /> GitHub
          </a>
        </Button>
        <Button asChild size="sm" className="h-11 sm:h-12">
          <a
            href={links.demo}
            data-demo
            data-event="Book Demo Button Pressed"
            data-location="Header"
          >
            Book a demo
          </a>
        </Button>
      </div>
    </header>
  );
}
