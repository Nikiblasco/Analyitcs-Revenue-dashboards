import {
  BarChart3,
  BedDouble,
  ChefHat,
  CircleDollarSign,
  FileBarChart,
  FileSpreadsheet,
  GlassWater,
  Hotel,
  Percent,
  Printer,
  RefreshCw,
  Sparkles,
  TrendingDown,
  TrendingUp,
  WalletCards,
} from "lucide-react";
import { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import PageHeader from "../components/page/PageHeader";
import PageSkeleton from "../components/page/PageSkeleton";
import YearToDateCard from "../components/page/YearToDateCard";
import { useYearToDate } from "../components/page/useYearToDate";
import PeriodSelect from "../components/page/PeriodSelect";
import {
  CHART_COLORS,
  activeDot,
  axisTick,
  gridProps,
  inkTooltip,
} from "../components/page/chartTheme";
import { useAnalytics } from "../context/AnalyticsContext";
import { usePageState } from "../hooks/usePageState";
import { NOT_AVAILABLE, periodOptions } from "../lib/periods";
import { useTextScale } from "../textScale";
import { formatNaira, formatPercent, isLongAmount } from "../lib/format";
import { hasSpaData } from "../lib/spa";


type DepartmentRow = {
  name: string;
  revenue: number;
  percentage: number;
  previousRevenue: number;
  change: number | null;
};

function formatCompactNaira(value: number): string {
  if (value >= 1_000_000) {
    return `₦${(value / 1_000_000).toFixed(1)}M`;
  }

  if (value >= 1_000) {
    return `₦${(value / 1_000).toFixed(0)}K`;
  }

  return `₦${value.toFixed(0)}`;
}

function calculateChange(
  currentValue: number,
  previousValue: number,
): number | null {
  if (previousValue <= 0) {
    return null;
  }

  return (
    ((currentValue - previousValue) /
      previousValue) *
    100
  );
}

function escapeCsvValue(
  value: string | number,
): string {
  const text = String(value);

  if (
    text.includes(",") ||
    text.includes('"') ||
    text.includes("\n")
  ) {
    return `"${text.replace(/"/g, '""')}"`;
  }

  return text;
}

export default function Reports() {
const {
  currentPeriod,
  previousPeriod,
  reportPeriods,
  monthlyRevenue,
  monthlyLodgingRevenue,
  isLoading,
  yearStatus,
  isRefreshing,
  error,
  refreshAnalytics,
} = useAnalytics();

const yearToDate = useYearToDate();

const textScale = useTextScale();

const [
  selectedPeriodStart,
  setSelectedPeriodStart,
] = usePageState("reports.period", "");

const selectedReportPeriod =
  reportPeriods.find(
    (period) =>
      period.start === selectedPeriodStart,
  ) ??
  reportPeriods[0] ??
  currentPeriod;

const selectedPeriodIndex =
  reportPeriods.findIndex(
    (period) =>
      period.start ===
      selectedReportPeriod?.start,
  );

/*
 * Current month:
 * Month-to-date vs the previous month's month-to-date (same as Bar and
 * Kitchen). reportPeriods[1] is the FULL previous month, which would make
 * the comparison unfair.
 *
 * Historical month:
 * Full selected month vs full previous month.
 */
const comparisonPeriod =
  selectedReportPeriod?.start === currentPeriod?.start
    ? previousPeriod
    : selectedPeriodIndex >= 0
      ? reportPeriods[
          selectedPeriodIndex + 1
        ] ?? null
      : null;

  const data = selectedReportPeriod?.data;
  const comparisonData = comparisonPeriod?.data;

  const totalRevenue =
    data?.revenueSources?.total ??
    data?.totalRevenue ??
    0;

  const previousTotalRevenue =
    comparisonData?.revenueSources?.total ??
    comparisonData?.totalRevenue ??
    0;

  const lodgingRevenue =
    data?.revenueSources?.lodging ??
    data?.lodgingRevenue ??
    0;

  const kitchenRevenue =
    data?.kitchenAnalytics?.totalRevenue ??
    data?.revenueSources?.kitchen ??
    data?.kitchenRevenue ??
    0;

  const barRevenue =
    data?.barAnalytics?.totalRevenue ??
    data?.revenueSources?.bar ??
    data?.barRevenue ??
    0;

  const spaRevenue =
    data?.revenueSources?.spa ??
    data?.spaRevenue ??
    0;

  const previousLodgingRevenue =
    comparisonData?.revenueSources?.lodging ??
    comparisonData?.lodgingRevenue ??
    0;

  const previousKitchenRevenue =
    comparisonData?.kitchenAnalytics
      ?.totalRevenue ??
    comparisonData?.revenueSources?.kitchen ??
    comparisonData?.kitchenRevenue ??
    0;

  const previousBarRevenue =
    comparisonData?.barAnalytics?.totalRevenue ??
    comparisonData?.revenueSources?.bar ??
    comparisonData?.barRevenue ??
    0;

  const previousSpaRevenue =
    comparisonData?.revenueSources?.spa ??
    comparisonData?.spaRevenue ??
    0;

  const totalBookings =
    data?.totalBookings ?? 0;

  const occupancyRate =
    data?.occupancyRate ?? 0;

  const averageDailyRate =
    data?.averageDailyRate ?? 0;

  const revPAR = data?.revPAR ?? 0;

  const revenueChange = calculateChange(
    totalRevenue,
    previousTotalRevenue,
  );

  const allDepartmentRows =
    useMemo<DepartmentRow[]>(
      () => [
        {
          name: "Lodging",
          revenue: lodgingRevenue,
          percentage:
            totalRevenue > 0
              ? (lodgingRevenue / totalRevenue) *
                100
              : 0,
          previousRevenue:
            previousLodgingRevenue,
          change: calculateChange(
            lodgingRevenue,
            previousLodgingRevenue,
          ),
        },
        {
          name: "Kitchen",
          revenue: kitchenRevenue,
          percentage:
            totalRevenue > 0
              ? (kitchenRevenue / totalRevenue) *
                100
              : 0,
          previousRevenue:
            previousKitchenRevenue,
          change: calculateChange(
            kitchenRevenue,
            previousKitchenRevenue,
          ),
        },
        {
          name: "Bar",
          revenue: barRevenue,
          percentage:
            totalRevenue > 0
              ? (barRevenue / totalRevenue) *
                100
              : 0,
          previousRevenue:
            previousBarRevenue,
          change: calculateChange(
            barRevenue,
            previousBarRevenue,
          ),
        },
        {
          name: "Spa",
          revenue: spaRevenue,
          percentage:
            totalRevenue > 0
              ? (spaRevenue / totalRevenue) *
                100
              : 0,
          previousRevenue:
            previousSpaRevenue,
          change: calculateChange(
            spaRevenue,
            previousSpaRevenue,
          ),
        },
      ],
      [
        lodgingRevenue,
        kitchenRevenue,
        barRevenue,
        spaRevenue,
        totalRevenue,
        previousLodgingRevenue,
        previousKitchenRevenue,
        previousBarRevenue,
        previousSpaRevenue,
      ],
    );

  /*
   * Spa is not connected to the server yet (spaRevenue is always 0), so its
   * row is left out of the table, chart and CSV until it has real figures.
   */
  const showSpa = hasSpaData(data, comparisonData);

  const departmentRows = useMemo(
    () =>
      allDepartmentRows.filter(
        (department) =>
          department.name !== "Spa" || showSpa,
      ),
    [allDepartmentRows, showSpa],
  );

  const departmentChartData =
    departmentRows.map((department) => ({
      department: department.name,
      revenue: department.revenue,
    }));

  const monthlyChartData = MONTH_NAMES.map(
    (month, index) => ({
      month,
      totalRevenue:
        monthlyRevenue[index]?.revenue ?? 0,
      lodgingRevenue:
        monthlyLodgingRevenue[index]
          ?.revenue ?? 0,
    }),
  );

  const strongestDepartment =
    [...departmentRows].sort(
      (a, b) => b.revenue - a.revenue,
    )[0];

  const mostBookedRoom =
    data?.roomStatsSummary?.mostBookedRoom;

  const reportSummary = useMemo(() => {
    const statements: string[] = [];

    if (revenueChange === null) {
      statements.push(
        `${formatNaira(
          totalRevenue,
        )} has been generated during the selected reporting period.`,
      );
    } else {
      statements.push(
        `Total revenue is ${Math.abs(
          revenueChange,
        ).toFixed(1)}% ${
          revenueChange >= 0 ? "higher" : "lower"
        } than the comparable period.`,
      );
    }

    if (
      strongestDepartment &&
      strongestDepartment.revenue > 0
    ) {
      statements.push(
        `${strongestDepartment.name} is the largest revenue contributor at ${formatPercent(
          strongestDepartment.percentage,
        )} of total revenue.`,
      );
    }

    if (mostBookedRoom?.roomType) {
      statements.push(
        `${mostBookedRoom.roomType} is the most frequently booked room type with ${mostBookedRoom.monthlyBookings.toLocaleString()} recorded bookings.`,
      );
    }

    if (occupancyRate > 0) {
      statements.push(
        `Occupancy currently stands at ${formatPercent(
          occupancyRate,
        )}, while ADR is ${formatNaira(
          averageDailyRate,
        )}.`,
      );
    }

    return statements;
  }, [
    totalRevenue,
    revenueChange,
    strongestDepartment,
    mostBookedRoom,
    occupancyRate,
    averageDailyRate,
  ]);

  function exportCsv() {
    const rows = [
      ["Luxarna Hotel & Spa"],
      ["Executive Business Report"],
      [
        "Reporting Period",
        selectedReportPeriod?.label ??
          "Unavailable",
      ],
      [],
      ["Metric", "Value"],
      ["Total Revenue", totalRevenue],
      ["Bookings", totalBookings],
      ["Occupancy Rate", occupancyRate],
      ["ADR", averageDailyRate],
      ["RevPAR", revPAR],
      [],
      [
        "Department",
        "Revenue",
        "Percentage of Total",
        "Change",
      ],
      ...departmentRows.map((department) => [
        department.name,
        department.revenue,
        department.percentage.toFixed(1),
        department.change === null
          ? "N/A"
          : department.change.toFixed(1),
      ]),
    ];

    const csv = rows
      .map((row) =>
        row
          .map((value) =>
            escapeCsvValue(value),
          )
          .join(","),
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);

    const link =
      document.createElement("a");

    link.href = url;
   link.download =
  `luxarna-report-${
    selectedReportPeriod?.start ??
    "report"
  }.csv`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  }

  function printReport() {
    window.print();
  }

  if (isLoading && !currentPeriod) {
    return (
      <PageSkeleton
        pageClass="reports-page"
        title="Business Reports"
        description="Loading the latest business analytics."
      />
    );
  }

  if (error && !currentPeriod) {
    return (
      <main className="reports-page">
        <section className="reports-state-card reports-state-card--error">
          <FileBarChart size={28} />
          <h2>Unable to load reports</h2>
          <p>{error}</p>

          <button
            type="button"
            onClick={refreshAnalytics}
          >
            <RefreshCw size={17} />
            Try again
          </button>
        </section>
      </main>
    );
  }

  const totalText = formatNaira(totalRevenue);

  return (
    <main className="reports-page">
      <PageHeader
        title="Business Reports"
        description="Review performance, compare departments and generate management-ready reports from live analytics."
        period={selectedReportPeriod?.label}
      >
        <PeriodSelect
          value={selectedReportPeriod?.start ?? ""}
          onChange={setSelectedPeriodStart}
          options={periodOptions(reportPeriods, selectedReportPeriod)}
          ariaLabel="Select reporting period"
        />

        <button
          type="button"
          className="pg-btn"
          onClick={refreshAnalytics}
          aria-busy={isRefreshing}
        >
          <RefreshCw
            size={16}
            aria-hidden="true"
            className={isRefreshing ? "is-spinning" : ""}
          />
          Refresh
        </button>

        <button
          type="button"
          className="pg-btn"
          onClick={exportCsv}
        >
          <FileSpreadsheet size={16} aria-hidden="true" />
          Export CSV
        </button>

        <button
          type="button"
          className="pg-btn pg-btn--primary"
          onClick={printReport}
        >
          <Printer size={16} aria-hidden="true" />
          Print / Save PDF
        </button>
      </PageHeader>

      <YearToDateCard
        ytd={yearToDate}
        className="ytd-card--reports"
        main={{
          label: "Total revenue since 1 Jan " + (yearToDate?.year ?? ""),
          figure: yearToDate?.total ?? null,
        }}
        parts={[
          { label: "Lodging", figure: yearToDate?.lodging ?? null },
          { label: "Kitchen", figure: yearToDate?.kitchen ?? null },
          { label: "Bar", figure: yearToDate?.bar ?? null },
        ]}
      />

      <section className="reports-kpi-grid">
        <article className="reports-kpi-card">
          <div className="reports-kpi-icon">
            <CircleDollarSign size={22} />
          </div>

          <div>
            <span>Total Revenue</span>
            <strong className={isLongAmount(totalText) ? "is-long" : undefined}>
              {totalText}
            </strong>

            <small
              className={
                revenueChange !== null &&
                revenueChange >= 0
                  ? "positive"
                  : "negative"
              }
            >
              {revenueChange === null ? (
                "No comparable revenue"
              ) : (
                <>
                  {revenueChange >= 0 ? (
                    <TrendingUp size={14} />
                  ) : (
                    <TrendingDown size={14} />
                  )}

                  {Math.abs(
                    revenueChange,
                  ).toFixed(1)}
                  % versus comparison period
                </>
              )}
            </small>
          </div>
        </article>

        <article className="reports-kpi-card">
          <div className="reports-kpi-icon">
            <BedDouble size={22} />
          </div>

          <div>
            <span>Total Bookings</span>
            <strong>
              {totalBookings.toLocaleString()}
            </strong>
            <small>
              Recorded during this period
            </small>
          </div>
        </article>

        <article className="reports-kpi-card">
          <div className="reports-kpi-icon">
            <Percent size={22} />
          </div>

          <div>
            <span>Occupancy</span>
            <strong>
              {formatPercent(occupancyRate)}
            </strong>
            <small>
              Room inventory utilization
            </small>
          </div>
        </article>

        <article className="reports-kpi-card">
          <div className="reports-kpi-icon">
            <WalletCards size={22} />
          </div>

          <div>
            <span>ADR / RevPAR</span>
            <strong>
              {formatNaira(averageDailyRate)}
            </strong>
            <small>
              RevPAR: {formatNaira(revPAR)}
            </small>
          </div>
        </article>
      </section>

      <section className="reports-type-grid">
        <article className="report-type-card">
          <Hotel size={24} />
          <div>
            <span>Lodging Report</span>
            <strong>
              {formatNaira(lodgingRevenue)}
            </strong>
            <small>
              Rooms, occupancy and accommodation
              revenue
            </small>
          </div>
        </article>

        <article className="report-type-card">
          <ChefHat size={24} />
          <div>
            <span>Kitchen Report</span>
            <strong>
              {formatNaira(kitchenRevenue)}
            </strong>
            <small>
              Food sales and kitchen performance
            </small>
          </div>
        </article>

        <article className="report-type-card">
          <GlassWater size={24} />
          <div>
            <span>Bar Report</span>
            <strong>
              {formatNaira(barRevenue)}
            </strong>
            <small>
              Drink sales and bar performance
            </small>
          </div>
        </article>

        <article className="report-type-card">
          <BarChart3 size={24} />
          <div>
            <span>Business Summary</span>
            <strong className={isLongAmount(totalText) ? "is-long" : undefined}>
              {totalText}
            </strong>
            <small>
              Combined departmental performance
            </small>
          </div>
        </article>
      </section>

      <section className="reports-content-grid">
        <article className="reports-panel reports-panel--wide">
          <div className="reports-panel__header">
            <div>
              <span>Annual Performance</span>
              <h2>Monthly Revenue Trend</h2>
            </div>

            <div className="reports-chart-legend">
              <span>Total Revenue</span>
              <span>Lodging Revenue</span>
            </div>
          <span className="icon-bubble" aria-hidden="true">
              <TrendingUp size={19} />
            </span>
          </div>

          {yearStatus !== "ready" ? (
            <div className="reports-empty" role="status">
              <TrendingUp size={22} />
              <p>
                {yearStatus === "loading"
                  ? "Loading the monthly figures…"
                  : "The monthly figures could not be loaded."}
              </p>
            </div>
          ) : (
          <div className="reports-chart">
            <ResponsiveContainer
              width="100%"
              height="100%"
            >
              <LineChart
                data={monthlyChartData}
                margin={{
                  top: 15,
                  right: 10,
                  bottom: 0,
                  left: 0,
                }}
              >
                <CartesianGrid {...gridProps} vertical={false} />

                <XAxis tick={axisTick}
                  dataKey="month"
                  tickLine={false}
                  axisLine={false}
                />

                <YAxis tick={axisTick}
                  tickFormatter={
                    formatCompactNaira
                  }
                  tickLine={false}
                  axisLine={false}
                  width={68 * textScale}
                />

                <Tooltip {...inkTooltip}
  formatter={(value) => {
    const numericValue =
      typeof value === "number"
        ? value
        : Number(value ?? 0);

    return formatNaira(
      Number.isFinite(numericValue)
        ? numericValue
        : 0,
    );
  }}
/>
                <Legend />

                <Line
                  type="monotone"
                  dataKey="totalRevenue"
                  name="Total Revenue"
                  stroke={CHART_COLORS.sage}
                  strokeWidth={3}
                  dot={false}
                  activeDot={activeDot}
                />

                <Line
                  type="monotone"
                  dataKey="lodgingRevenue"
                  name="Lodging Revenue"
                  stroke={CHART_COLORS.terra}
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          )}
        </article>

        <article className="reports-panel">
          <div className="reports-panel__header">
            <div>
              <span>Revenue Mix</span>
              <h2>Department Breakdown</h2>
            </div>
          <span className="icon-bubble" aria-hidden="true">
              <BarChart3 size={19} />
            </span>
          </div>

          <div className="reports-chart reports-chart--small">
            <ResponsiveContainer
              width="100%"
              height="100%"
            >
              <BarChart
                data={departmentChartData}
              >
                <CartesianGrid {...gridProps} vertical={false} />

                <XAxis tick={axisTick}
                  dataKey="department"
                  tickLine={false}
                  axisLine={false}
                />

                <YAxis tick={axisTick}
                  tickFormatter={
                    formatCompactNaira
                  }
                  tickLine={false}
                  axisLine={false}
                  width={64 * textScale}
                />

                <Tooltip {...inkTooltip}
  formatter={(value) => {
    const numericValue =
      typeof value === "number"
        ? value
        : Number(value ?? 0);

    return formatNaira(
      Number.isFinite(numericValue)
        ? numericValue
        : 0,
    );
  }}
/>
                <Bar
                  dataKey="revenue"
                  name="Revenue"
                  fill={CHART_COLORS.sage}
                  radius={[8, 8, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>
      </section>

      <section className="reports-content-grid">
        <article className="reports-panel">
          <div className="reports-panel__header">
            <div>
              <span>Management Brief</span>
              <h2>Executive Summary</h2>
            </div>
          <span className="icon-bubble" aria-hidden="true">
              <Sparkles size={19} />
            </span>
          </div>

          <div className="reports-summary-list">
            {reportSummary.length > 0 ? (
              reportSummary.map(
                (statement, index) => (
                  <div
                    className="reports-summary-item"
                    key={statement}
                  >
                    <span>{index + 1}</span>
                    <p>{statement}</p>
                  </div>
                ),
              )
            ) : (
              <div className="reports-empty">
                <Sparkles size={22} />
                <p>
                  Executive insights will appear
                  when analytics are available.
                </p>
              </div>
            )}
          </div>
        </article>

        <article className="reports-panel reports-panel--wide">
          <div className="reports-panel__header">
            <div>
              <span>Department Comparison</span>
              <h2>Revenue Performance</h2>
            </div>
          <span className="icon-bubble" aria-hidden="true">
              <CircleDollarSign size={19} />
            </span>
          </div>

          <div className="reports-table-wrap">
            <table className="reports-table">
              <thead>
                <tr>
                  <th>Department</th>
                  <th>Revenue</th>
                  <th>Share</th>
                  <th>Previous</th>
                  <th>Trend</th>
                </tr>
              </thead>

              <tbody>
                {departmentRows.map(
                  (department) => (
                    <tr key={department.name}>
                      <td data-label="Department">
                        <strong>
                          {department.name}
                        </strong>
                      </td>

                      <td data-label="Revenue">
                        {formatNaira(
                          department.revenue,
                        )}
                      </td>

                      <td data-label="Share">
                        {formatPercent(
                          department.percentage,
                        )}
                      </td>

                      <td data-label="Previous">
                        {comparisonPeriod
                          ? formatNaira(department.previousRevenue)
                          : NOT_AVAILABLE}
                      </td>

                      <td data-label="Trend">
                        <span
                          className={
                            department.change ===
                            null
                              ? "neutral"
                              : department.change >= 0
                                ? "positive"
                                : "negative"
                          }
                        >
                          {department.change ===
                          null ? (
                            "No comparison"
                          ) : (
                            <>
                              {department.change >=
                              0 ? (
                                <TrendingUp
                                  size={14}
                                />
                              ) : (
                                <TrendingDown
                                  size={14}
                                />
                              )}

                              {Math.abs(
                                department.change,
                              ).toFixed(1)}
                              %
                            </>
                          )}
                        </span>
                      </td>
                    </tr>
                  ),
                )}
              </tbody>
            </table>
          </div>
        </article>
      </section>

      <section className="reports-panel">
        <div className="reports-panel__header">
          <div>
            <span>Room Operations</span>
            <h2>Room Performance Report</h2>
          </div>
        <span className="icon-bubble" aria-hidden="true">
              <BedDouble size={19} />
            </span>
          </div>

        <div className="reports-table-wrap">
          <table className="reports-table">
            <thead>
              <tr>
                <th>Room Type</th>
                <th>Rooms</th>
                <th>Bookings</th>
                <th>Revenue</th>
                <th>Room Nights</th>
                <th>Occupancy</th>
                <th>Nightly Rate</th>
              </tr>
            </thead>

            <tbody>
              {data?.roomStats &&
              data.roomStats.length > 0 ? (
                data.roomStats.map((room) => (
                  <tr key={room.roomType}>
                    <td data-label="Room type">
                      <strong>
                        {room.roomType}
                      </strong>
                    </td>

                    <td data-label="Rooms">{room.roomCount}</td>

                    <td data-label="Bookings">
                      {room.monthlyBookings}
                    </td>

                    <td data-label="Revenue">
                      {formatNaira(
                        room.monthlyRevenue,
                      )}
                    </td>

                    <td data-label="Room nights">
                      {room.monthlyRoomNights}
                    </td>

                    <td data-label="Occupancy">
                      {formatPercent(
                        room.monthlyOccupancyRate,
                      )}
                    </td>

                    <td data-label="Nightly rate">
                      {formatNaira(
                        room.nightlyRate,
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={7}
                    className="reports-table-empty"
                  >
                    Room performance data is not
                    available for this period.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];