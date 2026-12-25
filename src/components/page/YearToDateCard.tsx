import { formatNaira, isLongAmount } from "../../lib/format";
import {
  sinceLabel,
  yearToDateNote,
  type YearToDate,
  type YtdFigure,
} from "../../lib/yearToDate";

type Part = {
  label: string;
  figure: YtdFigure | null;
};

type YearToDateCardProps = {
  ytd: YearToDate | null;
  /** The figure for the big number. */
  main: Part;
  /** Smaller figures under it (Reports: lodging, kitchen, bar). */
  parts?: Part[];
  className?: string;
};

/*
 * "Since 1 Jan 2026" card. Hidden when the monthly data has no field for
 * this department (nothing is invented). Under the figure a muted note says
 * when the first record is, if that is not January.
 */
export default function YearToDateCard({
  ytd,
  main,
  parts = [],
  className = "",
}: YearToDateCardProps) {
  if (!ytd || !main.figure) {
    return null;
  }

  const year = ytd.year;
  const note = yearToDateNote(main.figure, year);
  const mainFirst = main.figure.firstMonth;

  const shownParts = parts.filter(
    (part): part is { label: string; figure: YtdFigure } =>
      part.figure !== null,
  );

  return (
    <section
      className={`ytd-card ${className}`.trim()}
      aria-label={`${main.label} ${sinceLabel(year).toLowerCase()}`}
    >
      <p className="ytd-card__label">{sinceLabel(year)}</p>

      <p className="ytd-card__amount">{formatNaira(main.figure.amount)}</p>

      <p className="ytd-card__caption">{main.label}</p>

      {note && <p className="ytd-card__note">{note}</p>}

      {shownParts.length > 0 && (
        <dl className="ytd-card__parts">
          {shownParts.map((part) => {
            const first = part.figure.firstMonth;
            const differs =
              !first ||
              !mainFirst ||
              first.month !== mainFirst.month ||
              first.year !== mainFirst.year;

            const partNote = differs
              ? yearToDateNote(part.figure, year)
              : null;

            const amount = formatNaira(part.figure.amount);

            return (
              <div className="ytd-card__part" key={part.label}>
                <dt>{part.label}</dt>
                <dd className={isLongAmount(amount) ? "is-long" : undefined}>
                  {amount}
                </dd>
                {partNote && <dd className="ytd-card__note">{partNote}</dd>}
              </div>
            );
          })}
        </dl>
      )}
    </section>
  );
}
