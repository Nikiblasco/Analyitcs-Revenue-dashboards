import {
  ArrowDownRight,
  ArrowUpRight,
  Award,
  ChefHat,
  CircleDollarSign,
  CookingPot,
  Crown,
  PackageCheck,
  ReceiptText,
  RefreshCw,
  Search,
  Sparkles,
  TrendingUp,
  UtensilsCrossed,
  X,
} from "lucide-react";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import {
  useMemo,
  useState,
} from "react";

import { useAnalytics } from "../context/AnalyticsContext";

/* =========================================================
   FORMATTING
========================================================= */

function formatNaira(value: number): string {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatCompactNaira(
  value: number,
): string {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

function formatNumber(value: number): string {
  return new Intl.NumberFormat(
    "en-US",
  ).format(value);
}

function formatPercent(value: number): string {
  return `${value.toFixed(1)}%`;
}

function formatChartDate(
  dateString: string,
): string {
  const date = new Date(
    `${dateString}T00:00:00`,
  );

  if (Number.isNaN(date.getTime())) {
    return dateString;
  }

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

/* =========================================================
   COMPARISON
========================================================= */

function calculatePercentageChange(
  currentValue: number,
  previousValue: number,
): number | null {
  if (previousValue <= 0) {
    return currentValue > 0
      ? 100
      : null;
  }

  return (
    ((currentValue - previousValue) /
      previousValue) *
    100
  );
}

type TrendBadgeProps = {
  value: number | null;
};

function TrendBadge({
  value,
}: TrendBadgeProps) {
  if (value === null) {
    return (
      <span className="kitchen-trend kitchen-trend--neutral">
        No comparison
      </span>
    );
  }

  const isPositive = value >= 0;

  return (
    <span
      className={`kitchen-trend ${
        isPositive
          ? "kitchen-trend--positive"
          : "kitchen-trend--negative"
      }`}
    >
      {isPositive ? (
        <ArrowUpRight size={14} />
      ) : (
        <ArrowDownRight size={14} />
      )}

      {Math.abs(value).toFixed(1)}%
    </span>
  );
}

/* =========================================================
   KITCHEN PAGE
========================================================= */

export default function Kitchen() {
  const {
    currentPeriod,
    previousPeriod,
    reportPeriods,
    isLoading,
    error,
    refreshAnalytics,
  } = useAnalytics();

  /* =======================================================
     MONTH SELECTOR
  ======================================================= */

  const [
    selectedPeriodStart,
    setSelectedPeriodStart,
  ] = useState("");

  const selectedPeriod =
    reportPeriods.find(
      (period) =>
        period.start ===
        selectedPeriodStart,
    ) ??
    reportPeriods[0] ??
    currentPeriod;

  const selectedPeriodIndex =
    reportPeriods.findIndex(
      (period) =>
        period.start ===
        selectedPeriod?.start,
    );

  /*
   * Current month:
   * Current MTD vs previous month MTD.
   *
   * Historical month:
   * Full selected month vs full previous month.
   */
  const comparisonPeriod =
    selectedPeriod?.start ===
    currentPeriod?.start
      ? previousPeriod
      : selectedPeriodIndex >= 0
        ? reportPeriods[
            selectedPeriodIndex + 1
          ] ?? null
        : null;

  const currentData =
    selectedPeriod?.data;

  const previousData =
    comparisonPeriod?.data;

  const kitchenAnalytics =
    currentData?.kitchenAnalytics;

  const previousKitchenAnalytics =
    previousData?.kitchenAnalytics;

  /* =======================================================
     MAIN KPIs
  ======================================================= */

  const kitchenRevenue =
    kitchenAnalytics?.totalRevenue ??
    currentData?.kitchenRevenue ??
    currentData?.revenueSources?.kitchen ??
    0;

  const previousKitchenRevenue =
    previousKitchenAnalytics?.totalRevenue ??
    previousData?.kitchenRevenue ??
    previousData?.revenueSources?.kitchen ??
    0;

  const totalSales =
    kitchenAnalytics?.totalSales ?? 0;

  const previousTotalSales =
    previousKitchenAnalytics?.totalSales ??
    0;

  const totalItemsSold =
    kitchenAnalytics?.totalItemsSold ?? 0;

  const previousItemsSold =
    previousKitchenAnalytics?.totalItemsSold ??
    0;

  const averageSaleValue =
    kitchenAnalytics?.averageSaleValue ??
    0;

  const previousAverageSaleValue =
    previousKitchenAnalytics?.averageSaleValue ??
    0;

  const hotelRevenue =
    currentData?.revenueSources?.total ??
    currentData?.totalRevenue ??
    0;

  const kitchenContribution =
    hotelRevenue > 0
      ? (kitchenRevenue /
          hotelRevenue) *
        100
      : 0;

  const revenueChange =
    calculatePercentageChange(
      kitchenRevenue,
      previousKitchenRevenue,
    );

  const salesChange =
    calculatePercentageChange(
      totalSales,
      previousTotalSales,
    );

  const itemsChange =
    calculatePercentageChange(
      totalItemsSold,
      previousItemsSold,
    );

  const averageSaleChange =
    calculatePercentageChange(
      averageSaleValue,
      previousAverageSaleValue,
    );

  const averageItemsPerSale =
    totalSales > 0
      ? totalItemsSold / totalSales
      : 0;

  const revenuePerItem =
    totalItemsSold > 0
      ? kitchenRevenue /
        totalItemsSold
      : 0;

  /* =======================================================
     NEW MENU ANALYTICS
  ======================================================= */

  const menuItemStats =
    kitchenAnalytics?.menuItemStats ?? [];

  const topSellingItems =
    kitchenAnalytics?.topSellingItems ??
    [];

  const topRevenueItems =
    kitchenAnalytics?.topRevenueItems ??
    [];

  const dailyPerformance =
    kitchenAnalytics?.dailyPerformance ??
    [];

  const highestRevenueItem =
    kitchenAnalytics?.highestRevenueItem ??
    null;

  const mostSoldItem =
    kitchenAnalytics?.mostSoldItem ??
    null;

  const highestRevenueDay =
    kitchenAnalytics?.highestRevenueDay ??
    null;

  const busiestSalesDay =
    kitchenAnalytics?.busiestSalesDay ??
    null;

  const totalUniqueMenuItems =
    kitchenAnalytics?.totalUniqueMenuItems ??
    menuItemStats.length;

  /* =======================================================
     SEARCH
  ======================================================= */

  const [searchQuery, setSearchQuery] =
    useState("");

  const [
    selectedMenuItemName,
    setSelectedMenuItemName,
  ] = useState("");

  const normalizedSearch =
    searchQuery.trim().toLowerCase();

  const searchResults = useMemo(() => {
    if (!normalizedSearch) {
      return [];
    }

    return menuItemStats
      .filter((item) =>
        item.menuItem
          .toLowerCase()
          .includes(normalizedSearch),
      )
      .sort(
        (a, b) =>
          b.quantitySold -
          a.quantitySold,
      )
      .slice(0, 10);
  }, [
    menuItemStats,
    normalizedSearch,
  ]);

  const selectedMenuItem =
    menuItemStats.find(
      (item) =>
        item.menuItem ===
        selectedMenuItemName,
    ) ?? null;

  function selectMenuItem(
    menuItem: string,
  ) {
    setSelectedMenuItemName(
      menuItem,
    );

    setSearchQuery(menuItem);
  }

  function clearSearch() {
    setSearchQuery("");
    setSelectedMenuItemName("");
  }

  /* =======================================================
     CHART DATA
  ======================================================= */

  const topRevenueChartData =
    topRevenueItems.map((item) => ({
      name: item.menuItem,
      revenue: item.revenue,
    }));

  const dailyChartData =
    dailyPerformance.map((day) => ({
      date: formatChartDate(day.date),
      revenue: day.revenue,
      itemsSold: day.itemsSold,
      sales: day.totalSales,
    }));

  /* =======================================================
     LOADING
  ======================================================= */

  if (
    isLoading &&
    !currentPeriod
  ) {
    return (
      <main className="kitchen-page">
        <section className="kitchen-loading">
          <div className="kitchen-loading__spinner">
            <RefreshCw size={26} />
          </div>

          <div>
            <p className="kitchen-eyebrow">
              Kitchen analytics
            </p>

            <h1>
              Preparing Kitchen insights
            </h1>

            <p>
              Loading restaurant sales and
              performance data.
            </p>
          </div>
        </section>
      </main>
    );
  }

  /* =======================================================
     ERROR
  ======================================================= */

  if (
    error &&
    !currentPeriod
  ) {
    return (
      <main className="kitchen-page">
        <section className="kitchen-error">
          <CookingPot size={32} />

          <div>
            <p className="kitchen-eyebrow">
              Kitchen analytics
            </p>

            <h1>
              Unable to load Kitchen data
            </h1>

            <p>{error}</p>
          </div>

          <button
            type="button"
            className="kitchen-button"
            onClick={refreshAnalytics}
          >
            <RefreshCw size={17} />
            Try again
          </button>
        </section>
      </main>
    );
  }

  return (
    <main className="kitchen-page">
      {/* ===================================================
          HERO
      =================================================== */}

      <section className="kitchen-hero">
        <div className="kitchen-hero__glow" />

        <div className="kitchen-hero__content">
          <div className="kitchen-hero__copy">
            <div className="kitchen-hero__label">
              <span className="kitchen-hero__label-icon">
                <ChefHat size={16} />
              </span>

              Kitchen intelligence
            </div>

            <h1>
              Kitchen
              <span> Analytics</span>
            </h1>

            <p>
              Track restaurant revenue,
              menu performance, sales
              activity and Kitchen
              efficiency from one live
              dashboard.
            </p>
          </div>

          <div className="kitchen-hero__actions">
            <div className="kitchen-period">
              <span>
                Reporting period
              </span>

              <select
                value={
                  selectedPeriod?.start ??
                  ""
                }
                onChange={(event) => {
                  setSelectedPeriodStart(
                    event.target.value,
                  );

                  clearSearch();
                }}
                aria-label="Select Kitchen reporting period"
              >
                {reportPeriods.map(
                  (period) => (
                    <option
                      key={
                        period.start
                      }
                      value={
                        period.start
                      }
                    >
                      {period.label}
                    </option>
                  ),
                )}
              </select>
            </div>

            <button
              type="button"
              className="kitchen-refresh-button"
              onClick={refreshAnalytics}
              aria-label="Refresh Kitchen analytics"
            >
              <RefreshCw
                size={18}
                className={
                  isLoading
                    ? "kitchen-refresh-button__icon--loading"
                    : ""
                }
              />

              Refresh
            </button>
          </div>
        </div>

        <div className="kitchen-hero__summary">
          <div>
            <span>
              Kitchen contribution
            </span>

            <strong>
              {formatPercent(
                kitchenContribution,
              )}
            </strong>
          </div>

          <div className="kitchen-hero__progress">
            <span
              style={{
                width: `${Math.min(
                  kitchenContribution,
                  100,
                )}%`,
              }}
            />
          </div>

          <p>
            {formatCompactNaira(
              kitchenRevenue,
            )}{" "}
            of{" "}
            {formatCompactNaira(
              hotelRevenue,
            )}{" "}
            total hotel revenue
          </p>
        </div>
      </section>

      {/* ===================================================
          INLINE ERROR
      =================================================== */}

      {error && (
        <section className="kitchen-inline-alert">
          <span>
            Some analytics may be
            temporarily outdated.
          </span>

          <button
            type="button"
            onClick={refreshAnalytics}
          >
            Retry
          </button>
        </section>
      )}

      {/* ===================================================
          KPIs
      =================================================== */}

      <section
        className="kitchen-kpi-grid"
        aria-label="Kitchen key performance indicators"
      >
        <article className="kitchen-kpi-card kitchen-kpi-card--featured">
          <div className="kitchen-kpi-card__top">
            <span className="kitchen-kpi-card__icon">
              <CircleDollarSign
                size={21}
              />
            </span>

            <TrendBadge
              value={revenueChange}
            />
          </div>

          <div className="kitchen-kpi-card__content">
            <p>Kitchen revenue</p>

            <h2>
              {formatCompactNaira(
                kitchenRevenue,
              )}
            </h2>

            <span>
              {formatNaira(
                kitchenRevenue,
              )}{" "}
              recorded this period
            </span>
          </div>

          <div className="kitchen-kpi-card__decoration">
            <TrendingUp size={90} />
          </div>
        </article>

        <article className="kitchen-kpi-card">
          <div className="kitchen-kpi-card__top">
            <span className="kitchen-kpi-card__icon">
              <ReceiptText size={21} />
            </span>

            <TrendBadge
              value={salesChange}
            />
          </div>

          <div className="kitchen-kpi-card__content">
            <p>Recorded sales</p>

            <h2>
              {formatNumber(
                totalSales,
              )}
            </h2>

            <span>
              Individual Kitchen sales
              entries
            </span>
          </div>
        </article>

        <article className="kitchen-kpi-card">
          <div className="kitchen-kpi-card__top">
            <span className="kitchen-kpi-card__icon">
              <PackageCheck size={21} />
            </span>

            <TrendBadge
              value={itemsChange}
            />
          </div>

          <div className="kitchen-kpi-card__content">
            <p>Items sold</p>

            <h2>
              {formatNumber(
                totalItemsSold,
              )}
            </h2>

            <span>
              Total quantity recorded
              this period
            </span>
          </div>
        </article>

        <article className="kitchen-kpi-card">
          <div className="kitchen-kpi-card__top">
            <span className="kitchen-kpi-card__icon">
              <UtensilsCrossed
                size={21}
              />
            </span>

            <TrendBadge
              value={
                averageSaleChange
              }
            />
          </div>

          <div className="kitchen-kpi-card__content">
            <p>
              Average sale value
            </p>

            <h2>
              {formatCompactNaira(
                averageSaleValue,
              )}
            </h2>

            <span>
              Average revenue per
              recorded sale
            </span>
          </div>
        </article>
      </section>

      {/* ===================================================
          EXISTING OVERVIEW
      =================================================== */}

      <section className="kitchen-overview-grid">
        <article className="kitchen-panel kitchen-performance-panel">
          <div className="kitchen-panel__header">
            <div>
              <p className="kitchen-eyebrow">
                Performance pulse
              </p>

              <h2>
                Kitchen sales overview
              </h2>

              <p>
                A clear view of the
                department's financial
                contribution.
              </p>
            </div>

            <span className="kitchen-panel__icon">
              <CookingPot size={22} />
            </span>
          </div>

          <div className="kitchen-performance-list">
            <div className="kitchen-performance-row">
              <div>
                <span>
                  Kitchen revenue
                </span>

                <strong>
                  {formatNaira(
                    kitchenRevenue,
                  )}
                </strong>
              </div>

              <div className="kitchen-performance-row__comparison">
                <span>
                  Previous period
                </span>

                <strong>
                  {formatNaira(
                    previousKitchenRevenue,
                  )}
                </strong>
              </div>
            </div>

            <div className="kitchen-performance-row">
              <div>
                <span>
                  Hotel revenue share
                </span>

                <strong>
                  {formatPercent(
                    kitchenContribution,
                  )}
                </strong>
              </div>

              <div className="kitchen-performance-row__bar">
                <span
                  style={{
                    width: `${Math.min(
                      kitchenContribution,
                      100,
                    )}%`,
                  }}
                />
              </div>
            </div>

            <div className="kitchen-performance-row">
              <div>
                <span>
                  Average items per
                  sale
                </span>

                <strong>
                  {averageItemsPerSale.toFixed(
                    1,
                  )}
                </strong>
              </div>

              <div className="kitchen-performance-row__comparison">
                <span>
                  Revenue per item
                </span>

                <strong>
                  {formatNaira(
                    revenuePerItem,
                  )}
                </strong>
              </div>
            </div>
          </div>
        </article>

        <article className="kitchen-panel kitchen-efficiency-panel">
          <div className="kitchen-panel__header">
            <div>
              <p className="kitchen-eyebrow">
                Sales efficiency
              </p>

              <h2>
                Operational snapshot
              </h2>
            </div>

            <span className="kitchen-panel__icon">
              <Sparkles size={22} />
            </span>
          </div>

          <div className="kitchen-efficiency-score">
            <div className="kitchen-efficiency-score__ring">
              <span>
                {formatPercent(
                  kitchenContribution,
                )}
              </span>
            </div>

            <div>
              <strong>
                Revenue contribution
              </strong>

              <p>
                The percentage of
                total hotel revenue
                generated by Kitchen
                sales.
              </p>
            </div>
          </div>

          <div className="kitchen-efficiency-stats">
            <div>
              <span>
                Sales entries
              </span>

              <strong>
                {formatNumber(
                  totalSales,
                )}
              </strong>
            </div>

            <div>
              <span>
                Items per sale
              </span>

              <strong>
                {averageItemsPerSale.toFixed(
                  1,
                )}
              </strong>
            </div>

            <div>
              <span>
                Menu items
              </span>

              <strong>
                {formatNumber(
                  totalUniqueMenuItems,
                )}
              </strong>
            </div>
          </div>
        </article>
      </section>

      {/* ===================================================
          MENU LEADERS
      =================================================== */}

      <section className="kitchen-menu-leaders-grid">
        <article className="kitchen-panel">
          <div className="kitchen-panel__header">
            <div>
              <p className="kitchen-eyebrow">
                Revenue leader
              </p>

              <h2>
                Highest revenue item
              </h2>
            </div>

            <span className="kitchen-panel__icon">
              <CircleDollarSign
                size={22}
              />
            </span>
          </div>

          {highestRevenueItem ? (
            <div className="kitchen-menu-leader">
              <strong>
                {
                  highestRevenueItem.menuItem
                }
              </strong>

              <span>
                {formatNaira(
                  highestRevenueItem.revenue,
                )}
              </span>

              <p>
                {formatPercent(
                  highestRevenueItem.revenueShare,
                )}{" "}
                of Kitchen revenue
              </p>
            </div>
          ) : (
            <p className="kitchen-empty-copy">
              No menu data available.
            </p>
          )}
        </article>

        <article className="kitchen-panel">
          <div className="kitchen-panel__header">
            <div>
              <p className="kitchen-eyebrow">
                Volume leader
              </p>

              <h2>
                Most sold menu item
              </h2>
            </div>

            <span className="kitchen-panel__icon">
              <Crown size={22} />
            </span>
          </div>

          {mostSoldItem ? (
            <div className="kitchen-menu-leader">
              <strong>
                {mostSoldItem.menuItem}
              </strong>

              <span>
                {formatNumber(
                  mostSoldItem.quantitySold,
                )}{" "}
                sold
              </span>

              <p>
                {formatNaira(
                  mostSoldItem.revenue,
                )}{" "}
                revenue
              </p>
            </div>
          ) : (
            <p className="kitchen-empty-copy">
              No sales leader yet.
            </p>
          )}
        </article>

        <article className="kitchen-panel">
          <div className="kitchen-panel__header">
            <div>
              <p className="kitchen-eyebrow">
                Best trading day
              </p>

              <h2>
                Highest revenue day
              </h2>
            </div>

            <span className="kitchen-panel__icon">
              <TrendingUp size={22} />
            </span>
          </div>

          {highestRevenueDay ? (
            <div className="kitchen-menu-leader">
              <strong>
                {formatChartDate(
                  highestRevenueDay.date,
                )}
              </strong>

              <span>
                {formatNaira(
                  highestRevenueDay.revenue,
                )}
              </span>

              <p>
                {formatNumber(
                  highestRevenueDay.itemsSold,
                )}{" "}
                items sold
              </p>
            </div>
          ) : (
            <p className="kitchen-empty-copy">
              No daily data yet.
            </p>
          )}
        </article>

        <article className="kitchen-panel">
          <div className="kitchen-panel__header">
            <div>
              <p className="kitchen-eyebrow">
                Busiest day
              </p>

              <h2>
                Most recorded sales
              </h2>
            </div>

            <span className="kitchen-panel__icon">
              <ReceiptText size={22} />
            </span>
          </div>

          {busiestSalesDay ? (
            <div className="kitchen-menu-leader">
              <strong>
                {formatChartDate(
                  busiestSalesDay.date,
                )}
              </strong>

              <span>
                {formatNumber(
                  busiestSalesDay.totalSales,
                )}{" "}
                sales
              </span>

              <p>
                {formatNaira(
                  busiestSalesDay.revenue,
                )}{" "}
                revenue
              </p>
            </div>
          ) : (
            <p className="kitchen-empty-copy">
              No daily sales data
              yet.
            </p>
          )}
        </article>
      </section>

      {/* ===================================================
          TOP 5
      =================================================== */}

      <section className="kitchen-top-items">
        <div className="kitchen-section-heading">
          <div>
            <p className="kitchen-eyebrow">
              Menu performance
            </p>

            <h2>
              Top 5 best-selling
              menu items
            </h2>

            <p>
              Ranked by total quantity
              sold during{" "}
              {selectedPeriod?.label ??
                "this period"}.
            </p>
          </div>

          <span className="kitchen-panel__icon">
            <Award size={22} />
          </span>
        </div>

        {topSellingItems.length >
        0 ? (
          <div className="kitchen-top-items-grid">
            {topSellingItems
              .slice(0, 5)
              .map(
                (
                  item,
                  index,
                ) => (
                  <article
                    className="kitchen-top-item-card"
                    key={
                      item.menuItem
                    }
                  >
                    <div className="kitchen-top-item-card__rank">
                      #{index + 1}
                    </div>

                    <div className="kitchen-top-item-card__content">
                      <span>
                        Menu item
                      </span>

                      <h3>
                        {
                          item.menuItem
                        }
                      </h3>
                    </div>

                    <div className="kitchen-top-item-card__metrics">
                      <div>
                        <span>
                          Sold
                        </span>

                        <strong>
                          {formatNumber(
                            item.quantitySold,
                          )}
                        </strong>
                      </div>

                      <div>
                        <span>
                          Revenue
                        </span>

                        <strong>
                          {formatCompactNaira(
                            item.revenue,
                          )}
                        </strong>
                      </div>

                      <div>
                        <span>
                          Share
                        </span>

                        <strong>
                          {formatPercent(
                            item.revenueShare,
                          )}
                        </strong>
                      </div>
                    </div>
                  </article>
                ),
              )}
          </div>
        ) : (
          <div className="kitchen-menu-empty">
            <UtensilsCrossed
              size={28}
            />

            <h3>
              No menu records
            </h3>

            <p>
              Top-selling menu items
              will appear when Kitchen
              sales are recorded for
              this period.
            </p>
          </div>
        )}
      </section>

      {/* ===================================================
          TOP 10 REVENUE CHART
      =================================================== */}

      <section className="kitchen-menu-chart-section">
        <div className="kitchen-section-heading">
          <div>
            <p className="kitchen-eyebrow">
              Revenue ranking
            </p>

            <h2>
              Top 10 menu items by
              revenue
            </h2>

            <p>
              See which recorded menu
              descriptions generated
              the most Kitchen revenue.
            </p>
          </div>

          <span className="kitchen-panel__icon">
            <CircleDollarSign
              size={22}
            />
          </span>
        </div>

        {topRevenueChartData.length >
        0 ? (
          <div className="kitchen-menu-revenue-chart">
            <ResponsiveContainer
              width="100%"
              height="100%"
            >
              <BarChart
                data={
                  topRevenueChartData
                }
                layout="vertical"
                margin={{
                  top: 6,
                  right: 18,
                  bottom: 6,
                  left: 18,
                }}
              >
                <CartesianGrid
                  strokeDasharray="4 4"
                  horizontal={false}
                  stroke="rgba(255,255,255,0.06)"
                />

                <XAxis
                  type="number"
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(
                    value,
                  ) =>
                    formatCompactNaira(
                      Number(value),
                    )
                  }
                />

                <YAxis
                  type="category"
                  dataKey="name"
                  tickLine={false}
                  axisLine={false}
                  width={125}
                />

                <Tooltip
                  contentStyle={{
                    background:
                      "rgba(31, 18, 4, 0.97)",
                    border:
                      "1px solid rgba(245, 158, 11, 0.22)",
                    borderRadius:
                      "14px",
                  }}
                  formatter={(
                    value,
                  ) => {
                    const numericValue =
                      typeof value ===
                      "number"
                        ? value
                        : Number(
                            value ??
                              0,
                          );

                    return [
                      formatNaira(
                        Number.isFinite(
                          numericValue,
                        )
                          ? numericValue
                          : 0,
                      ),
                      "Revenue",
                    ];
                  }}
                />

                <Bar
                  dataKey="revenue"
                  name="Revenue"
                  fill="#f59e0b"
                  radius={[
                    0,
                    8,
                    8,
                    0,
                  ]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="kitchen-menu-empty">
            <TrendingUp size={28} />

            <h3>
              No revenue ranking
              yet
            </h3>

            <p>
              Menu revenue data will
              appear once Kitchen sales
              exist for this period.
            </p>
          </div>
        )}
      </section>

      {/* ===================================================
          DAILY REVENUE CHART
      =================================================== */}

      <section className="kitchen-daily-trend">
        <div className="kitchen-section-heading">
          <div>
            <p className="kitchen-eyebrow">
              Daily performance
            </p>

            <h2>
              Kitchen revenue trend
            </h2>

            <p>
              Daily restaurant revenue
              throughout{" "}
              {selectedPeriod?.label ??
                "the selected period"}.
            </p>
          </div>

          <span className="kitchen-panel__icon">
            <TrendingUp size={22} />
          </span>
        </div>

        {dailyChartData.length >
        0 ? (
          <div className="kitchen-daily-chart">
            <ResponsiveContainer
              width="100%"
              height="100%"
            >
              <AreaChart
                data={dailyChartData}
                margin={{
                  top: 15,
                  right: 12,
                  bottom: 0,
                  left: 0,
                }}
              >
                <defs>
                  <linearGradient
                    id="kitchenRevenueGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="5%"
                      stopColor="#f59e0b"
                      stopOpacity={0.38}
                    />

                    <stop
                      offset="95%"
                      stopColor="#f59e0b"
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  strokeDasharray="4 4"
                  vertical={false}
                  stroke="rgba(255,255,255,0.06)"
                />

                <XAxis
                  dataKey="date"
                  tickLine={false}
                  axisLine={false}
                  minTickGap={18}
                />

                <YAxis
                  tickLine={false}
                  axisLine={false}
                  width={68}
                  tickFormatter={(
                    value,
                  ) =>
                    formatCompactNaira(
                      Number(value),
                    )
                  }
                />

                <Tooltip
                  contentStyle={{
                    background:
                      "rgba(31, 18, 4, 0.97)",
                    border:
                      "1px solid rgba(245, 158, 11, 0.22)",
                    borderRadius:
                      "14px",
                  }}
                  formatter={(
                    value,
                    name,
                  ) => {
                    const numericValue =
                      typeof value ===
                      "number"
                        ? value
                        : Number(
                            value ??
                              0,
                          );

                    if (
                      name ===
                      "Revenue"
                    ) {
                      return [
                        formatNaira(
                          Number.isFinite(
                            numericValue,
                          )
                            ? numericValue
                            : 0,
                        ),
                        "Revenue",
                      ];
                    }

                    return [
                      numericValue,
                      name,
                    ];
                  }}
                />

                <Area
                  type="monotone"
                  dataKey="revenue"
                  name="Revenue"
                  stroke="#fbbf24"
                  strokeWidth={3}
                  fill="url(#kitchenRevenueGradient)"
                  activeDot={{
                    r: 6,
                    strokeWidth: 2,
                  }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="kitchen-menu-empty">
            <TrendingUp size={28} />

            <h3>
              No daily sales data
            </h3>

            <p>
              The daily Kitchen chart
              will appear once sales are
              recorded for this period.
            </p>
          </div>
        )}
      </section>

      {/* ===================================================
          MENU SEARCH / INSPECTOR
      =================================================== */}

      <section className="kitchen-menu-search-section">
        <div className="kitchen-section-heading">
          <div>
            <p className="kitchen-eyebrow">
              Menu item inspector
            </p>

            <h2>
              Search all menu items
            </h2>

            <p>
              Search any recorded
              Kitchen description,
              including items that did
              not make the Top 10.
            </p>
          </div>

          <span className="kitchen-panel__icon">
            <Search size={22} />
          </span>
        </div>

        <div className="kitchen-menu-search">
          <Search size={19} />

          <input
            type="search"
            value={searchQuery}
            onChange={(event) => {
              setSearchQuery(
                event.target.value,
              );

              setSelectedMenuItemName(
                "",
              );
            }}
            placeholder="Search menu items..."
            aria-label="Search Kitchen menu items"
          />

          {searchQuery && (
            <button
              type="button"
              className="kitchen-menu-search__clear"
              onClick={clearSearch}
              aria-label="Clear menu search"
            >
              <X size={17} />
            </button>
          )}
        </div>

        {normalizedSearch &&
          !selectedMenuItem && (
            <div className="kitchen-search-results">
              {searchResults.length >
              0 ? (
                searchResults.map(
                  (item) => (
                    <button
                      type="button"
                      className="kitchen-search-result"
                      key={
                        item.menuItem
                      }
                      onClick={() =>
                        selectMenuItem(
                          item.menuItem,
                        )
                      }
                    >
                      <div>
                        <strong>
                          {
                            item.menuItem
                          }
                        </strong>

                        <span>
                          {formatNumber(
                            item.quantitySold,
                          )}{" "}
                          sold
                        </span>
                      </div>

                      <div className="kitchen-search-result__revenue">
                        <strong>
                          {formatNaira(
                            item.revenue,
                          )}
                        </strong>

                        <span>
                          {formatPercent(
                            item.revenueShare,
                          )}{" "}
                          share
                        </span>
                      </div>
                    </button>
                  ),
                )
              ) : (
                <div className="kitchen-search-no-results">
                  <Search
                    size={24}
                  />

                  <strong>
                    No menu item found
                  </strong>

                  <p>
                    No Kitchen
                    description contains
                    "{searchQuery}" for{" "}
                    {selectedPeriod?.label ??
                      "this period"}.
                  </p>
                </div>
              )}
            </div>
          )}

        {!normalizedSearch &&
          !selectedMenuItem && (
            <div className="kitchen-search-placeholder">
              <Search size={30} />

              <h3>
                Find any menu item
              </h3>

              <p>
                Try searching for
                "bread", "rice",
                "indomie", or any other
                recorded description.
              </p>

              <span>
                {formatNumber(
                  totalUniqueMenuItems,
                )}{" "}
                unique descriptions
                available this period
              </span>
            </div>
          )}

        {selectedMenuItem && (
          <article className="kitchen-menu-inspector">
            <div className="kitchen-menu-inspector__header">
              <div>
                <p className="kitchen-eyebrow">
                  Selected menu item
                </p>

                <h3>
                  {
                    selectedMenuItem.menuItem
                  }
                </h3>

                <p>
                  Performance during{" "}
                  {selectedPeriod?.label ??
                    "the selected period"}
                  .
                </p>
              </div>

              <button
                type="button"
                onClick={clearSearch}
                aria-label="Close selected menu item"
              >
                <X size={18} />
              </button>
            </div>

            <div className="kitchen-menu-inspector__main">
              <div className="kitchen-menu-inspector__featured">
                <span>
                  Total revenue
                </span>

                <strong>
                  {formatNaira(
                    selectedMenuItem.revenue,
                  )}
                </strong>

                <p>
                  {formatPercent(
                    selectedMenuItem.revenueShare,
                  )}{" "}
                  of total Kitchen
                  revenue
                </p>

                <div className="kitchen-menu-inspector__progress">
                  <span
                    style={{
                      width: `${Math.min(
                        selectedMenuItem.revenueShare,
                        100,
                      )}%`,
                    }}
                  />
                </div>
              </div>

              <div className="kitchen-menu-inspector__stats">
                <div>
                  <span>
                    Quantity sold
                  </span>

                  <strong>
                    {formatNumber(
                      selectedMenuItem.quantitySold,
                    )}
                  </strong>
                </div>

                <div>
                  <span>
                    Sales entries
                  </span>

                  <strong>
                    {formatNumber(
                      selectedMenuItem.totalSales,
                    )}
                  </strong>
                </div>

                <div>
                  <span>
                    Avg revenue /
                    item
                  </span>

                  <strong>
                    {formatNaira(
                      selectedMenuItem.averageRevenuePerItem,
                    )}
                  </strong>
                </div>

                <div>
                  <span>
                    Average sale
                  </span>

                  <strong>
                    {formatNaira(
                      selectedMenuItem.averageSaleValue,
                    )}
                  </strong>
                </div>

                <div>
                  <span>
                    Revenue rank
                  </span>

                  <strong>
                    {selectedMenuItem.revenueRank
                      ? `#${selectedMenuItem.revenueRank}`
                      : "—"}
                  </strong>

                  <small>
                    of{" "}
                    {formatNumber(
                      totalUniqueMenuItems,
                    )}
                  </small>
                </div>

                <div>
                  <span>
                    Quantity rank
                  </span>

                  <strong>
                    {selectedMenuItem.quantityRank
                      ? `#${selectedMenuItem.quantityRank}`
                      : "—"}
                  </strong>

                  <small>
                    of{" "}
                    {formatNumber(
                      totalUniqueMenuItems,
                    )}
                  </small>
                </div>
              </div>
            </div>
          </article>
        )}
      </section>

      {/* ===================================================
          EXECUTIVE INSIGHT
      =================================================== */}

      <section className="kitchen-insight-banner">
        <div className="kitchen-insight-banner__icon">
          <ChefHat size={26} />
        </div>

        <div>
          <p className="kitchen-eyebrow">
            Executive insight
          </p>

          <h2>
            Kitchen generated{" "}
            {formatCompactNaira(
              kitchenRevenue,
            )}{" "}
            during{" "}
            {selectedPeriod?.label ??
              "the selected period"}.
          </h2>

          <p>
            {mostSoldItem
              ? `${mostSoldItem.menuItem} was the most sold menu item with ${formatNumber(
                  mostSoldItem.quantitySold,
                )} units recorded. `
              : ""}

            {highestRevenueItem
              ? `${highestRevenueItem.menuItem} generated the highest menu-item revenue at ${formatNaira(
                  highestRevenueItem.revenue,
                )}. `
              : ""}

            Kitchen contributed{" "}
            {formatPercent(
              kitchenContribution,
            )}{" "}
            of total hotel revenue
            across{" "}
            {formatNumber(
              totalUniqueMenuItems,
            )}{" "}
            unique recorded menu
            descriptions.
          </p>
        </div>
      </section>
    </main>
  );
}