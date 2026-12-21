import { CalendarDays, ChevronDown } from "lucide-react";

type PeriodSelectProps = {
  value: string;
  onChange: (value: string) => void;
  options: Array<{ value: string; label: string }>;
  ariaLabel: string;
};

/**
 * The reporting-period <select>, styled as a rounded pill that matches the
 * date pill in the header. It is still a real, native <select>.
 */
export default function PeriodSelect({
  value,
  onChange,
  options,
  ariaLabel,
}: PeriodSelectProps) {
  return (
    <label className="period-select">
      <CalendarDays size={16} aria-hidden="true" />

      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-label={ariaLabel}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      <ChevronDown size={16} aria-hidden="true" />
    </label>
  );
}
