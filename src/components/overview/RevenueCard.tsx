import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceDot,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { formatDayMonth } from "../../lib/dates";
import { formatNaira } from "../../lib/format";
import {
  SERIES_LABEL,
  describeChart,
  formatAxisNaira,
  seriesValue,
  type DayPoint,
  type OverviewModel,
  type SeriesKey,
} from "../../lib/overview";
import { hasIntroPlayed, motionAllowed } from "../../lib/motion";
import { usePageState } from "../../hooks/usePageState";
import { useTextScale } from "../../textScale";
import {
  CHART_COLORS,
  activeDot,
  axisTick,
  gridProps,
} from "../page/chartTheme";
import { useYearToDate } from "../page/useYearToDate";
import { sinceLabel, yearToDateNote } from "../../lib/yearToDate";
import CountUp from "./CountUp";

const SERIES_ORDER: SeriesKey[] = ["total", "lodging", "food"];

type ChartPoint = {
  label: string;
  value: number;
  day: DayPoint | null;
};

type TooltipProps = {
  active?: boolean;
  payload?: ReadonlyArray<{ payload?: ChartPoint }>;
};

/** Dark ink tooltip: date, amount and a "Full house" tag. */
function RevenueTooltip({ active, payload }: TooltipProps) {
  const point = payload?.[0]?.payload;

  if (!active || !point) {
    return null;
  }

  return (
    <div className="chart-tip" role="status">
      <span className="chart-tip__date">
        {point.day ? formatDayMonth(point.day.ymd) : point.label}
      </span>

      <span className="chart-tip__value">{formatNaira(point.value)}</span>

      {point.day?.fullHouse && <span className="tag">Full house</span>}
    </div>
  );
}

type RevenueCardProps = {
  model: OverviewModel;
};

export default function RevenueCard({ model }: RevenueCardProps) {
  const [series, setSeries] = usePageState<SeriesKey>(
    "overview.series",
    "total",
  );
  const yearToDate = useYearToDate();
  const textScale = useTextScale();
  const [drawIn] = useState(
    () => motionAllowed() && !hasIntroPlayed(),
  );

  const chartRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const { daily } = model;
  const hasDaily = daily !== null;

  const points: ChartPoint[] = daily
    ? daily.map((day) => ({
        label: day.label,
        value: seriesValue(day, series),
        day,
      }))
    : model.monthly.map((item) => ({
        label: item.label,
        value: item.value,
        day: null,
      }));

  let peak: ChartPoint | null = null;

  for (const point of points) {
    if (point.value > 0 && (!peak || point.value > peak.value)) {
      peak = point;
    }
  }

  // Line draw-in on the first load: measure the path, then let CSS animate
  // stroke-dashoffset. Falls back to a plain line if nothing is found.
  useEffect(() => {
    const element = chartRef.current;

    if (!drawIn || !element) {
      return;
    }

    let frame = 0;
    let tries = 0;
    let timer = 0;

    const measure = () => {
      const path = element.querySelector<SVGPathElement>(
        ".recharts-area-curve",
      );
      const length = path?.getTotalLength() ?? 0;

      if (path && length > 0) {
        element.style.setProperty("--len", String(Math.ceil(length) + 2));
        element.dataset.draw = "on";

        timer = window.setTimeout(() => {
          element.dataset.draw = "done";
        }, 1500);

        return;
      }

      tries += 1;

      if (tries < 90) {
        frame = requestAnimationFrame(measure);
      } else {
        // Could not measure: show the plain line.
        element.dataset.draw = "done";
      }
    };

    frame = requestAnimationFrame(measure);

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, [drawIn]);

  function onTabKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const index = SERIES_ORDER.indexOf(series);
    const count = SERIES_ORDER.length;

    let next: number;

    if (event.key === "ArrowRight") {
      next = (index + 1) % count;
    } else if (event.key === "ArrowLeft") {
      next = (index - 1 + count) % count;
    } else {
      return;
    }

    event.preventDefault();
    setSeries(SERIES_ORDER[next]);
    tabRefs.current[SERIES_ORDER[next]]?.focus();
  }

  const chartLabel = hasDaily
    ? describeChart(
        points
          .filter((point) => point.day)
          .map((point) => ({
            day: point.day as DayPoint,
            value: point.value,
          })),
        SERIES_LABEL[series],
        model.period,
      )
    : "Monthly revenue this year";

  return (
    <section className="ov-card rev-card" aria-labelledby="rev-title">
      <div className="rev-card__head">
        <h2 className="ov-label" id="rev-title">
          Total revenue
        </h2>

        {hasDaily && (
          <div
            className="seg"
            role="tablist"
            aria-label="Revenue chart"
          >
            {SERIES_ORDER.map((key) => (
              <button
                key={key}
                ref={(element) => {
                  tabRefs.current[key] = element;
                }}
                type="button"
                role="tab"
                id={`rev-tab-${key}`}
                aria-selected={series === key}
                aria-controls="rev-panel"
                tabIndex={series === key ? 0 : -1}
                className={series === key ? "seg__tab is-active" : "seg__tab"}
                onClick={() => setSeries(key)}
                onKeyDown={onTabKeyDown}
              >
                {SERIES_LABEL[key]}
              </button>
            ))}
          </div>
        )}
      </div>

      <p className="rev-card__total">
        <CountUp value={model.total} format={formatNaira} />
      </p>

      <p className="rev-card__split">
        <span>{formatNaira(model.lodging)} lodging</span>
        <span className="rev-card__dot" aria-hidden="true"> · </span>
        <span>{formatNaira(model.food)} food &amp; drink</span>
        {model.showSpa && (
          <>
            <span className="rev-card__dot" aria-hidden="true"> · </span>
            <span>{formatNaira(model.spa)} spa</span>
          </>
        )}
      </p>

      {yearToDate?.total && (
        <p className="rev-card__ytd">
          <span>
            {sinceLabel(yearToDate.year)}:{" "}
            <strong>{formatNaira(yearToDate.total.amount)}</strong>
          </span>

          {yearToDateNote(yearToDate.total, yearToDate.year) && (
            <small>{yearToDateNote(yearToDate.total, yearToDate.year)}</small>
          )}
        </p>
      )}

      {!hasDaily && points.length > 0 && (
        <p className="rev-card__note">Monthly revenue this year</p>
      )}

      <div
        className="rev-chart"
        id="rev-panel"
        role={hasDaily ? "tabpanel" : undefined}
        aria-labelledby={hasDaily ? `rev-tab-${series}` : undefined}
      >
        <div
          className="rev-chart__plot"
          ref={chartRef}
          data-draw={drawIn ? "pending" : undefined}
          role="img"
          aria-label={chartLabel}
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              key={series}
              data={points}
              margin={{ top: 12, right: 8, bottom: 0, left: 0 }}
            >
              <defs>
                <linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={CHART_COLORS.sage} stopOpacity={0.28} />
                  <stop offset="100%" stopColor={CHART_COLORS.sage} stopOpacity={0.02} />
                </linearGradient>
              </defs>

              <CartesianGrid
                vertical={false}
                {...gridProps}
              />

              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                interval="preserveStartEnd"
                minTickGap={18}
                tickMargin={8}
                tick={axisTick}
              />

              <YAxis
                width={46 * textScale}
                tickLine={false}
                axisLine={false}
                tickCount={4}
                tickFormatter={formatAxisNaira}
                tick={axisTick}
                domain={[0, "auto"]}
              />

              <Tooltip
                cursor={{ stroke: CHART_COLORS.sage, strokeDasharray: "3 4" }}
                content={<RevenueTooltip />}
                isAnimationActive={false}
              />

              <Area
                type="monotone"
                dataKey="value"
                stroke={CHART_COLORS.sage}
                strokeWidth={2.5}
                fill="url(#revFill)"
                dot={false}
                activeDot={activeDot}
                isAnimationActive={false}
              />

              {peak && hasDaily && (
                <ReferenceDot
                  x={peak.label}
                  y={peak.value}
                  r={4}
                  fill={CHART_COLORS.sage}
                  stroke={CHART_COLORS.card}
                  strokeWidth={2}
                />
              )}
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
}
