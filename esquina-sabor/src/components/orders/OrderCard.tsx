
import {
  ClipboardList,
  Phone,
  MapPin,
  Store,
  Pencil,
  MessageCircle,
  Trash2,
} from "lucide-react";

import type { Order } from "../../types";

import {
  money,
  getStatusLabel,
  openMaps,
  shareOrder,
} from "../../utils/orders.utils";

type Props = {
  order: Order;
  onEdit: (order: Order) => void;
  onUpdateStatus: (
    id: string,
    status: Order["status"]
  ) => void;
  onDelete: (id: string) => void;
};

function OrderCard({
  order,
  onEdit,
  onUpdateStatus,
  onDelete,
}: Props) {
  const confirmDelete = () => {
    if (window.confirm("¿Seguro que deseas eliminar este pedido?")) {
      onDelete(order.id);
    }
  };

  return (
    <article className="registered-order-card">
      <div className="registered-order-heading">
        <div>
          <span className="order-date">
            {new Date(order.createdAt).toLocaleString("es-MX", {
              dateStyle: "short",
              timeStyle: "short",
            })}
          </span>

          <h4>{order.customerName || "Pedido sin nombre"}</h4>

          {order.customerPhone && (
            <a
              className="order-phone-link"
              href={`tel:${order.customerPhone}`}
            >
              <Phone size={14} />
              {order.customerPhone}
            </a>
          )}
        </div>

        <span className={`order-status ${order.status}`}>
          {getStatusLabel(order.status)}
        </span>
      </div>

      <div className="registered-order-products">
        {order.items.map((item) => (
          <div
            className="registered-order-product"
            key={item.id}
          >
            <span>
              {item.quantity}x {item.productName}
            </span>

            <strong>
              {money(item.unitPrice * item.quantity)}
            </strong>

            {item.flavor && <small>{item.flavor}</small>}

            {item.specifications && (
              <small>{item.specifications}</small>
            )}
          </div>
        ))}
      </div>

      <div className="order-delivery-info">
        {order.orderType === "delivery" ? (
          <button
            type="button"
            className="order-map-link"
            onClick={() => openMaps(order.address)}
          >
            <MapPin size={15} />
            {order.address || "Sin dirección"}
          </button>
        ) : (
          <span>
            <Store size={15} />
            Recoger en local
          </span>
        )}

        {order.deliveryInstructions && (
          <small>{order.deliveryInstructions}</small>
        )}

        <span>
          {order.paymentMethod === "cash"
            ? "Efectivo"
            : "Tarjeta"}{" "}
          · Tomó: {order.takenBy}
        </span>
      </div>

      {order.observations && (
        <p className="registered-order-observations">
          {order.observations}
        </p>
      )}

      <div className="registered-order-footer">
        <strong>{money(order.total)}</strong>

        <div className="order-actions">
          <button
            type="button"
            className="edit-order-button"
            onClick={() => onEdit(order)}
          >
            <Pencil size={15} />
            Editar
          </button>

          <button
            type="button"
            className="share-order-button"
            onClick={() => shareOrder(order)}
          >
            <MessageCircle size={16} />
            WhatsApp
          </button>

          {order.status === "pending" && (
            <>
              <button
                type="button"
                className="mark-delivered-button"
                onClick={() =>
                  onUpdateStatus(order.id, "delivered")
                }
              >
                Entregado
              </button>

              <button
                type="button"
                className="cancel-order-button"
                onClick={() =>
                  onUpdateStatus(order.id, "cancelled")
                }
              >
                Cancelar
              </button>
            </>
          )}

          <button
            type="button"
            className="delete-order-button"
            onClick={confirmDelete}
            aria-label="Eliminar pedido"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    </article>
  );
}

export default OrderCard;
