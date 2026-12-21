import PageHeader from "./PageHeader";

type PageSkeletonProps = {
  title: string;
  description: string;
  /** Page root class, so the page keeps its normal frame while loading. */
  pageClass: string;
};

/** Skeleton cards shown while a department page loads for the first time. */
export default function PageSkeleton({
  title,
  description,
  pageClass,
}: PageSkeletonProps) {
  return (
    <main
      className={pageClass}
      role="status"
      aria-busy="true"
      aria-label={`Loading ${title}`}
    >
      <PageHeader title={title} description={description} />

      <div className="sk-grid">
        {[0, 1, 2, 3].map((n) => (
          <div className="sk-card" key={n}>
            <span className="skeleton sk-label" />
            <span className="skeleton sk-big sk-big--small" />
            <span className="skeleton sk-line" />
          </div>
        ))}
      </div>

      <div className="sk-card">
        <span className="skeleton sk-label" />
        <span className="skeleton sk-chart" />
      </div>

      <div className="sk-card">
        <span className="skeleton sk-label" />
        <span className="skeleton sk-bar" />
        <span className="skeleton sk-bar" />
        <span className="skeleton sk-bar" />
      </div>
    </main>
  );
}
