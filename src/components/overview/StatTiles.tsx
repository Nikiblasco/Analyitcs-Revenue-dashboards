import {
  formatNaira,
  formatNumber,
  formatPercent,
  isLongAmount,
} from "../../lib/format";
import type { OverviewModel } from "../../lib/overview";
import CountUp from "./CountUp";
import Sparkline from "./Sparkline";

type StatTileProps = {
  label: string;
  value: number;
  format: (value: number) => string;
  sub?: string;
  spark?: number[] | null;
};

function StatTile({ label, value, format, sub, spark }: StatTileProps) {
  return (
    <div className="ov-card stat-tile">
      <h3 className="ov-label">{label}</h3>

      <p
        className={`stat-tile__value${isLongAmount(format(value)) ? " is-long" : ""}`}
      >
        <CountUp value={value} format={format} />
      </p>

      {sub && <p className="stat-tile__sub">{sub}</p>}

      {spark && spark.length > 1 && <Sparkline values={spark} />}
    </div>
  );
}

function shareOfTotal(part: number, total: number): string | undefined {
  return total > 0
    ? `${Math.round((part / total) * 100)}% of revenue`
    : undefined;
}

/** The four stat cards for phone and tablet (2 x 2). */
export default function StatTiles({ model }: { model: OverviewModel }) {
  const { daily } = model;

  return (
    <div className="stat-tiles">
      <StatTile
        label="Occupancy"
        value={model.occupancy}
        format={formatPercent}
        sub={
          model.nightsAvailable > 0
            ? `${formatNumber(model.nightsBooked)} of ${formatNumber(model.nightsAvailable)} room-nights`
            : undefined
        }
        spark={daily?.map((day) => day.occupancy)}
      />

      <StatTile
        label="Average rate per night"
        value={model.averageRate}
        format={formatNaira}
        sub={`RevPAR ${formatNaira(model.revPar)}`}
        spark={daily?.map((day) => day.averageRate)}
      />

      <StatTile
        label="Lodging"
        value={model.lodging}
        format={formatNaira}
        sub={shareOfTotal(model.lodging, model.total)}
        spark={daily?.map((day) => day.lodging)}
      />

      <StatTile
        label="Food & drink"
        value={model.food}
        format={formatNaira}
        sub={shareOfTotal(model.food, model.total)}
        spark={daily?.map((day) => day.food)}
      />
    </div>
  );
}

/** Desktop: the average-rate card that sits under the room status card. */
export function RateCard({ model }: { model: OverviewModel }) {
  return (
    <section className="ov-card stat-tile stat-tile--wide">
      <h2 className="ov-label">Average rate per night</h2>

      <p className="stat-tile__value">
        <CountUp value={model.averageRate} format={formatNaira} />
      </p>

      <p className="stat-tile__sub">RevPAR {formatNaira(model.revPar)}</p>

      {model.daily && (
        <Sparkline values={model.daily.map((day) => day.averageRate)} />
      )}
    </section>
  );
}
