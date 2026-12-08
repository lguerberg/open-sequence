import { PlusGlyph } from './glyphs';
import { cn } from '@/lib/utils';

/** An accordion on native <details>: one open at a time through the shared `name`. */
export function Accordion({
  name,
  items,
  className,
}: {
  name: string;
  items: Array<{ q: string; a: React.ReactNode }>;
  className?: string;
}) {
  return (
    <div className={cn('faq', className)}>
      {items.map((it) => (
        <details key={it.q} name={name} className="group border-b border-border last:border-b-0">
          <summary className="flex items-center gap-4 py-5 text-[19px] leading-[1.2] tracking-[-0.02em] text-foreground transition-colors hover:text-brand">
            <span className="flex-1">{it.q}</span>
            <PlusGlyph className="faq-caret size-5 shrink-0 text-muted-foreground transition-transform" />
          </summary>
          <div className="t-body max-w-[42rem] pb-6 text-ink-2">{it.a}</div>
        </details>
      ))}
    </div>
  );
}
