import { BedDouble, Utensils, Wine, type LucideIcon } from "lucide-react";

import { formatNaira } from "../../lib/format";
import type { LatestRecord, OverviewModel } from "../../lib/overview";

const ICONS: Record<LatestRecord["department"], LucideIcon> = {
  lodging: BedDouble,
  kitchen: Utensils,
  bar: Wine,
};

const DEPARTMENT_LABEL: Record<LatestRecord["department"], string> = {
  lodging: "Lodging",
  kitchen: "Kitchen",
  bar: "Bar",
};

/*
 * Latest records: the most recent days with sales, from the daily series
 * only. Hidden entirely when there is nothing to show.
 */
export default function LatestRecords({
  model,
}: {
  model: OverviewModel;
}) {
  const rows = model.latestRecords;

  if (rows.length === 0) {
    return null;
  }

  return (
    <section className="ov-card latest" aria-labelledby="latest-title">
      <h2 className="ov-label" id="latest-title">
        Latest records
      </h2>

      <p className="latest__sub">Most recent days with sales</p>

      <ul className="latest__list">
        {rows.map((row) => {
          const Icon = ICONS[row.department];

          return (
            <li className="latest__row" key={row.key}>
              <span className="icon-bubble" aria-hidden="true">
                <Icon size={18} />
              </span>

              <span className="latest__text">
                <span className="latest__desc">
                  <span className="sr-only">
                    {DEPARTMENT_LABEL[row.department]}:{" "}
                  </span>
                  {row.description}
                </span>

                <span className="latest__date">{row.dateLabel}</span>
              </span>

              <span className="latest__amount">
                {formatNaira(row.amount)}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
