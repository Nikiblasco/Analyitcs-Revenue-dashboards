import { useEffect, useState } from "react";

export type PhotoKey = "day" | "dusk";

const BASE = import.meta.env.BASE_URL;

const SOURCES: Record<PhotoKey, string> = {
  day: `${BASE}hotel/day.jpg`,
  dusk: `${BASE}hotel/dusk.jpg`,
};

const FADE_MS = 600;

type Layers = {
  current: PhotoKey;
  /** The photo that is fading out underneath, if any. */
  previous: PhotoKey | null;
};

/*
 * The hotel photo, decorative. Only the active photo is mounted, plus the
 * previous one while the 600ms crossfade runs. If a photo is missing or
 * fails to load, the sage gradient behind it (see .hotel-photo in CSS)
 * simply stays visible, so nothing crashes or looks broken.
 */
export default function HotelPhoto({ target }: { target: PhotoKey }) {
  const [layers, setLayers] = useState<Layers>({
    current: target,
    previous: null,
  });
  const [failed, setFailed] = useState<Record<PhotoKey, boolean>>({
    day: false,
    dusk: false,
  });
  const [paused, setPaused] = useState(() => document.hidden);

  // Adjust state while rendering when the wanted photo changes.
  if (layers.current !== target) {
    setLayers({ current: target, previous: layers.current });
  }

  useEffect(() => {
    if (!layers.previous) {
      return;
    }

    const timer = window.setTimeout(() => {
      setLayers((value) => ({ ...value, previous: null }));
    }, FADE_MS + 100);

    return () => window.clearTimeout(timer);
  }, [layers.previous]);

  // The slow zoom pauses while the tab is hidden.
  useEffect(() => {
    const onChange = () => setPaused(document.hidden);

    document.addEventListener("visibilitychange", onChange);

    return () =>
      document.removeEventListener("visibilitychange", onChange);
  }, []);

  function renderImage(key: PhotoKey, role: "current" | "previous") {
    if (failed[key]) {
      return null;
    }

    const isFadingIn = role === "current" && layers.previous !== null;

    return (
      <img
        key={key}
        className={[
          "hotel-photo__img",
          `hotel-photo__img--${key}`,
          role === "previous" ? "is-previous" : "",
          isFadingIn ? "is-fading-in" : "",
        ]
          .filter(Boolean)
          .join(" ")}
        src={SOURCES[key]}
        alt=""
        decoding="async"
        loading="eager"
        fetchPriority={key === "dusk" ? "high" : "auto"}
        onError={() =>
          setFailed((value) => ({ ...value, [key]: true }))
        }
      />
    );
  }

  return (
    <div
      className="hotel-photo"
      aria-hidden="true"
      data-paused={paused}
    >
      {/* One keyed list, so the photo that moves from "current" to
          "previous" keeps its element (and its zoom) during the fade. */}
      {[
        layers.previous
          ? renderImage(layers.previous, "previous")
          : null,
        renderImage(layers.current, "current"),
      ]}
      <div className="hotel-photo__scrim" />
    </div>
  );
}
