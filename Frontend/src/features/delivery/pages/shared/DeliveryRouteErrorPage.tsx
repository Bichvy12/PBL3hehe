import { Link, isRouteErrorResponse, useRouteError } from 'react-router-dom';

export function DeliveryRouteErrorPage() {
  const error = useRouteError();

  const title = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : 'Delivery page error';

  const description = isRouteErrorResponse(error)
    ? 'Trang delivery này đang gặp lỗi khi render. Mi quay lại menu hoặc home để tiếp tục flow.'
    : error instanceof Error
      ? error.message
      : 'Đã có lỗi không mong muốn xảy ra.';

  return (
    <main className="delivery-page-shell">
      <div className="delivery-page-shell__container">
        <section className="delivery-error-card">
          <p className="delivery-page-shell__eyebrow">Delivery Error</p>
          <h1>{title}</h1>
          <p>{description}</p>
          <div className="delivery-confirmation-card__actions">
            <Link className="delivery-primary-button" to="/delivery">Back to delivery home</Link>
            <Link className="delivery-secondary-button" to="/delivery/order/menu">Go to menu</Link>
          </div>
        </section>
      </div>
    </main>
  );
}
