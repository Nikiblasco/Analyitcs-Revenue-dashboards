import {
  ArrowDownRight,
  ArrowUpRight,
  Beer,
  CircleDollarSign,
  GlassWater,
  ReceiptText,
  RefreshCw,
  Sparkles,
  TrendingUp,
  Wine,
} from "lucide-react";
import { useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { useAnalytics } from "../context/AnalyticsContext";

function formatNaira(value: number): string {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatCompactNaira(value: number): string {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(value);
}

function formatPercent(value: number): string {
  return `${value.toFixed(1)}%`;
}

function calculatePercentageChange(
  currentValue: number,
  previousValue: number,
): number | null {
  if (previousValue <= 0) {
    return currentValue > 0 ? 100 : null;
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

function TrendBadge({ value }: TrendBadgeProps) {
  if (value === null) {
    return (
      <span className="bar-trend bar-trend--neutral">
        No comparison
      </span>
    );
  }

  const isPositive = value >= 0;

  return (
    <span
      className={`bar-trend ${
        isPositive
          ? "bar-trend--positive"
          : "bar-trend--negative"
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
export default function Bar() {
const {
  currentPeriod,
  previousPeriod,
  reportPeriods,
  isLoading,
  error,
  refreshAnalytics,
} = useAnalytics();

const [
  selectedPeriodStart,
  setSelectedPeriodStart,
] = useState("");

const selectedPeriod =
  reportPeriods.find(
    (period) =>
      period.start === selectedPeriodStart,
  ) ??
  reportPeriods[0] ??
  currentPeriod;

const selectedPeriodIndex =
  reportPeriods.findIndex(
    (period) =>
      period.start === selectedPeriod?.start,
  );

/*
 * Current month:
 * August MTD vs July MTD.
 *
 * Historical month:
 * Full selected month vs full previous month.
 */
const comparisonPeriod =
  selectedPeriod?.start === currentPeriod?.start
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

const barAnalytics =
  currentData?.barAnalytics;
  const drinkStats =
  barAnalytics?.drinkStats ?? [];

const highestRevenueDrink =
  barAnalytics?.highestRevenueDrink ?? null;

const mostSoldDrink =
  barAnalytics?.mostSoldDrink ?? null;

const highestRevenueDay =
  barAnalytics?.highestRevenueDay ?? null;

const busiestSalesDay =
  barAnalytics?.busiestSalesDay ?? null;

const dailyPerformance =
  barAnalytics?.dailyPerformance ?? [];

const dailyChartData =
  dailyPerformance.map((day) => ({
    date: new Date(
      `${day.date}T00:00:00`,
    ).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    }),

    revenue: day.revenue,
    drinksSold: day.drinksSold,
    sales: day.totalSales,
  }));

  const previousBarAnalytics =
    previousData?.barAnalytics;

  const barRevenue =
    barAnalytics?.totalRevenue ??
    currentData?.barRevenue ??
    currentData?.revenueSources?.bar ??
    0;

  const previousBarRevenue =
    previousBarAnalytics?.totalRevenue ??
    previousData?.barRevenue ??
    previousData?.revenueSources?.bar ??
    0;

  const totalSales =
    barAnalytics?.totalSales ?? 0;

  const previousTotalSales =
    previousBarAnalytics?.totalSales ?? 0;

  const totalDrinksSold =
    barAnalytics?.totalDrinksSold ?? 0;

  const previousDrinksSold =
    previousBarAnalytics?.totalDrinksSold ?? 0;

  const averageSaleValue =
    barAnalytics?.averageSaleValue ?? 0;

  const previousAverageSaleValue =
    previousBarAnalytics?.averageSaleValue ??
    0;

  const averageRevenuePerDrink =
    barAnalytics?.averageRevenuePerDrink ??
    (totalDrinksSold > 0
      ? barRevenue / totalDrinksSold
      : 0);

  const hotelRevenue =
    currentData?.revenueSources?.total ??
    currentData?.totalRevenue ??
    0;

  const barContribution =
    hotelRevenue > 0
      ? (barRevenue / hotelRevenue) * 100
      : 0;

  const revenueChange =
    calculatePercentageChange(
      barRevenue,
      previousBarRevenue,
    );

  const salesChange =
    calculatePercentageChange(
      totalSales,
      previousTotalSales,
    );

  const drinksChange =
    calculatePercentageChange(
      totalDrinksSold,
      previousDrinksSold,
    );

  const averageSaleChange =
    calculatePercentageChange(
      averageSaleValue,
      previousAverageSaleValue,
    );

  const averageDrinksPerSale =
    totalSales > 0
      ? totalDrinksSold / totalSales
      : 0;

  if (isLoading && !currentPeriod) {
    return (
      <main className="bar-page">
        <section className="bar-loading">
          <div className="bar-loading__spinner">
            <RefreshCw size={26} />
          </div>

          <div>
            <p className="bar-eyebrow">
              Bar analytics
            </p>

            <h1>Preparing Bar insights</h1>

            <p>
              Loading drink sales and Bar
              performance data.
            </p>
          </div>
        </section>
      </main>
    );
  }

  if (error && !currentPeriod) {
    return (
      <main className="bar-page">
        <section className="bar-error">
          <Wine size={32} />

          <div>
            <p className="bar-eyebrow">
              Bar analytics
            </p>

            <h1>Unable to load Bar data</h1>

            <p>{error}</p>
          </div>

          <button
            type="button"
            className="bar-button"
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
    <main className="bar-page">
      <section className="bar-hero">
        <div className="bar-hero__glow" />

        <div className="bar-hero__content">
          <div className="bar-hero__copy">
            <div className="bar-hero__label">
              <span className="bar-hero__label-icon">
                <Wine size={16} />
              </span>

              Premium Bar intelligence
            </div>

            <h1>
              Bar
              <span> Analytics</span>
            </h1>

            <p>
              Track drink revenue, recorded sales,
              quantities sold and Bar performance
              from one live dashboard.
            </p>
          </div>

          <div className="bar-hero__actions">
            <div className="bar-period">
  <span>Reporting period</span>

  <select
    value={
      selectedPeriod?.start ?? ""
    }
    onChange={(event) =>
      setSelectedPeriodStart(
        event.target.value,
      )
    }
    aria-label="Select Bar reporting period"
  >
    {reportPeriods.map((period) => (
      <option
        key={period.start}
        value={period.start}
      >
        {period.label}
      </option>
    ))}
  </select>
</div>
            
          

            <button
              type="button"
              className="bar-refresh-button"
              onClick={refreshAnalytics}
              aria-label="Refresh Bar analytics"
            >
              <RefreshCw
                size={18}
                className={
                  isLoading
                    ? "bar-refresh-button__icon--loading"
                    : ""
                }
              />

              Refresh
            </button>
          </div>
        </div>

        <div className="bar-hero__summary">
          <div>
            <span>Bar contribution</span>

            <strong>
              {formatPercent(barContribution)}
            </strong>
          </div>

          <div className="bar-hero__progress">
            <span
              style={{
                width: `${Math.min(
                  barContribution,
                  100,
                )}%`,
              }}
            />
          </div>

          <p>
            {formatCompactNaira(barRevenue)} of{" "}
            {formatCompactNaira(hotelRevenue)} total
            hotel revenue
          </p>
        </div>
      </section>

      {error && (
        <section className="bar-inline-alert">
          <span>
            Some analytics may be temporarily
            outdated.
          </span>

          <button
            type="button"
            onClick={refreshAnalytics}
          >
            Retry
          </button>
        </section>
      )}

      <section
        className="bar-kpi-grid"
        aria-label="Bar key performance indicators"
      >
        <article className="bar-kpi-card bar-kpi-card--featured">
          <div className="bar-kpi-card__top">
            <span className="bar-kpi-card__icon">
              <CircleDollarSign size={21} />
            </span>

            <TrendBadge value={revenueChange} />
          </div>

          <div className="bar-kpi-card__content">
            <p>Bar revenue</p>

            <h2>
              {formatCompactNaira(barRevenue)}
            </h2>

            <span>
              {formatNaira(barRevenue)} recorded
              this period
            </span>
          </div>

          <div className="bar-kpi-card__decoration">
            <TrendingUp size={90} />
          </div>
        </article>

        <article className="bar-kpi-card">
          <div className="bar-kpi-card__top">
            <span className="bar-kpi-card__icon">
              <ReceiptText size={21} />
            </span>

            <TrendBadge value={salesChange} />
          </div>

          <div className="bar-kpi-card__content">
            <p>Recorded sales</p>

            <h2>{formatNumber(totalSales)}</h2>

            <span>
              Individual Bar sales entries
            </span>
          </div>
        </article>

        <article className="bar-kpi-card">
          <div className="bar-kpi-card__top">
            <span className="bar-kpi-card__icon">
              <Beer size={21} />
            </span>

            <TrendBadge value={drinksChange} />
          </div>

          <div className="bar-kpi-card__content">
            <p>Drinks sold</p>

            <h2>
              {formatNumber(totalDrinksSold)}
            </h2>

            <span>
              Total drink quantity recorded this
              period
            </span>
          </div>
        </article>

        <article className="bar-kpi-card">
          <div className="bar-kpi-card__top">
            <span className="bar-kpi-card__icon">
              <GlassWater size={21} />
            </span>

            <TrendBadge
              value={averageSaleChange}
            />
          </div>

          <div className="bar-kpi-card__content">
            <p>Average sale value</p>

            <h2>
              {formatCompactNaira(
                averageSaleValue,
              )}
            </h2>

            <span>
              Average revenue per recorded sale
            </span>
          </div>
        </article>
      </section>

      <section className="bar-overview-grid">
        <article className="bar-panel bar-performance-panel">
          <div className="bar-panel__header">
            <div>
              <p className="bar-eyebrow">
                Performance pulse
              </p>

              <h2>Bar sales overview</h2>

              <p>
                A clear view of the department’s
                revenue and drink sales
                performance.
              </p>
            </div>

            <span className="bar-panel__icon">
              <Wine size={22} />
            </span>
          </div>

          <div className="bar-performance-list">
            <div className="bar-performance-row">
              <div>
                <span>Bar revenue</span>

                <strong>
                  {formatNaira(barRevenue)}
                </strong>
              </div>

              <div className="bar-performance-row__comparison">
                <span>Previous period</span>

                <strong>
                  {formatNaira(
                    previousBarRevenue,
                  )}
                </strong>
              </div>
            </div>

            <div className="bar-performance-row">
              <div>
                <span>Hotel revenue share</span>

                <strong>
                  {formatPercent(
                    barContribution,
                  )}
                </strong>
              </div>

              <div className="bar-performance-row__bar">
                <span
                  style={{
                    width: `${Math.min(
                      barContribution,
                      100,
                    )}%`,
                  }}
                />
              </div>
            </div>

            <div className="bar-performance-row">
              <div>
                <span>
                  Average drinks per sale
                </span>

                <strong>
                  {averageDrinksPerSale.toFixed(1)}
                </strong>
              </div>

              <div className="bar-performance-row__comparison">
                <span>Revenue per drink</span>

                <strong>
                  {formatNaira(
                    averageRevenuePerDrink,
                  )}
                </strong>
              </div>
            </div>
          </div>
        </article>

        <article className="bar-panel bar-efficiency-panel">
          <div className="bar-panel__header">
            <div>
              <p className="bar-eyebrow">
                Sales efficiency
              </p>

              <h2>Bar performance snapshot</h2>
            </div>

            <span className="bar-panel__icon">
              <Sparkles size={22} />
            </span>
          </div>

          <div className="bar-efficiency-score">
            <div className="bar-efficiency-score__ring">
              <span>
                {formatPercent(
                  barContribution,
                )}
              </span>
            </div>

            <div>
              <strong>
                Revenue contribution
              </strong>

              <p>
                The percentage of total hotel
                revenue generated by Bar drink
                sales.
              </p>
            </div>
          </div>

          <div className="bar-efficiency-stats">
            <div>
              <span>Sales entries</span>

              <strong>
                {formatNumber(totalSales)}
              </strong>
            </div>

            <div>
              <span>Drinks per sale</span>

              <strong>
                {averageDrinksPerSale.toFixed(1)}
              </strong>
            </div>

            <div>
              <span>Average ticket</span>

              <strong>
                {formatCompactNaira(
                  averageSaleValue,
                )}
              </strong>
            </div>
          </div>
        </article>
      </section>
    <section className="bar-drink-intelligence">
  <div className="bar-section-heading">
    <div>
      <p className="bar-eyebrow">
        Drink intelligence
      </p>

      <h2>Individual drink performance</h2>

      <p>
        Live performance statistics for every drink
        recorded during this reporting period.
      </p>
    </div>

    <span className="bar-panel__icon">
      <GlassWater size={22} />
    </span>
  </div>

  {drinkStats.length > 0 ? (
    <div className="bar-drink-grid">
      {drinkStats.map((drink) => (
        <article
          className="bar-drink-card"
          key={drink.drinkName}
        >
          <div className="bar-drink-card__header">
            <div>
              <span className="bar-drink-card__label">
                Drink
              </span>

              <h3>{drink.drinkName}</h3>
            </div>

            <span className="bar-drink-card__share">
              {formatPercent(drink.revenueShare)}
            </span>
          </div>

          <div className="bar-drink-card__revenue">
            <span>Revenue</span>

            <strong>
              {formatNaira(drink.revenue)}
            </strong>
          </div>

          <div className="bar-drink-card__stats">
            <div>
              <span>Drinks sold</span>

              <strong>
                {formatNumber(
                  drink.quantitySold,
                )}
              </strong>
            </div>

            <div>
              <span>Sales entries</span>

              <strong>
                {formatNumber(
                  drink.totalSales,
                )}
              </strong>
            </div>

            <div>
              <span>Avg / drink</span>

              <strong>
                {formatNaira(
                  drink.averageRevenuePerDrink,
                )}
              </strong>
            </div>

            <div>
              <span>Avg sale</span>

              <strong>
                {formatNaira(
                  drink.averageSaleValue,
                )}
              </strong>
            </div>
          </div>

          <div className="bar-drink-card__contribution">
            <div>
              <span>
                Bar revenue contribution
              </span>

              <strong>
                {formatPercent(
                  drink.revenueShare,
                )}
              </strong>
            </div>

            <div className="bar-drink-card__progress">
              <span
                style={{
                  width: `${Math.min(
                    drink.revenueShare,
                    100,
                  )}%`,
                }}
              />
            </div>
          </div>
        </article>
      ))}
    </div>
  ) : (
    <div className="bar-drink-empty">
      <GlassWater size={28} />

      <h3>No drink records yet</h3>

      <p>
        Individual drink analytics will appear
        once Bar sales are recorded for this period.
      </p>
    </div>
  )}
</section>

<section className="bar-daily-trend">
  <div className="bar-section-heading">
    <div>
      <p className="bar-eyebrow">
        Daily performance
      </p>

      <h2>Bar revenue trend</h2>

      <p>
        Daily Bar revenue throughout{" "}
        {selectedPeriod?.label ??
          "the selected reporting period"}.
      </p>
    </div>

    <span className="bar-panel__icon">
      <TrendingUp size={22} />
    </span>
  </div>

  {dailyChartData.length > 0 ? (
    <div className="bar-daily-chart">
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
              id="barRevenueGradient"
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop
                offset="5%"
                stopColor="#f43f5e"
                stopOpacity={0.38}
              />

              <stop
                offset="95%"
                stopColor="#f43f5e"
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
            tickFormatter={(value) =>
              formatCompactNaira(
                Number(value),
              )
            }
          />

          <Tooltip
            contentStyle={{
              background:
                "rgba(29, 7, 14, 0.96)",
              border:
                "1px solid rgba(244, 63, 94, 0.2)",
              borderRadius: "14px",
              boxShadow:
                "0 18px 40px rgba(0,0,0,0.35)",
            }}
            labelStyle={{
              color: "#fff1f2",
            }}
            formatter={(value, name) => {
              const numericValue =
                typeof value === "number"
                  ? value
                  : Number(value ?? 0);

              if (name === "revenue") {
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
            name="revenue"
            stroke="#fb7185"
            strokeWidth={3}
            fill="url(#barRevenueGradient)"
            activeDot={{
              r: 6,
              strokeWidth: 2,
            }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  ) : (
    <div className="bar-drink-empty">
      <TrendingUp size={28} />

      <h3>No daily sales data</h3>

      <p>
        The daily revenue chart will appear
        when Bar sales exist for this period.
      </p>
    </div>
  )}
</section>

<section className="bar-drink-leaders-grid">
  <article className="bar-panel">
    <div className="bar-panel__header">
      <div>
        <p className="bar-eyebrow">
          Revenue leader
        </p>

        <h2>Highest revenue drink</h2>
      </div>

      <span className="bar-panel__icon">
        <CircleDollarSign size={22} />
      </span>
    </div>

    {highestRevenueDrink ? (
      <div className="bar-leader-card">
        <strong>
          {highestRevenueDrink.drinkName}
        </strong>

        <span>
          {formatNaira(
            highestRevenueDrink.revenue,
          )}
        </span>

        <p>
          {formatPercent(
            highestRevenueDrink.revenueShare,
          )}{" "}
          of Bar revenue
        </p>
      </div>
    ) : (
      <p className="bar-empty-copy">
        No revenue leader available yet.
      </p>
    )}
  </article>

  <article className="bar-panel">
    <div className="bar-panel__header">
      <div>
        <p className="bar-eyebrow">
          Volume leader
        </p>

        <h2>Most sold drink</h2>
      </div>

      <span className="bar-panel__icon">
        <Beer size={22} />
      </span>
    </div>

    {mostSoldDrink ? (
      <div className="bar-leader-card">
        <strong>
          {mostSoldDrink.drinkName}
        </strong>

        <span>
          {formatNumber(
            mostSoldDrink.quantitySold,
          )}{" "}
          sold
        </span>

        <p>
          {formatNaira(
            mostSoldDrink.revenue,
          )}{" "}
          revenue
        </p>
      </div>
    ) : (
      <p className="bar-empty-copy">
        No sales leader available yet.
      </p>
    )}
  </article>

  <article className="bar-panel">
    <div className="bar-panel__header">
      <div>
        <p className="bar-eyebrow">
          Best trading day
        </p>

        <h2>Highest revenue day</h2>
      </div>

      <span className="bar-panel__icon">
        <TrendingUp size={22} />
      </span>
    </div>

    {highestRevenueDay ? (
      <div className="bar-leader-card">
        <strong>
          {highestRevenueDay.date}
        </strong>

        <span>
          {formatNaira(
            highestRevenueDay.revenue,
          )}
        </span>

        <p>
          {formatNumber(
            highestRevenueDay.drinksSold,
          )}{" "}
          drinks sold
        </p>
      </div>
    ) : (
      <p className="bar-empty-copy">
        No daily performance yet.
      </p>
    )}
  </article>

  <article className="bar-panel">
    <div className="bar-panel__header">
      <div>
        <p className="bar-eyebrow">
          Busiest day
        </p>

        <h2>Most recorded sales</h2>
      </div>

      <span className="bar-panel__icon">
        <ReceiptText size={22} />
      </span>
    </div>

    {busiestSalesDay ? (
      <div className="bar-leader-card">
        <strong>
          {busiestSalesDay.date}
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
      <p className="bar-empty-copy">
        No daily sales data yet.
      </p>
    )}
  </article>
</section>

      <section className="bar-insight-banner">
        <div className="bar-insight-banner__icon">
          <Wine size={26} />
        </div>

        <div>
          <p className="bar-eyebrow">
            Executive insight
          </p>

          <h2>
            Bar generated{" "}
            {formatCompactNaira(barRevenue)}{" "}
            during{" "}
            {selectedPeriod?.label ??
  "the selected period"}
          </h2>

          <p>
            This represents{" "}
            {formatPercent(barContribution)} of
            total hotel revenue, with{" "}
            {formatNumber(totalDrinksSold)} drinks
            sold and an average recorded sale of{" "}
            {formatNaira(averageSaleValue)}.
          </p>
        </div>
      </section>
    </main>
  );
}