import type { ReactNode } from "react";

import { STOCK_BAR_FULL_DAYS } from "../../config";
import type { Breakpoint } from "../../hooks/useBreakpoint";
import { formatNumber } from "../../lib/format";
import {
  changeText,
  daysLeftText,
  sellsText,
  type StockRow,
} from "../../lib/stock";
import { isLongName } from "../../lib/names";
import LongName from "../LongName";
import { StatusChip } from "./StockChips";

type StockListProps = {
  rows: StockRow[];
  breakpoint: Breakpoint;
  /** False when the server did not send the earlier count. */
  showChange: boolean;
  previousAsOf: string | null | undefined;
  /** Opens the drink detail. Left out when there is no history. */
  onOpen?: (drinkName: string) => void;
};

/** Thin bar for the days left; the words next to it carry the meaning. */
function DaysBar({ row }: { row: StockRow }) {
  if (row.state === "idle") {
    return null;
  }

  const share = Math.min(
    Math.max((row.days ?? 0) / STOCK_BAR_FULL_DAYS, 0),
    1,
  );

  return (
    <span className="stock-bar" aria-hidden="true">
      <span
        className={`stock-bar__fill stock-bar__fill--${row.state}`}
        style={{ width: `${share * 100}%` }}
      />
    </span>
  );
}

function DrinkName({
  name,
  canOpen,
}: {
  name: string;
  canOpen: boolean;
}): ReactNode {
  // A real button for the keyboard; the click is handled by the whole row.
  // data-drink lets the page give the focus back when the detail closes.
  return canOpen ? (
    <button
      type="button"
      className="stock-name stock-name--button"
      data-drink={name}
      aria-haspopup="dialog"
    >
      {/* Cut to two lines; the panel it opens shows the full name. */}
      {isLongName(name) ? (
        <span className="is-two-lines">{name}</span>
      ) : (
        name
      )}
    </button>
  ) : (
    <span className="stock-name">
      <LongName name={name} />
    </span>
  );
}

function changeClass(value: number | null): string {
  return value === null || value === 0
    ? "stock-change stock-change--none"
    : "stock-change";
}

export default function StockList({
  rows,
  breakpoint,
  showChange,
  previousAsOf,
  onOpen,
}: StockListProps) {
  const canOpen = onOpen !== undefined;

  if (breakpoint === "phone") {
    return (
      <ul className="stock-cards">
        {rows.map((row) => (
          <li
            key={row.drinkName}
            className={canOpen ? "stock-item is-clickable" : "stock-item"}
            onClick={canOpen ? () => onOpen(row.drinkName) : undefined}
          >
            <div className="stock-item__head">
              <DrinkName name={row.drinkName} canOpen={canOpen} />
              <StatusChip state={row.state} />
            </div>

            <div className="stock-item__figures">
              <p className="stock-item__count">
                <strong>{formatNumber(row.closing)}</strong> In stock
              </p>

              {showChange && (
                <p className={changeClass(row.change)}>
                  {changeText(row.change, previousAsOf)}
                </p>
              )}
            </div>

            <DaysBar row={row} />

            <p className="stock-item__foot">
              <span>{sellsText(row)}</span>
              <span>{daysLeftText(row)}</span>
            </p>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <div className="ov-card stock-table-card">
      <table className="stock-table">
        <thead>
          <tr>
            <th scope="col">Drink</th>
            <th scope="col" className="is-number">
              In stock
            </th>
            {showChange && <th scope="col">Change</th>}
            <th scope="col">Sales</th>
            <th scope="col">Days left</th>
            <th scope="col">Status</th>
          </tr>
        </thead>

        <tbody>
          {rows.map((row) => (
            <tr
              key={row.drinkName}
              className={canOpen ? "is-clickable" : undefined}
              onClick={canOpen ? () => onOpen(row.drinkName) : undefined}
            >
              <th scope="row">
                <DrinkName name={row.drinkName} canOpen={canOpen} />
              </th>

              <td className="is-number stock-table__count">
                {formatNumber(row.closing)}
              </td>

              {showChange && (
                <td className={changeClass(row.change)}>
                  {changeText(row.change, previousAsOf)}
                </td>
              )}

              <td>{sellsText(row)}</td>

              <td className="stock-table__days">
                {daysLeftText(row)}
                <DaysBar row={row} />
              </td>

              <td>
                <StatusChip state={row.state} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
