import { ChevronDown, Package, RefreshCw, Search, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import OverviewMessage from "../components/overview/OverviewMessage";
import PageHeader from "../components/page/PageHeader";
import PageSkeleton from "../components/page/PageSkeleton";
import DrinkSheet from "../components/stock/DrinkSheet";
import SoldPerDayCard from "../components/stock/SoldPerDayCard";
import { FreshnessChip } from "../components/stock/StockChips";
import StockList from "../components/stock/StockList";
import { useStock } from "../context/useStock";
import { useBreakpoint } from "../hooks/useBreakpoint";
import { formatWeekdayDate, parseYmd } from "../lib/dates";
import { formatNumber } from "../lib/format";
import { getLagosToday } from "../lib/greeting";
import {
  buildRows,
  sortRows,
  type StockRow,
  type StockSort,
} from "../lib/stock";

const TITLE = "Bar stock";

type StockFilter = "out" | "low";

const SORT_OPTIONS: ReadonlyArray<{ value: StockSort; label: string }> = [
  { value: "attention", label: "Needs attention first" },
  { value: "name", label: "A to Z" },
  { value: "most", label: "Most in stock" },
  { value: "drop", label: "Biggest drop" },
];

function matchesFilter(row: StockRow, filter: StockFilter | null): boolean {
  if (filter === null) {
    return true;
  }

  return filter === "out"
    ? row.state === "out"
    : row.state === "low" || row.state === "watch";
}

function FilterTile({
  label,
  count,
  isOn,
  onToggle,
}: {
  label: string;
  count: number;
  isOn: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      className="ov-card stock-tile stock-tile--button"
      aria-pressed={isOn}
      onClick={onToggle}
    >
      <span className="stock-tile__label">{label}</span>
      <span className="stock-tile__value">{formatNumber(count)}</span>
      <span className="stock-tile__hint">{isOn ? "Show all" : "Show"}</span>
    </button>
  );
}

export default function Stock() {
  const {
    latest,
    isLoading,
    isRefreshing,
    error,
    refreshFailed,
    refreshStock,
    history,
    requestHistory,
  } = useStock();

  const breakpoint = useBreakpoint();

  const [filter, setFilter] = useState<StockFilter | null>(null);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<StockSort>("attention");
  const [openDrink, setOpenDrink] = useState<string | null>(null);

  useEffect(() => {
    requestHistory();
  }, [requestHistory]);

  const rows = useMemo(() => buildRows(latest?.drinks ?? []), [latest]);

  // Older servers do not send the earlier count: no change column then.
  const showChange = rows.some((row) => row.change !== null);
  const activeSort = sort === "drop" && !showChange ? "attention" : sort;

  if (!latest) {
    if (isLoading) {
      return (
        <PageSkeleton
          pageClass="stock-page"
          title={TITLE}
          description="Loading the latest stock count."
        />
      );
    }

    return (
      <main className="stock-page">
        <PageHeader
          title={TITLE}
          description="How much of each drink is left in the bar."
        />

        <OverviewMessage
          kind="error"
          detail={error}
          onRetry={refreshStock}
        />
      </main>
    );
  }

  const counted = parseYmd(latest.asOf);

  if (!counted) {
    return (
      <main className="stock-page">
        <PageHeader
          title={TITLE}
          description="How much of each drink is left in the bar."
        />

        <section className="ov-card stock-empty">
          <span className="icon-bubble" aria-hidden="true">
            <Package size={19} />
          </span>

          <h2 className="ov-message__title">No stock counts yet.</h2>

          <p>
            Upload the bar stock sheet from the hotel website&apos;s admin
            page and it will appear here.
          </p>
        </section>
      </main>
    );
  }

  const query = search.trim().toLowerCase();

  const visible = sortRows(
    rows.filter(
      (row) =>
        matchesFilter(row, filter) &&
        row.drinkName.toLowerCase().includes(query),
    ),
    activeSort,
  );

  const toggle = (value: StockFilter) =>
    setFilter((current) => (current === value ? null : value));

  const openRow = rows.find((row) => row.drinkName === openDrink);

  const closeDrink = () => {
    setOpenDrink(null);

    if (openDrink !== null) {
      document
        .querySelector<HTMLElement>(
          `[data-drink="${CSS.escape(openDrink)}"]`,
        )
        ?.focus();
    }
  };

  return (
    <main className="stock-page">
      <PageHeader
        title={TITLE}
        description={`Counted on ${formatWeekdayDate(counted, getLagosToday())}`}
      >
        <FreshnessChip asOf={latest.asOf} />

        <button
          type="button"
          className="pg-btn"
          onClick={() => {
            refreshStock();
            requestHistory();
          }}
          aria-label="Refresh bar stock"
        >
          <RefreshCw
            size={16}
            aria-hidden="true"
            className={isRefreshing ? "is-spinning" : ""}
          />
          Refresh
        </button>
      </PageHeader>

      {refreshFailed && (
        <div className="ov-banner" role="status">
          <span>
            We couldn&apos;t refresh the stock, so these numbers may be out
            of date.
          </span>

          <button
            type="button"
            className="btn-sage btn-sage--small"
            onClick={refreshStock}
          >
            Retry
          </button>
        </div>
      )}

      <section className="stock-tiles" aria-label="Stock summary">
        <div className="ov-card stock-tile">
          <span className="stock-tile__label">Drinks counted</span>
          <span className="stock-tile__value">
            {formatNumber(rows.length)}
          </span>
        </div>

        <FilterTile
          label="Out of stock"
          count={rows.filter((row) => matchesFilter(row, "out")).length}
          isOn={filter === "out"}
          onToggle={() => toggle("out")}
        />

        <FilterTile
          label="Running low"
          count={rows.filter((row) => matchesFilter(row, "low")).length}
          isOn={filter === "low"}
          onToggle={() => toggle("low")}
        />
      </section>

      <section className="stock-section" aria-label="Drinks">
        <div className="stock-controls">
          <div className="stock-search">
            <Search size={18} aria-hidden="true" />

            <input
              type="text"
              inputMode="search"
              autoComplete="off"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search drinks"
              aria-label="Search drinks"
            />

            {search !== "" && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearch("")}
              >
                <X size={18} aria-hidden="true" />
              </button>
            )}
          </div>

          <label className="period-select stock-sort">
            <select
              value={activeSort}
              onChange={(event) => setSort(event.target.value as StockSort)}
              aria-label="Sort drinks"
            >
              {SORT_OPTIONS.filter(
                (option) => option.value !== "drop" || showChange,
              ).map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            <ChevronDown size={16} aria-hidden="true" />
          </label>
        </div>

        <p className="stock-note" role="status">
          Showing {formatNumber(visible.length)} of{" "}
          {formatNumber(rows.length)} drinks
        </p>

        {visible.length > 0 ? (
          <StockList
            rows={visible}
            breakpoint={breakpoint}
            showChange={showChange}
            previousAsOf={latest.previousAsOf}
            onOpen={history ? setOpenDrink : undefined}
          />
        ) : (
          <div className="ov-card stock-empty">
            <p>No drinks match.</p>

            <button
              type="button"
              className="pg-btn"
              onClick={() => {
                setFilter(null);
                setSearch("");
              }}
            >
              Show all drinks
            </button>
          </div>
        )}

        <p className="stock-note">
          Daily average is per counted day. Days left is an estimate.
        </p>
      </section>

      {history && <SoldPerDayCard history={history} />}

      {history && openRow && (
        <DrinkSheet
          key={openRow.drinkName}
          row={openRow}
          history={history}
          onClose={closeDrink}
        />
      )}
    </main>
  );
}
