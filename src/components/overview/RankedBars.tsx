import { formatNaira } from "../../lib/format";
import type { RankedRow } from "../../lib/overview";
import LongName from "../LongName";

type RankedBarsProps = {
  rows: RankedRow[];
  tone: "sage" | "terra";
  emptyText: string;
};

/** Horizontal bars, longest = the biggest amount. */
export default function RankedBars({
  rows,
  tone,
  emptyText,
}: RankedBarsProps) {
  if (rows.length === 0) {
    return <p className="ov-empty">{emptyText}</p>;
  }

  const max = Math.max(...rows.map((row) => row.value));

  return (
    <ul className="ranked">
      {rows.map((row) => {
        const width = max > 0 ? Math.max(3, (row.value / max) * 100) : 0;

        return (
          <li className="ranked__row" key={row.name}>
            <div className="ranked__head">
              <span className="ranked__name"><LongName name={row.name} /></span>
              <span className="ranked__value">
                {formatNaira(row.value)}
              </span>
            </div>

            <div className="ranked__track" aria-hidden="true">
              <span
                className={`ranked__fill ranked__fill--${tone}`}
                style={{ width: `${width}%` }}
              />
            </div>

            {row.meta && (
              <span className="ranked__meta">{row.meta}</span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
