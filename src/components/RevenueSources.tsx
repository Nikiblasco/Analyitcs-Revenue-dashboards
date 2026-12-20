import { useMemo } from "react";
import {
  BedDouble,
  ChefHat,
  GlassWater,
  Sparkles,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";

import { useAnalytics } from "../context/AnalyticsContext";
import { hasSpaData } from "../lib/spa";

type RevenueSourcesData = {
  lodging?: number;
  kitchen?: number;
  bar?: number;
  spa?: number;
  total?: number;
};

type AnalyticsData = {
  totalRevenue?: number;

  lodgingRevenue?: number;
  kitchenRevenue?: number;
  barRevenue?: number;
  spaRevenue?: number;

  revenueSources?: RevenueSourcesData;
};

type RevenueSource = {
  name: string;
  amount: number;
  percentage: number;
  icon: LucideIcon;
};

function toNumber(value: unknown): number {
  const number = Number(value);

  return Number.isFinite(number)
    ? Math.max(0, number)
    : 0;
}

function formatNaira(value: number): string {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
    notation:
      value >= 1_000_000
        ? "compact"
        : "standard",
  }).format(value);
}

function getRevenueSources(
  data: AnalyticsData
): Required<RevenueSourcesData> {
  const lodging = toNumber(
    data.revenueSources?.lodging ??
      data.lodgingRevenue
  );

  const kitchen = toNumber(
    data.revenueSources?.kitchen ??
      data.kitchenRevenue
  );

  const bar = toNumber(
    data.revenueSources?.bar ??
      data.barRevenue
  );

  const spa = toNumber(
    data.revenueSources?.spa ??
      data.spaRevenue
  );

  const calculatedTotal =
    lodging + kitchen + bar + spa;

  const reportedTotal = toNumber(
    data.revenueSources?.total ??
      data.totalRevenue
  );

  return {
    lodging,
    kitchen,
    bar,
    spa,
    total:
      reportedTotal > 0
        ? reportedTotal
        : calculatedTotal,
  };
}

export default function RevenueSources() {
  const {
    currentPeriod,
    previousPeriod,
    isLoading,
    error,
  } = useAnalytics();

  /* Spa is hidden until there is real spa revenue (see lib/spa.ts). */
  const showSpa = hasSpaData(
    currentPeriod?.data,
    previousPeriod?.data,
  );

  const revenueSources = useMemo(() => {
    if (!currentPeriod) {
      return null;
    }

    return getRevenueSources(
      currentPeriod.data as AnalyticsData
    );
  }, [currentPeriod]);

  const sources = useMemo<RevenueSource[]>(() => {
    if (!revenueSources) {
      return [];
    }

    const total = revenueSources.total;

    const createSource = (
      name: string,
      amount: number,
      icon: LucideIcon
    ): RevenueSource => ({
      name,
      amount,
      percentage:
        total > 0
          ? (amount / total) * 100
          : 0,
      icon,
    });

    const allSources = [
      createSource(
        "Lodging",
        revenueSources.lodging,
        BedDouble
      ),
      createSource(
        "Kitchen",
        revenueSources.kitchen,
        ChefHat
      ),
      createSource(
        "Bar",
        revenueSources.bar,
        GlassWater
      ),
      createSource(
        "Spa",
        revenueSources.spa,
        Sparkles
      ),
    ];

    return allSources.filter(
      (source) =>
        source.name !== "Spa" || showSpa
    );
  }, [revenueSources, showSpa]);

  const largestContributor = useMemo(() => {
    const activeSources = sources.filter(
      (source) => source.amount > 0
    );

    if (activeSources.length === 0) {
      return null;
    }

    return activeSources.reduce(
      (largest, source) =>
        source.amount > largest.amount
          ? source
          : largest
    );
  }, [sources]);

  const totalRevenue =
    revenueSources?.total ?? 0;

  return (
    <section className="revenue-intelligence-card">
      <div className="revenue-intelligence-header">
        <div>
          <span className="module-label">
            Revenue Intelligence
          </span>

          <h3>Revenue Sources</h3>

          {currentPeriod && (
            <small className="revenue-source-period">
              {currentPeriod.label}
            </small>
          )}
        </div>

        <div className="revenue-total">
          <span>Total Revenue</span>

          <strong>
            {isLoading
              ? "Loading..."
              : error
                ? "Unavailable"
                : formatNaira(totalRevenue)}
          </strong>
        </div>
      </div>

      {error && (
        <div className="dashboard-error">
          {error}
        </div>
      )}

      {!error && (
        <>
          <div className="revenue-source-list">
            {isLoading
              ? [
                  "Lodging",
                  "Kitchen",
                  "Bar",
                  ...(showSpa ? ["Spa"] : []),
                ].map((name) => (
                  <div
                    className="revenue-source-item"
                    key={name}
                  >
                    <div className="revenue-source-top">
                      <span className="revenue-source-name">
                        {name}
                      </span>

                      <strong>—</strong>
                    </div>

                    <div className="revenue-progress-track">
                      <div
                        className="revenue-progress-fill"
                        style={{ width: "0%" }}
                      />
                    </div>
                  </div>
                ))
              : sources.map((source) => {
                  const Icon = source.icon;

                  return (
                    <div
                      className="revenue-source-item"
                      key={source.name}
                    >
                      <div className="revenue-source-top">
                        <span className="revenue-source-name">
                          <Icon size={16} />
                          {source.name}
                        </span>

                        <strong>
                          {source.percentage.toFixed(
                            1
                          )}
                          %
                        </strong>
                      </div>

                      <div className="revenue-progress-track">
                        <div
                          className="revenue-progress-fill"
                          style={{
                            width: `${Math.min(
                              source.percentage,
                              100
                            )}%`,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
          </div>

          <div className="revenue-highlights">
            <div className="revenue-highlight">
              <span>
                <TrendingUp size={15} />
                Total Sources
              </span>

              <strong>
                {isLoading
                  ? "Loading..."
                  : `${
                      sources.filter(
                        (source) =>
                          source.amount > 0
                      ).length
                    } Active`}
              </strong>
            </div>

            <div className="revenue-highlight">
              <span>
                <BedDouble size={15} />
                Largest Contributor
              </span>

              <strong>
                {isLoading
                  ? "Loading..."
                  : largestContributor
                    ? `${
                        largestContributor.name
                      } ${largestContributor.percentage.toFixed(
                        1
                      )}%`
                    : "No revenue"}
              </strong>
            </div>
          </div>
        </>
      )}
    </section>
  );
}