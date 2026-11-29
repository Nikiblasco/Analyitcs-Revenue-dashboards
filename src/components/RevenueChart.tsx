import { useMemo } from "react";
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

function formatNaira(
  value: number
): string {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatAxisValue(
  value: number
): string {
  if (value >= 1_000_000_000) {
    return `₦${(
      value / 1_000_000_000
    ).toFixed(1)}B`;
  }

  if (value >= 1_000_000) {
    return `₦${(
      value / 1_000_000
    ).toFixed(1)}M`;
  }

  if (value >= 1_000) {
    return `₦${(
      value / 1_000
    ).toFixed(0)}K`;
  }

  return `₦${value}`;
}

export default function RevenueChart() {
  const currentYear =
    new Date().getFullYear();

  const {
    monthlyRevenue,
    isLoading,
    error,
  } = useAnalytics();

  const chartData = useMemo(() => {
    if (monthlyRevenue.length > 0) {
      return monthlyRevenue;
    }

    return MONTH_NAMES.map(
      (month) => ({
        month,
        revenue: 0,
      })
    );
  }, [monthlyRevenue]);

  const yearlyRevenue = useMemo(() => {
    return chartData.reduce(
      (total, month) =>
        total + month.revenue,
      0
    );
  }, [chartData]);

  return (
    <section className="chart-card">
      <div className="chart-header">
        <div>
          <p className="chart-label">
            PERFORMANCE
          </p>

          <h2>Monthly Revenue</h2>

          {!isLoading && !error && (
            <p className="chart-summary">
              Year total:{" "}
              {formatNaira(yearlyRevenue)}
            </p>
          )}

          {isLoading && (
            <p className="chart-summary">
              Loading revenue data...
            </p>
          )}

          {error && (
            <p className="chart-summary chart-error">
              {error}
            </p>
          )}
        </div>

        <span>{currentYear}</span>
      </div>

      <div className="chart-container">
        <ResponsiveContainer
          width="100%"
          height="100%"
        >
          <AreaChart
            data={chartData}
            margin={{
              top: 10,
              right: 10,
              left: 0,
              bottom: 0,
            }}
          >
            <CartesianGrid
              strokeDasharray="4 4"
              vertical={false}
            />

            <XAxis
              dataKey="month"
              tickLine={false}
              axisLine={false}
            />

            <YAxis
              tickFormatter={
                formatAxisValue
              }
              tickLine={false}
              axisLine={false}
              width={72}
            />

            <Tooltip
              formatter={(value) => [
                formatNaira(
                  Number(value)
                ),
                "Revenue",
              ]}
              labelFormatter={(label) =>
                `${label} ${currentYear}`
              }
            />

            <Area
              type="monotone"
              dataKey="revenue"
              name="Revenue"
              stroke="var(--accent)"
              fill="rgba(79, 140, 255, 0.18)"
              strokeWidth={3}
              connectNulls
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}