import { RefreshCw } from "lucide-react";

type OverviewMessageProps =
  | { kind: "empty" }
  | { kind: "error"; detail: string; onRetry: () => void };

/** Friendly empty and error cards for the Overview. */
export default function OverviewMessage(props: OverviewMessageProps) {
  if (props.kind === "empty") {
    return (
      <section className="ov-card ov-message">
        <p className="ov-message__title">
          No records for this period yet.
        </p>
      </section>
    );
  }

  return (
    <section className="ov-card ov-message" role="alert">
      <p className="ov-message__title">
        We couldn&apos;t load your numbers.
      </p>

      {props.detail && (
        <p className="ov-message__detail">{props.detail}</p>
      )}

      <button
        type="button"
        className="btn-sage"
        onClick={props.onRetry}
      >
        <RefreshCw size={16} aria-hidden="true" />
        Retry
      </button>
    </section>
  );
}
