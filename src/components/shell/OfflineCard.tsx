import { WifiOff } from "lucide-react";

type OfflineCardProps = {
  onRetry: () => void;
};

/*
 * Shown instead of the page when the app is opened offline and there is
 * nothing to show yet. No numbers are invented or kept from earlier.
 */
export default function OfflineCard({ onRetry }: OfflineCardProps) {
  return (
    <main className="offline-card-wrap">
      <section className="ov-card offline-card" role="alert">
        <span className="icon-bubble" aria-hidden="true">
          <WifiOff size={19} />
        </span>

        <h1 className="offline-card__title">You&apos;re offline.</h1>

        <p className="offline-card__text">
          Reconnect to see the latest numbers.
        </p>

        <button
          type="button"
          className="btn-sage"
          onClick={onRetry}
        >
          Retry
        </button>
      </section>
    </main>
  );
}
