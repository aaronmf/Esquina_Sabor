
import { useState } from "react";
import { ClipboardList } from "lucide-react";

import type { Order } from "../types";

import {
  getLocalDateKey,
} from "../utils/orders.utils";

import OrderForm from "../components/orders/OrderForm";
import OrderCard from "../components/orders/OrderCard";

type OrdersProps = {
  orders: Order[];
  onAddOrder: (order: Order) => void;
  onUpdateOrder: (order: Order) => void;
  onUpdateOrderStatus: (
    id: string,
    status: Order["status"]
  ) => void;
  onDeleteOrder: (id: string) => void;
};

function Orders({
  orders,
  onAddOrder,
  onUpdateOrder,
  onUpdateOrderStatus,
  onDeleteOrder,
}: OrdersProps) {
  const [editingOrderId, setEditingOrderId] =
    useState<string | null>(null);

  const today = getLocalDateKey(new Date());

  const editingOrder =
    orders.find((order) => order.id === editingOrderId) ?? null;

  const todayOrders = orders.filter((order) => {
    const date = new Date(order.createdAt);

    return (
      !Number.isNaN(date.getTime()) &&
      getLocalDateKey(date) === today
    );
  });

  const handleUpdateOrder = (order: Order) => {
    onUpdateOrder(order);
    setEditingOrderId(null);
  };

  const handleDeleteOrder = (id: string) => {
    onDeleteOrder(id);

    if (editingOrderId === id) {
      setEditingOrderId(null);
    }
  };

  return (
    <div className="orders-page">
      <div className="page-heading">
        <div>
          <h2>Pedidos</h2>
          <p>Registra y administra los pedidos del día.</p>
        </div>

        <div className="orders-counter">
          <ClipboardList size={20} />
          <span>{todayOrders.length} pedidos</span>
        </div>
      </div>

      <OrderForm
        orders={orders}
        editingOrder={editingOrder}
        onAddOrder={onAddOrder}
        onUpdateOrder={handleUpdateOrder}
        onCancelEdit={() => setEditingOrderId(null)}
      />

      <section className="registered-orders">
        <div className="page-heading">
          <div>
            <h3>Pedidos de hoy</h3>
            <p>Consulta y administra los pedidos del día.</p>
          </div>
        </div>

        {todayOrders.map((order) => (
          <OrderCard
            key={order.id}
            order={order}
            onEdit={(selectedOrder) =>
              setEditingOrderId(selectedOrder.id)
            }
            onUpdateStatus={onUpdateOrderStatus}
            onDelete={handleDeleteOrder}
          />
        ))}

        {todayOrders.length === 0 && (
          <p className="empty-state">
            Todavía no hay pedidos registrados hoy.
          </p>
        )}
      </section>
    </div>
  );
}

export default Orders;
