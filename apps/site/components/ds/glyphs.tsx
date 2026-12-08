import { cn } from '@/lib/utils';

/**
 * The OpenSequence glyphs, drawn for this site on a 16 by 16 grid in the logo's hand: round 1.5px
 * strokes, and a filled node where a line starts or ends, like the steps in the mark. They take
 * `currentColor`, so text colour styles them. Size them with a `size-*` class.
 */
type GlyphProps = { className?: string; strokeWidth?: number };

function Glyph({
  className,
  strokeWidth = 1.5,
  children,
}: GlyphProps & { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn('size-4', className)}
    >
      {children}
    </svg>
  );
}

/** A step leaving its node: the arrow on every "go" link. */
export const ArrowGlyph = (p: GlyphProps) => (
  <Glyph {...p}>
    <circle cx="2.75" cy="8" r="1.6" fill="currentColor" stroke="none" />
    <path d="M5.5 8h8M10 4.5 13.5 8 10 11.5" />
  </Glyph>
);

/** The shell prompt before a copyable command. */
export const PromptGlyph = (p: GlyphProps) => (
  <Glyph {...p}>
    <path d="m3.5 4 4 4-4 4M9.5 12.5h3.5" />
  </Glyph>
);

/** Two stacked sheets, the back one open at the corner. */
export const CopyGlyph = (p: GlyphProps) => (
  <Glyph {...p}>
    <rect x="5.5" y="5.5" width="8" height="8" rx="1.5" />
    <path d="M10.5 2.5h-6a2 2 0 0 0-2 2v6" />
  </Glyph>
);

export const CheckGlyph = (p: GlyphProps) => (
  <Glyph {...p}>
    <path d="m3 8.5 3.25 3.25L13 5" />
  </Glyph>
);

export const PlusGlyph = (p: GlyphProps) => (
  <Glyph {...p}>
    <path d="M8 3v10M3 8h10" />
  </Glyph>
);

export const MinusGlyph = (p: GlyphProps) => (
  <Glyph {...p}>
    <path d="M3 8h10" />
  </Glyph>
);

export const ChevronDownGlyph = (p: GlyphProps) => (
  <Glyph {...p}>
    <path d="m4 6.25 4 4 4-4" />
  </Glyph>
);

/** An envelope whose flap is a sequence: two nodes and the line between them. */
export const MailGlyph = (p: GlyphProps) => (
  <Glyph {...p}>
    <rect x="1.75" y="3.5" width="12.5" height="9" rx="1.5" />
    <path d="m2.5 4.5 5.5 4 5.5-4" />
  </Glyph>
);

/** A wait: a clock face with one hand at nine o'clock, the send window. */
export const WaitGlyph = (p: GlyphProps) => (
  <Glyph {...p}>
    <circle cx="8" cy="8" r="5.75" />
    <path d="M8 4.75V8H5.25" />
    <circle cx="8" cy="8" r="0.9" fill="currentColor" stroke="none" />
  </Glyph>
);

/** A reply in thread: a line that turns back on itself, ending on a node. */
export const ReplyGlyph = (p: GlyphProps) => (
  <Glyph {...p}>
    <path d="M13.5 12.5V10a3 3 0 0 0-3-3H4" />
    <path d="M6.5 4.25 3.75 7 6.5 9.75" />
  </Glyph>
);

/** An exit: the last node, ringed. */
export const ExitGlyph = (p: GlyphProps) => (
  <Glyph {...p}>
    <circle cx="8" cy="8" r="5.25" />
    <circle cx="8" cy="8" r="2.4" fill="currentColor" stroke="none" />
  </Glyph>
);

/** A handset with one signal arc: a call task. */
export const CallGlyph = (p: GlyphProps) => (
  <Glyph {...p}>
    <path d="M5.6 2.75H3.9a1.2 1.2 0 0 0-1.2 1.3 9.6 9.6 0 0 0 9.25 9.25 1.2 1.2 0 0 0 1.3-1.2v-1.7l-2.5-1-1.4 1.4a6.3 6.3 0 0 1-3-3l1.4-1.4z" />
    <path d="M10 2.75a3.5 3.5 0 0 1 3.25 3.25" />
  </Glyph>
);

export const UndoGlyph = (p: GlyphProps) => (
  <Glyph {...p}>
    <path d="M5.5 3.75 2.75 6.5 5.5 9.25" />
    <path d="M3 6.5h6.5a3.5 3.5 0 0 1 0 7H7" />
  </Glyph>
);

export const RedoGlyph = (p: GlyphProps) => (
  <Glyph {...p}>
    <path d="m10.5 3.75 2.75 2.75-2.75 2.75" />
    <path d="M13 6.5H6.5a3.5 3.5 0 0 0 0 7H9" />
  </Glyph>
);

export const TrashGlyph = (p: GlyphProps) => (
  <Glyph {...p}>
    <path d="M2.75 4.25h10.5M6.25 4.25v-1.5h3.5v1.5M4.25 4.25l.6 9h6.3l.6-9" />
  </Glyph>
);

export const PauseGlyph = (p: GlyphProps) => (
  <Glyph {...p}>
    <path d="M5.75 3.5v9M10.25 3.5v9" />
  </Glyph>
);

export const PlayGlyph = (p: GlyphProps) => (
  <Glyph {...p}>
    <path d="M5.25 3.5v9l7-4.5z" />
  </Glyph>
);
