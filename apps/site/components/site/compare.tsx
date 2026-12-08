import { CheckGlyph, MinusGlyph } from '@/components/ds/glyphs';
import { type Cell, comparison, comparisonColumns, comparisonPrice } from '@/lib/content';
import { cn } from '@/lib/utils';

const said = { yes: 'Yes', some: 'Partly', no: 'No' } as const;

/** One cell: a mark you read at a glance, then a few words. */
function Mark({ cell, ours }: { cell: Cell; ours: boolean }) {
  return (
    <span className="flex items-center gap-2 sm:gap-2.5">
      {cell.mark === 'yes' ? (
        <span
          className={cn(
            'inline-flex size-5 shrink-0 items-center justify-center rounded-full sm:size-6',
            ours ? 'bg-brand text-white' : 'bg-foreground text-white'
          )}
        >
          <CheckGlyph className="size-3.5" strokeWidth={2.4} />
        </span>
      ) : cell.mark === 'some' ? (
        <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-full border-[1.5px] sm:size-6 border-foreground">
          <span className="size-2 rounded-full bg-foreground" />
        </span>
      ) : (
        <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-surface-2 sm:size-6 text-muted-foreground">
          <MinusGlyph className="size-3.5" strokeWidth={2} />
        </span>
      )}
      <span className={cn('text-[13px] leading-tight sm:text-[15px]', cell.text ? '' : 'sr-only')}>
        {cell.text ?? said[cell.mark]}
      </span>
    </span>
  );
}

/**
 * OpenSequence next to the two things people weigh it against, as a real table. Our column is a
 * raised card that runs the full height, so the eye reads down it. The price comes first, as a
 * figure. On a phone the "build it yourself" column is hidden.
 */
export function Compare() {
  const col = (i: number) =>
    cn(
      'px-2.5 sm:px-6',
      i === 0 && 'border-x-2 border-brand bg-background',
      i === 2 && 'hidden md:table-cell'
    );
  return (
    <section id="compare" aria-labelledby="compare-title" className="bg-surface">
      <div className="wrap py-20 sm:py-28">
        <h2 id="compare-title" className="t-h2 text-center" data-reveal>
          Next to the alternatives
        </h2>
        <div className="mx-auto mt-12 max-w-[1040px]" data-reveal data-delay={0.1}>
          <table className="w-full table-fixed border-separate border-spacing-0 text-left">
            <caption className="sr-only">
              OpenSequence compared with seat-based sequencers and with building one yourself.
            </caption>
            <colgroup>
              <col className="w-[30%] md:w-[28%]" />
              <col />
              <col />
              <col className="hidden md:table-column" />
            </colgroup>
            <thead>
              <tr>
                <td />
                {comparisonColumns.map((c, i) => (
                  <th
                    key={c.name}
                    scope="col"
                    className={cn(
                      col(i),
                      'pt-6 pb-5 align-bottom',
                      i === 0 && 'rounded-t-panel border-t-2'
                    )}
                  >
                    <span
                      className={cn(
                        'block text-[13px] font-semibold tracking-[-0.03em] sm:text-[19px]',
                        i === 0 && 'text-brand'
                      )}
                    >
                      {c.name}
                    </span>
                    <span className="mt-1 hidden text-[14px] font-normal text-muted-foreground sm:block">
                      {c.note}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <th
                  scope="row"
                  className="border-t border-border py-6 pr-3 align-top text-[13px] font-medium sm:pr-4 sm:text-[16px]"
                >
                  Price
                </th>
                {comparisonPrice.map((p, i) => (
                  <td
                    key={p.figure}
                    className={cn(col(i), 'border-t border-t-border py-6 align-top')}
                  >
                    <span
                      className={cn(
                        'block text-[clamp(22px,3vw,40px)] leading-none font-semibold tracking-[-0.04em]',
                        i === 0 ? 'text-brand' : 'text-foreground'
                      )}
                    >
                      {p.figure}
                    </span>
                    <span className="mt-2 block text-[12px] leading-tight text-muted-foreground sm:text-[14px]">
                      {p.text}
                    </span>
                  </td>
                ))}
              </tr>
              {comparison.map((row, r) => {
                const last = r === comparison.length - 1;
                return (
                  <tr key={row.label}>
                    <th
                      scope="row"
                      className="border-t border-border py-4 pr-3 text-[13px] leading-tight font-medium sm:pr-4 sm:text-[16px]"
                    >
                      {row.label}
                    </th>
                    {row.cells.map((cell, i) => (
                      <td
                        key={i}
                        className={cn(
                          col(i),
                          'border-t border-t-border py-4 text-ink-2',
                          i === 0 && 'text-foreground',
                          i === 0 && last && 'rounded-b-panel border-b-2'
                        )}
                      >
                        <Mark cell={cell} ours={i === 0} />
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
