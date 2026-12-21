import { formatNaira } from "../../lib/format";
import type { OverviewModel } from "../../lib/overview";
import CountUp from "./CountUp";
import RankedBars from "./RankedBars";

const NO_SALES = "No sales recorded for this period.";

/** Kitchen favourites: top 4 menu items by revenue. */
export function KitchenFavourites({
  model,
  nested = false,
}: {
  model: OverviewModel;
  nested?: boolean;
}) {
  const heading = <>Kitchen favourites</>;

  const body = (
    <RankedBars
      rows={model.kitchenFavourites}
      tone="sage"
      emptyText={NO_SALES}
    />
  );

  if (nested) {
    return (
      <div className="nested">
        <h3 className="ov-label">{heading}</h3>
        {body}
      </div>
    );
  }

  return (
    <section className="ov-card">
      <h2 className="ov-label">{heading}</h2>
      {body}
    </section>
  );
}

/** Bar best sellers: top 4 drinks by revenue. */
export function BarBestSellers({ model }: { model: OverviewModel }) {
  return (
    <section className="ov-card">
      <h2 className="ov-label">Bar best sellers</h2>

      <RankedBars
        rows={model.barBestSellers}
        tone="terra"
        emptyText={NO_SALES}
      />
    </section>
  );
}

/** Top room types by lodging revenue. */
export function TopRoomTypes({ model }: { model: OverviewModel }) {
  return (
    <section className="ov-card">
      <h2 className="ov-label">Top room types</h2>

      <RankedBars
        rows={model.roomTypes}
        tone="sage"
        emptyText="No room revenue recorded for this period."
      />
    </section>
  );
}

type FoodDrinkCardProps = {
  model: OverviewModel;
  /** Show Kitchen favourites inside this card (phone and tablet). */
  nestKitchen: boolean;
};

export default function FoodDrinkCard({
  model,
  nestKitchen,
}: FoodDrinkCardProps) {
  const hasSales = model.food > 0;

  return (
    <section className="ov-card">
      <h2 className="ov-label">Food &amp; drink</h2>

      <p className="fd__total">
        <CountUp value={model.food} format={formatNaira} />
      </p>

      {hasSales ? (
        <>
          <div
            className="split"
            role="img"
            aria-label={`Kitchen ${formatNaira(model.kitchen)}, bar ${formatNaira(model.bar)}`}
          >
            {model.kitchen > 0 && (
              <span
                className="split__part split__part--sage"
                style={{ flexGrow: model.kitchen }}
              />
            )}

            {model.bar > 0 && (
              <span
                className="split__part split__part--terra"
                style={{ flexGrow: model.bar }}
              />
            )}
          </div>

          <ul className="split-legend">
            <li>
              <span className="dot dot--sage" aria-hidden="true" />
              Kitchen
              <strong>{formatNaira(model.kitchen)}</strong>
            </li>

            <li>
              <span className="dot dot--terra" aria-hidden="true" />
              Bar
              <strong>{formatNaira(model.bar)}</strong>
            </li>
          </ul>
        </>
      ) : (
        <p className="ov-empty">
          No food and drink sales recorded yet.
        </p>
      )}

      {nestKitchen && <KitchenFavourites model={model} nested />}
    </section>
  );
}
