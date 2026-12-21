import { GREETING_NAME } from "../../config";
import { useMinuteTick } from "../../hooks/useMinuteTick";
import { useOverviewModel } from "../overview/useOverviewModel";
import { formatDayMonth } from "../../lib/dates";
import { formatNaira, formatPercent } from "../../lib/format";
import { getGreetingParts, getLagosHour } from "../../lib/greeting";
import type { DayPoint, OverviewModel } from "../../lib/overview";
import HotelPhoto, { type PhotoKey } from "./HotelPhoto";

const EMPTY_TEXT = "No records for this period yet.";

/** Day photo from 06:00 to 17:59 Lagos time, otherwise dusk. */
function photoForHour(hour: number): PhotoKey {
  return hour >= 6 && hour < 18 ? "day" : "dusk";
}

function bestDayText(day: DayPoint): string {
  return `Best day so far: ${formatDayMonth(day.ymd)}, ${formatNaira(day.total)}${
    day.fullHouse ? ", a full house" : ""
  }`;
}

type HeroCardProps = {
  /** rail: desktop column. banner: tablet and phone card. */
  variant: "rail" | "banner";
};

/*
 * The photo card with the greeting. It re-renders once a minute (to follow
 * the Lagos hour for the greeting and the photo) and nothing else.
 */
export default function HeroCard({ variant }: HeroCardProps) {
  const now = useMinuteTick();
  const { model, isInitialLoading } = useOverviewModel();

  const greeting = getGreetingParts(now, GREETING_NAME);
  const photo = photoForHour(getLagosHour(now));

  return (
    <section
      className={`hero hero--${variant}`}
      aria-label="Welcome"
    >
      <HotelPhoto target={photo} />

      <div className="hero__body">
        {variant === "rail" && (
          <p className="hero__logo">LUXARNA</p>
        )}

        <div className="hero__text">
          <p className="hero__greeting">
            <span className="hero__lead">
              {greeting.name ? `${greeting.lead},` : greeting.lead}
            </span>
            {greeting.name && (
              <span className="hero__name">{greeting.name}</span>
            )}
          </p>

          {variant === "rail" ? (
            <RailSummary
              model={model}
              isLoading={isInitialLoading}
            />
          ) : (
            <BannerLine
              model={model}
              isLoading={isInitialLoading}
            />
          )}
        </div>
      </div>
    </section>
  );
}

type PartProps = {
  model: OverviewModel | null;
  isLoading: boolean;
};

/** Phone / tablet: one data line. */
function BannerLine({ model, isLoading }: PartProps) {
  if (isLoading) {
    return <span className="hero__line skeleton" aria-hidden="true" />;
  }

  if (!model) {
    return null;
  }

  if (model.isEmpty) {
    return <p className="hero__line">{EMPTY_TEXT}</p>;
  }

  if (model.bestDay) {
    return <p className="hero__line">{bestDayText(model.bestDay)}</p>;
  }

  return (
    <p className="hero__line">
      Revenue so far: {formatNaira(model.total)}
    </p>
  );
}

/** Desktop rail: one-line summary and the best-day box. */
function RailSummary({ model, isLoading }: PartProps) {
  if (isLoading) {
    return (
      <>
        <span className="hero__line skeleton" aria-hidden="true" />
        <span className="hero__box skeleton" aria-hidden="true" />
      </>
    );
  }

  if (!model) {
    return null;
  }

  if (model.isEmpty) {
    return <p className="hero__line">{EMPTY_TEXT}</p>;
  }

  return (
    <>
      <p className="hero__line">
        {formatNaira(model.total)} so far this month, with{" "}
        {formatPercent(model.occupancy)} occupancy.
      </p>

      {model.bestDay && (
        <div className="hero__box">
          <span className="hero__box-label">Best day so far</span>

          <span className="hero__box-value">
            {formatDayMonth(model.bestDay.ymd)}
          </span>

          <span className="hero__box-meta">
            {formatNaira(model.bestDay.total)}
            {model.bestDay.fullHouse && (
              <span className="tag">Full house</span>
            )}
          </span>
        </div>
      )}
    </>
  );
}
