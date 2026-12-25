import {
  Beer,
  CircleDollarSign,
  GlassWater,
  ReceiptText,
  RefreshCw,
  Sparkles,
  TrendingUp,
  Wine,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import RankingDonut from "../components/page/RankingDonut";
import YearToDateCard from "../components/page/YearToDateCard";
import { useYearToDate } from "../components/page/useYearToDate";
import PageHeader from "../components/page/PageHeader";
import PageSkeleton from "../components/page/PageSkeleton";
import PeriodSelect from "../components/page/PeriodSelect";
import {
  CHART_COLORS,
  activeDot,
  axisTick,
  gridProps,
  inkTooltip,
} from "../components/page/chartTheme";
import LongName from "../components/LongName";
import TrendBadge from "../components/TrendBadge";
import { useAnalytics } from "../context/AnalyticsContext";
import { usePageState } from "../hooks/usePageState";
import { NOT_AVAILABLE, periodOptions } from "../lib/periods";
import { useTextScale } from "../textScale";
import {
  calculatePercentageChange,
  formatCompactNaira,
  formatNaira,
  formatNumber,
  formatPercent,
} from "../lib/format";


export default function Bar() {
const {
  currentPeriod,
  previousPeriod,
  reportPeriods,
  isLoading,
  isRefreshing,
  error,
  refreshAnalytics,
} = useAnalytics();

const [
  selectedPeriodStart,
  setSelectedPeriodStart,
] = usePageState("bar.period", "");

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

  const donutItems = (
    drinkStats.length > 0
      ? drinkStats
      : barAnalytics?.topRevenueDrinks ?? []
  ).map((drink) => ({
    name: drink.drinkName,
    value: drink.revenue,
  }));

  const yearToDate = useYearToDate();

  const textScale = useTextScale();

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
    comparisonPeriod &&
    calculatePercentageChange(
      barRevenue,
      previousBarRevenue,
    );

  const salesChange =
    comparisonPeriod &&
    calculatePercentageChange(
      totalSales,
      previousTotalSales,
    );

  const drinksChange =
    comparisonPeriod &&
    calculatePercentageChange(
      totalDrinksSold,
      previousDrinksSold,
    );

  const averageSaleChange =
    comparisonPeriod &&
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
      <PageSkeleton
        pageClass="bar-page"
        title="Bar Analytics"
        description="Loading drink sales and Bar performance data."
      />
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
      <PageHeader
        title="Bar Analytics"
        description="Track drink revenue, recorded sales, quantities sold and Bar performance from one live dashboard."
        period={selectedPeriod?.label}
      >
        <PeriodSelect
          value={selectedPeriod?.start ?? ""}
          onChange={setSelectedPeriodStart}
          options={periodOptions(reportPeriods, selectedPeriod)}
          ariaLabel="Select Bar reporting period"
        />

        <button
          type="button"
          className="pg-btn"
          onClick={refreshAnalytics}
          aria-busy={isRefreshing}
          aria-label="Refresh Bar analytics"
        >
          <RefreshCw
            size={16}
            aria-hidden="true"
            className={isRefreshing ? "is-spinning" : ""}
          />
          Refresh
        </button>
      </PageHeader>


      <section
        className="bar-kpi-grid"
        aria-label="Bar key performance indicators"
      >
        <article className="bar-kpi-card bar-kpi-card--featured">
          <div className="bar-kpi-card__top">
            <span className="bar-kpi-card__icon">
              <CircleDollarSign size={21} />
            </span>

            <TrendBadge value={revenueChange} variant="bar" />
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
        </article>

        <article className="bar-kpi-card">
          <div className="bar-kpi-card__top">
            <span className="bar-kpi-card__icon">
              <ReceiptText size={21} />
            </span>

            <TrendBadge value={salesChange} variant="bar" />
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

            <TrendBadge value={drinksChange} variant="bar" />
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
              variant="bar"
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

      <YearToDateCard
        ytd={yearToDate}
        main={{
          label: "Bar revenue, year to date",
          figure: yearToDate?.bar ?? null,
        }}
      />

      <section
        className="contribution"
        aria-label="Bar contribution to hotel revenue"
      >
        <div className="contribution__head">
          <span>Bar contribution</span>
          <strong>{formatPercent(barContribution)}</strong>
        </div>

        <div className="contribution__bar" aria-hidden="true">
          <span
            style={{
              width: `${Math.min(barContribution, 100)}%`,
            }}
          />
        </div>

        <p>
          {formatCompactNaira(barRevenue)} of{" "}
          {formatCompactNaira(hotelRevenue)} total hotel revenue
        </p>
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
                  {comparisonPeriod
                    ? formatNaira(previousBarRevenue)
                    : NOT_AVAILABLE}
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

              <h3>
                <LongName name={drink.drinkName} />
              </h3>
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

{donutItems.length > 0 && (
  <section className="bar-drink-ranking">
    <div className="bar-section-heading">
      <div>
        <p className="bar-eyebrow">Revenue ranking</p>

        <h2>Revenue by drink</h2>

        <p>
          The top 6 drinks by revenue; every other drink is
          grouped as Other.
        </p>
      </div>

      <span className="icon-bubble" aria-hidden="true">
        <CircleDollarSign size={19} />
      </span>
    </div>

    <div className="rank-section">
      <RankingDonut
        items={donutItems}
        totalLabel="Bar revenue"
        subject="Bar revenue"
      />
    </div>
  </section>
)}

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
                stopColor={CHART_COLORS.sage}
                stopOpacity={0.28}
              />

              <stop
                offset="95%"
                stopColor={CHART_COLORS.sage}
                stopOpacity={0.02}
              />
            </linearGradient>
          </defs>

          <CartesianGrid
            {...gridProps}
            vertical={false}
          />

          <XAxis tick={axisTick}
            dataKey="date"
            tickLine={false}
            axisLine={false}
            minTickGap={18}
          />

          <YAxis tick={axisTick}
            tickLine={false}
            axisLine={false}
            width={68 * textScale}
            tickFormatter={(value) =>
              formatCompactNaira(
                Number(value),
              )
            }
          />

          <Tooltip
            {...inkTooltip}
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
            stroke={CHART_COLORS.sage}
            strokeWidth={3}
            fill="url(#barRevenueGradient)"
            activeDot={activeDot}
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
          <LongName name={highestRevenueDrink.drinkName} />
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
          <LongName name={mostSoldDrink.drinkName} />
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