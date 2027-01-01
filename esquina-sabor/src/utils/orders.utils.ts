
import type { Order } from "../types";

export const money = (amount: number) =>
  amount.toLocaleString("es-MX", {
    style: "currency",
    currency: "MXN",
  });

export const createId = () => crypto.randomUUID();

export const getLocalDateKey = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export const getStatusLabel = (status: Order["status"]) => {
  switch (status) {
    case "pending":
      return "Pendiente";
    case "delivered":
      return "Entregado";
    case "cancelled":
      return "Cancelado";
    default:
      return status;
  }
};

export const openMaps = (address: string) => {
  const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
  window.open(url, "_blank");
};

export const shareOrder = (order: Order) => {
  const productsText = order.items
    .map((item) => {
      const details = [item.flavor, item.specifications]
        .filter(Boolean)
        .join(" | ");

      return `${item.quantity}x ${item.productName}${
        details ? ` (${details})` : ""
      } - ${money(item.unitPrice * item.quantity)}`;
    })
    .join("\n");

  const mapsLink =
    order.orderType === "delivery" && order.address.trim()
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(order.address)}`
      : "";

  const message = [
    "🚴 ¡NUEVO PEDIDO - LA ESQUINA DEL SABOR!",
    "",
    `Cliente: ${order.customerName || "No especificado"}`,
    `Teléfono: ${order.customerPhone || "No especificado"}`,
    "",
    "🛍️ PEDIDO:",
    productsText,
    "",
    `💰 TOTAL: ${money(order.total)}`,
    `💳 Pago: ${order.paymentMethod === "cash" ? "Efectivo" : "Tarjeta"}`,
    "",
    order.orderType === "delivery"
      ? `📍 Dirección: ${order.address}`
      : "🏪 Recoger en mostrador",
    mapsLink ? `🗺️ Ubicación: ${mapsLink}` : "",
    order.deliveryInstructions
      ? `Indicaciones: ${order.deliveryInstructions}`
      : "",
    order.observations
      ? `Observaciones: ${order.observations}`
      : "",
    "",
    `Pedido tomado por: ${order.takenBy}`,
  ]
    .filter(Boolean)
    .join("\n");

  window.open(
    `https://wa.me/?text=${encodeURIComponent(message)}`,
    "_blank"
  );
};
