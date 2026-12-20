import { ArrowDownRight, ArrowUpRight } from "lucide-react";

type TrendBadgeProps = {
  /** Percentage change, or null when there is nothing to compare. */
  value: number | null;
  /** Picks the CSS classes: "bar-trend ..." or "kitchen-trend ...". */
  variant: "bar" | "kitchen";
};

export default function TrendBadge({
  value,
  variant,
}: TrendBadgeProps) {
  const base = `${variant}-trend`;

  if (value === null) {
    return (
      <span className={`${base} ${base}--neutral`}>
        No comparison
      </span>
    );
  }

  const isPositive = value >= 0;

  return (
    <span
      className={`${base} ${
        isPositive ? `${base}--positive` : `${base}--negative`
      }`}
    >
      {isPositive ? (
        <ArrowUpRight size={14} />
      ) : (
        <ArrowDownRight size={14} />
      )}

      {Math.abs(value).toFixed(1)}%
    </span>
  );
}
