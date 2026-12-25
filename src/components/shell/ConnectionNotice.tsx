import { useAnalytics } from "../../context/AnalyticsContext";
import { useStock } from "../../context/useStock";
import { useSlow } from "../../hooks/useSlow";

const TIME = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Africa/Lagos",
  hour: "2-digit",
  minute: "2-digit",
});

type NoticeProps = {
  hasNumbers: boolean;
  isBusy: boolean;
  hasFailed: boolean;
  lastUpdated: number | null;
  onRetry: () => void;
};

function Notice({
  hasNumbers,
  isBusy,
  hasFailed,
  lastUpdated,
  onRetry,
}: NoticeProps) {
  const isSlow = useSlow(isBusy);
  const showFailure = hasFailed && hasNumbers;

  if (!isSlow && !showFailure) {
    return null;
  }

  const from =
    lastUpdated !== null
      ? ` Showing the numbers from ${TIME.format(lastUpdated)}.`
      : "";

  const message = isSlow
    ? `Still loading, slow connection.${from}`
    : lastUpdated !== null
      ? `Couldn't refresh.${from}`
      : "Some of the numbers couldn't be loaded.";

  return (
    <div className="ov-banner connection-notice" role="status">
      <span>{message}</span>

      {showFailure && (
        <button
          type="button"
          className="btn-sage btn-sage--small"
          onClick={onRetry}
          disabled={isBusy}
        >
          {isBusy ? "Retrying…" : "Retry"}
        </button>
      )}
    </div>
  );
}

/*
 * The one place that says the connection is slow or a refresh failed, above
 * the content of every page. The numbers stay on screen underneath.
 */
export default function ConnectionNotice({
  source,
}: {
  source: "analytics" | "stock";
}) {
  const analytics = useAnalytics();
  const stock = useStock();

  return source === "stock" ? (
    <Notice
      key="stock"
      hasNumbers={stock.latest !== null}
      isBusy={stock.isRefreshing}
      hasFailed={stock.refreshFailed}
      lastUpdated={stock.lastUpdated}
      onRetry={stock.refreshStock}
    />
  ) : (
    <Notice
      key="analytics"
      hasNumbers={analytics.currentPeriod !== null}
      isBusy={analytics.isRefreshing}
      hasFailed={analytics.refreshFailed}
      lastUpdated={analytics.lastUpdated}
      onRetry={analytics.refreshAnalytics}
    />
  );
}
