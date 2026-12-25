/*
 * Shared number formatting. All currency is Nigerian naira, shown with the
 * ₦ sign and no decimals, using the en-NG locale.
 */

const LOCALE = "en-NG";

const nairaFormatter = new Intl.NumberFormat(LOCALE, {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 0,
});

const compactNairaFormatter = new Intl.NumberFormat(LOCALE, {
  style: "currency",
  currency: "NGN",
  notation: "compact",
  maximumFractionDigits: 1,
});

const numberFormatter = new Intl.NumberFormat(LOCALE);

const compactNumberFormatter = new Intl.NumberFormat(LOCALE, {
  notation: "compact",
  maximumFractionDigits: 1,
});

/** 1234567 -> "₦1,234,567" */
export function formatNaira(value: number): string {
  return nairaFormatter.format(value);
}

/** 1234567 -> "₦1.2M" */
export function formatCompactNaira(value: number): string {
  return compactNairaFormatter.format(value);
}

/** 1234567 -> "1,234,567" */
export function formatNumber(value: number): string {
  return numberFormatter.format(value);
}

/** Longer than "₦999,999,999": needs smaller text in a small card. */
export function isLongAmount(text: string): boolean {
  return text.length > 12;
}

/** For chart axes: 1,200 as it is, 1200000 -> "1.2M". */
export function formatAxisNumber(value: number): string {
  return value < 10_000
    ? formatNumber(value)
    : compactNumberFormatter.format(value);
}

/** 12.345 -> "12.3%" */
export function formatPercent(value: number): string {
  return `${value.toFixed(1)}%`;
}

/**
 * Percentage change from previousValue to currentValue.
 *
 * With no usable previous value (zero or less), returns 100 when there is
 * current activity and null ("no comparison") when there is none.
 */
export function calculatePercentageChange(
  currentValue: number,
  previousValue: number,
): number | null {
  if (previousValue <= 0) {
    return currentValue > 0 ? 100 : null;
  }

  return ((currentValue - previousValue) / previousValue) * 100;
}

/** Text shown wherever a change cannot be calculated. */
export const NO_COMPARISON = "No comparison";

/**
 * Percentage change from previousValue to currentValue, or null when there
 * is nothing to compare with (previous is zero or less). Unlike
 * calculatePercentageChange it never invents a +100% for a zero baseline.
 */
export function calculateComparableChange(
  currentValue: number,
  previousValue: number,
): number | null {
  if (previousValue <= 0) {
    return null;
  }

  return ((currentValue - previousValue) / previousValue) * 100;
}

/** 12.34 -> "+12.3%", -4 -> "-4.0%", 0 -> "0.0%", null -> "No comparison" */
export function formatSignedPercent(change: number | null): string {
  if (change === null) {
    return NO_COMPARISON;
  }

  const rounded = Math.abs(change).toFixed(1);

  if (change > 0) {
    return `+${rounded}%`;
  }

  if (change < 0) {
    return `-${rounded}%`;
  }

  return "0.0%";
}
