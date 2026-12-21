import {
  RANK_COLORS,
  RANK_OTHER_COLOR,
} from "../components/page/chartTheme";

export type RankingItem = {
  name: string;
  value: number;
};

export type RankingSegment = {
  key: string;
  name: string;
  value: number;
  /** Percent of the total, 0-100. */
  share: number;
  /** Percent of the ring where this segment starts, 0-100. */
  startShare: number;
  color: string;
};

const MAX_SEGMENTS = 6;

/**
 * Top 6 items by revenue plus one "Other" segment for the rest (only when
 * there are more than 6). Items without revenue are left out. Shares are of
 * the sum of all the items passed in.
 */
export function buildSegments(items: readonly RankingItem[]): {
  segments: RankingSegment[];
  total: number;
} {
  const sorted = items
    .filter((item) => Number.isFinite(item.value) && item.value > 0)
    .sort((a, b) => b.value - a.value);

  const total = sorted.reduce((sum, item) => sum + item.value, 0);

  if (total <= 0) {
    return { segments: [], total: 0 };
  }

  const entries = sorted.slice(0, MAX_SEGMENTS).map((item, index) => ({
    key: `${index}-${item.name}`,
    name: item.name,
    value: item.value,
    color: String(RANK_COLORS[index]),
  }));

  const rest = sorted.slice(MAX_SEGMENTS);

  if (rest.length > 0) {
    entries.push({
      key: "other",
      name: "Other",
      value: rest.reduce((sum, item) => sum + item.value, 0),
      color: RANK_OTHER_COLOR,
    });
  }

  const segments = entries.map((entry, index) => ({
    ...entry,
    share: (entry.value / total) * 100,
    startShare:
      (entries.slice(0, index).reduce((sum, e) => sum + e.value, 0) / total) *
      100,
  }));

  return { segments, total };
}
