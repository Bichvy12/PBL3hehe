import type { ReactNode } from 'react';

interface DeliveryPlaceholderPageProps {
  eyebrow?: string;
  title: string;
  description: string;
  children?: ReactNode;
}

export function DeliveryPlaceholderPage({
  eyebrow,
  title,
  description,
  children,
}: DeliveryPlaceholderPageProps) {
  return (
    <main className="delivery-placeholder-page">
      <div className="delivery-placeholder-page__container">
        {eyebrow ? <p className="delivery-placeholder-page__eyebrow">{eyebrow}</p> : null}
        <h1 className="delivery-placeholder-page__title">{title}</h1>
        <p className="delivery-placeholder-page__description">{description}</p>
        {children ? <div className="delivery-placeholder-page__card">{children}</div> : null}
      </div>
    </main>
  );
}
