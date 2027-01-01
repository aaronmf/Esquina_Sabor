
import { ClipboardList } from "lucide-react";
import type { Order } from "../../types";

type RecentOrdersProps = {
  orders: Order[];
};

const money = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
});

function RecentOrders({ orders }: RecentOrdersProps) {
  const recentOrders = [...orders]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    )
    .slice(0, 5);

  function getStatusLabel(status: Order["status"]) {
    switch (status) {
      case "delivered":
        return "Entregado";
      case "cancelled":
        return "Cancelado";
      default:
        return "Pendiente";
    }
  }

  return (
    <section className="dashboard-section">
      <div className="section-heading">
        <div>
          <h3>Pedidos de hoy</h3>
          <p>Últimos pedidos registrados</p>
        </div>
      </div>

      {recentOrders.length === 0 ? (
        <div className="empty-orders">
          <div className="empty-orders-icon">
            <ClipboardList size={28} />
          </div>

          <h4>Aún no hay pedidos</h4>
          <p>
            Cuando registres un pedido, aparecerá aquí.
          </p>
        </div>
      ) : (
        <div className="recent-orders-list">
          {recentOrders.map((order) => (
            <article className="recent-order-card" key={order.id}>
              <div className="recent-order-top">
                <div>
                  <h4>Pedido #{order.id.slice(-6)}</h4>

                  <span className="recent-order-date">
                    {new Date(order.createdAt).toLocaleTimeString(
                      "es-MX",
                      {
                        hour: "2-digit",
                        minute: "2-digit",
                      }
                    )}
                  </span>
                </div>

                <strong className="recent-order-total">
                  {money.format(order.total)}
                </strong>
              </div>

              <p className="recent-order-products">
                {order.items
                  .map(
                    (item) =>
                      `${item.quantity}x ${item.productName}`
                  )
                  .join(", ")}
              </p>

              <div className="recent-order-bottom">
                <span>
                  {order.paymentMethod === "cash"
                    ? "Efectivo"
                    : "Tarjeta"}
                  {" · "}
                  {order.takenBy}
                </span>

                <span
                  className={`recent-order-status ${order.status}`}
                >
                  {getStatusLabel(order.status)}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default RecentOrders;
