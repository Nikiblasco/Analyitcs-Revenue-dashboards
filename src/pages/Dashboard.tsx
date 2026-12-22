import {
  useEffect,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

import BarStockCard from "../components/overview/BarStockCard";
import FoodDrinkCard, {
  BarBestSellers,
  KitchenFavourites,
  TopRoomTypes,
} from "../components/overview/FoodDrinkCard";
import InstallHint from "../components/shell/InstallHint";
import LatestRecords from "../components/overview/LatestRecords";
import OverviewMessage from "../components/overview/OverviewMessage";
import OverviewSkeleton from "../components/overview/OverviewSkeleton";
import RevenueCard from "../components/overview/RevenueCard";
import RoomDonut from "../components/overview/RoomDonut";
import StatTiles, { RateCard } from "../components/overview/StatTiles";
import { useOverviewModel } from "../components/overview/useOverviewModel";
import { useStock } from "../context/useStock";
import { useBreakpoint } from "../hooks/useBreakpoint";
import { hasIntroPlayed, markIntroPlayed } from "../lib/motion";

/** Position in the first-load fade-up stagger. */
function step(n: number): CSSProperties {
  return { "--i": n } as CSSProperties;
}

function Slot({
  area,
  n,
  children,
}: {
  area: string;
  n: number;
  children: ReactNode;
}) {
  return (
    <div className={`slot area-${area}`} style={step(n)}>
      {children}
    </div>
  );
}

/*
 * Overview. The hero (greeting, photo, best day) is part of the shell, so
 * this page starts with the revenue card.
 *
 * Phone order:   revenue, 4 stat cards, room status, top room types,
 *                food & drink (with kitchen favourites), bar best sellers,
 *                latest records, bar stock
 * Desktop:       revenue + [room status, average rate]
 *                food & drink | top room types | kitchen favourites
 *                bar best sellers | latest records | bar stock
 *
 * Latest records and bar stock are left out when there is nothing to show.
 */
export default function Dashboard() {
  const breakpoint = useBreakpoint();
  const state = useOverviewModel();

  const [intro] = useState(() => !hasIntroPlayed());

  const hasModel = state.model !== null;

  // The intro (fade-up, count-up, line draw-in) plays once per visit.
  useEffect(() => {
    if (!hasModel) {
      return;
    }

    const timer = window.setTimeout(markIntroPlayed, 2500);

    return () => window.clearTimeout(timer);
  }, [hasModel]);

  const { model } = state;
  const hasLatest = (model?.latestRecords.length ?? 0) > 0;
  const isDesktop = breakpoint === "desktop";

  // Null when there is no count, or while / when stock could not be loaded.
  const { latest } = useStock();
  const stock = latest?.asOf && latest.drinks.length > 0 ? latest : null;

  // Bar best sellers leaves room for the cards that follow it.
  const barArea =
    isDesktop && hasLatest && stock
      ? "bar-third"
      : hasLatest || stock
        ? "bar-half"
        : "bar";

  let content: ReactNode;

  if (state.isInitialLoading) {
    content = <OverviewSkeleton breakpoint={breakpoint} />;
  } else if (state.hasFailed || !model) {
    content = (
      <OverviewMessage
        kind="error"
        detail={state.error}
        onRetry={state.retry}
      />
    );
  } else if (model.isEmpty) {
    // No sales yet this month says nothing about the stock: still show it.
    content = (
      <>
        <OverviewMessage kind="empty" />
        {stock && <BarStockCard stock={stock} />}
      </>
    );
  } else if (isDesktop) {
    content = (
      <div className="ov-grid">
        <Slot area="rev" n={0}>
          <RevenueCard model={model} />
        </Slot>

        <div className="area-side">
          <Slot area="donut" n={1}>
            <RoomDonut model={model} />
          </Slot>

          <Slot area="rate" n={2}>
            <RateCard model={model} />
          </Slot>
        </div>

        <Slot area="food" n={3}>
          <FoodDrinkCard model={model} nestKitchen={false} />
        </Slot>

        <Slot area="rooms" n={4}>
          <TopRoomTypes model={model} />
        </Slot>

        <Slot area="kitchen" n={5}>
          <KitchenFavourites model={model} />
        </Slot>

        <Slot area={barArea} n={6}>
          <BarBestSellers model={model} />
        </Slot>

        {hasLatest && (
          <Slot area="latest" n={7}>
            <LatestRecords model={model} />
          </Slot>
        )}

        {stock && (
          <Slot area="stock" n={8}>
            <BarStockCard stock={stock} />
          </Slot>
        )}
      </div>
    );
  } else {
    content = (
      <div className="ov-grid">
        <Slot area="rev" n={0}>
          <RevenueCard model={model} />
        </Slot>

        <Slot area="stats" n={1}>
          <StatTiles model={model} />
        </Slot>

        <Slot area="donut" n={2}>
          <RoomDonut model={model} />
        </Slot>

        <Slot area="rooms" n={3}>
          <TopRoomTypes model={model} />
        </Slot>

        <Slot area="food" n={4}>
          <FoodDrinkCard model={model} nestKitchen />
        </Slot>

        <Slot area={barArea} n={5}>
          <BarBestSellers model={model} />
        </Slot>

        {hasLatest && (
          <Slot area="latest" n={6}>
            <LatestRecords model={model} />
          </Slot>
        )}

        {stock && (
          <Slot area="stock" n={7}>
            <BarStockCard stock={stock} />
          </Slot>
        )}
      </div>
    );
  }

  return (
    <div className={intro ? "ov ov--intro" : "ov"}>
      <h1 className="sr-only">Overview</h1>

      <InstallHint />

      {state.staleError && (
        <div className="ov-banner" role="status">
          <span>
            We couldn&apos;t refresh the numbers, so these may be out of
            date.
          </span>

          <button
            type="button"
            className="btn-sage btn-sage--small"
            onClick={state.retry}
          >
            Retry
          </button>
        </div>
      )}

      {content}
    </div>
  );
}
