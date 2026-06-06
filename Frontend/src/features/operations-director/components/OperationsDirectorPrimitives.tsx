import type { ReactNode } from 'react';

export function OperationsDirectorPageHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="sm-page-heading">
      <div>
        {eyebrow && <p className="sm-eyebrow">{eyebrow}</p>}
        <h1 className="sm-title">{title}</h1>
        {description && <p className="sm-description">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function OperationsDirectorStatCard({
  label,
  value,
  hint,
  icon,
}: {
  label: string;
  value: string | number;
  hint: string;
  icon: string;
}) {
  return (
    <section className="sm-card sm-stat-card operations-director-stat-card">
      <div className="sm-stat-card__top">
        <p className="sm-stat-card__label">{label}</p>
        <div className="sm-stat-card__icon">
          <i className={icon} />
        </div>
      </div>
      <div>
        <div className="sm-stat-card__value">{value}</div>
        <div className="sm-stat-card__hint">{hint}</div>
      </div>
    </section>
  );
}

export function OperationsDirectorSection({
  title,
  description,
  action,
  children,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="sm-card operations-director-section">
      <div className="operations-director-section__header">
        <div>
          <h2>{title}</h2>
          {description ? <p>{description}</p> : null}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

export function OperationsDirectorEmptyState({ message }: { message: string }) {
  return <div className="operations-director-empty">{message}</div>;
}
