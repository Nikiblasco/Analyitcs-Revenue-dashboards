import type { ReactNode } from "react";

type PageHeaderProps = {
  title: string;
  description: string;
  /** Label of the period being shown, e.g. "December 2026, days 1-21". */
  period?: string;
  /** Buttons and the period select, shown on the right. */
  children?: ReactNode;
};

/*
 * Light title row used by Lodging, Bar, Kitchen and Reports:
 * Fraunces title, one-line description, the period in small muted text,
 * and the page actions on the right.
 */
export default function PageHeader({
  title,
  description,
  period,
  children,
}: PageHeaderProps) {
  return (
    <header className="pg-head">
      <div className="pg-head__text">
        <h1 className="pg-title">{title}</h1>
        <p className="pg-desc">{description}</p>
        {period ? <p className="pg-period">Showing {period}</p> : null}
      </div>

      {children ? (
        <div className="pg-head__actions">{children}</div>
      ) : null}
    </header>
  );
}
