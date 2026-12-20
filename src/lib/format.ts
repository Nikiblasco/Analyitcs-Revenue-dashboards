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
