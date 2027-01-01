import { useMemo, useState } from "react";
import {
  History as HistoryIcon,
  CalendarDays,
  Filter,
  ClipboardList,
  Wallet,
} from "lucide-react";

import type { Order, Expense, Brand } from "../types";
import { getLocalDateKey } from "../utils/orders.utils";

type HistoryProps = {
  orders: Order[];
  expenses: Expense[];
};

type HistoryView = "orders" | "expenses";
type StatusFilter = "all" | Order["status"];
type BrandFilter = "all" | Brand;

function formatMoney(amount: number) {
  return amount.toLocaleString("es-MX", {
    style: "currency",
    currency: "MXN",
  });
}

function getStatusLabel(status: Order["status"]) {
  switch (status) {
    case "pending":
      return "Pendiente";
    case "delivered":
      return "Entregado";
    case "cancelled":
      return "Cancelado";
  }
}

function getExpenseCategoryLabel(category: Expense["category"]) {
  const labels: Record<Expense["category"], string> = {
    ingredients: "Ingredientes",
    packaging: "Empaques",
    services: "Servicios",
    transport: "Transporte",
    maintenance: "Mantenimiento",
    other: "Otros",
  };

  return labels[category];
}

function getExpenseAssignmentLabel(assignment: Expense["assignment"]) {
  switch (assignment) {
    case "pizza-mia":
      return "Pizza Mía";
    case "kaames":
      return "KAAMES";
    case "shared":
      return "Compartido";
  }
}

function History({ orders, expenses }: HistoryProps) {
  const [activeView, setActiveView] = useState<HistoryView>("orders");

  const [selectedDate, setSelectedDate] = useState(
    getLocalDateKey(new Date())
  );

  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("all");

  const [brandFilter, setBrandFilter] =
    useState<BrandFilter>("all");

  const filteredOrders = useMemo(() => {
    return orders
      .filter((order) => {
        const orderDate = new Date(order.createdAt);

        if (
          Number.isNaN(orderDate.getTime()) ||
          getLocalDateKey(orderDate) !== selectedDate
        ) {
          return false;
        }

        if (
          statusFilter !== "all" &&
          order.status !== statusFilter
        ) {
          return false;
        }

        if (
          brandFilter !== "all" &&
          !order.items.some((item) => item.brand === brandFilter)
        ) {
          return false;
        }

        return true;
      })
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime()
      );
  }, [orders, selectedDate, statusFilter, brandFilter]);

  const filteredExpenses = useMemo(() => {
    return expenses
      .filter((expense) => expense.date === selectedDate)
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [expenses, selectedDate]);

  const deliveredTotal = filteredOrders
    .filter((order) => order.status === "delivered")
    .reduce((total, order) => total + order.total, 0);

  const expensesTotal = filteredExpenses.reduce(
    (total, expense) => total + expense.amount,
    0
  );

  return (
    <div className="history-page">
      <div className="page-heading">
        <div>
          <h2>Historial</h2>
          <p>Consulta los pedidos y gastos registrados.</p>
        </div>

        <HistoryIcon size={28} />
      </div>

      <div className="history-view-selector">
        <button
          type="button"
          className={activeView === "orders" ? "active" : ""}
          onClick={() => setActiveView("orders")}
        >
          <ClipboardList size={17} />
          Pedidos
        </button>

        <button
          type="button"
          className={activeView === "expenses" ? "active" : ""}
          onClick={() => setActiveView("expenses")}
        >
          <Wallet size={17} />
          Gastos
        </button>
      </div>

      <section className="history-filters">
        <div className="history-section-title">
          <Filter size={18} />
          <h3>Filtros de búsqueda</h3>
        </div>

        <div className="history-filter-grid">
          <div className="history-filter-field">
            <label htmlFor="history-date">
              <CalendarDays size={16} />
              Fecha
            </label>

            <input
              id="history-date"
              type="date"
              value={selectedDate}
              onChange={(event) =>
                setSelectedDate(event.target.value)
              }
            />
          </div>

          {activeView === "orders" && (
            <>
              <div className="history-filter-field">
                <label htmlFor="history-status">Estado</label>

                <select
                  id="history-status"
                  value={statusFilter}
                  onChange={(event) =>
                    setStatusFilter(event.target.value as StatusFilter)
                  }
                >
                  <option value="all">Todos los estados</option>
                  <option value="pending">Pendientes</option>
                  <option value="delivered">Entregados</option>
                  <option value="cancelled">Cancelados</option>
                </select>
              </div>

              <div className="history-filter-field">
                <label htmlFor="history-brand">Marca</label>

                <select
                  id="history-brand"
                  value={brandFilter}
                  onChange={(event) =>
                    setBrandFilter(event.target.value as BrandFilter)
                  }
                >
                  <option value="all">Todas las marcas</option>
                  <option value="pizza-mia">Pizza Mía</option>
                  <option value="kaames">KAAMES</option>
                </select>
              </div>
            </>
          )}
        </div>
      </section>

      {activeView === "orders" ? (
        <section className="history-results">
          <div className="history-summary">
            <div>
              <h3>Pedidos encontrados</h3>
              <p>
                {filteredOrders.length}{" "}
                {filteredOrders.length === 1 ? "pedido" : "pedidos"}
              </p>
            </div>

            <div className="history-sales">
              <span>Ventas entregadas</span>
              <strong>{formatMoney(deliveredTotal)}</strong>
            </div>
          </div>

          {filteredOrders.length === 0 ? (
            <div className="history-empty">
              <ClipboardList size={34} />
              <h3>No hay pedidos</h3>
              <p>
                No encontramos pedidos que coincidan con los filtros
                seleccionados.
              </p>
            </div>
          ) : (
            <div className="history-order-list">
              {filteredOrders.map((order) => (
                <article className="history-order-card" key={order.id}>
                  <div className="history-order-header">
                    <div>
                      <strong>
                        {order.customerName || "Cliente sin nombre"}
                      </strong>
                      <span>
                        {new Date(order.createdAt).toLocaleTimeString(
                          "es-MX",
                          {
                            hour: "2-digit",
                            minute: "2-digit",
                          }
                        )}
                      </span>
                    </div>

                    <span
                      className={`history-status history-status-${order.status}`}
                    >
                      {getStatusLabel(order.status)}
                    </span>
                  </div>

                  <div className="history-order-items">
                    {order.items.map((item) => (
                      <div key={item.id} className="history-order-item">
                        <span>
                          {item.quantity} × {item.productName}
                        </span>
                        <span>
                          {formatMoney(item.unitPrice * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="history-order-brands">
                    {Array.from(
                      new Set(order.items.map((item) => item.brand))
                    ).map((brand) => (
                      <span
                        className="history-brand-tag"
                        key={brand}
                      >
                        {brand === "pizza-mia" ? "Pizza Mía" : "KAAMES"}
                      </span>
                    ))}
                  </div>

                  <div className="history-order-footer">
                    <span>
                      {order.orderType === "delivery"
                        ? "A domicilio"
                        : "En local"}
                      {" · "}
                      {order.paymentMethod === "cash"
                        ? "Efectivo"
                        : "Tarjeta"}
                    </span>

                    <strong>{formatMoney(order.total)}</strong>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      ) : (
        <section className="history-results">
          <div className="history-summary">
            <div>
              <h3>Gastos encontrados</h3>
              <p>
                {filteredExpenses.length}{" "}
                {filteredExpenses.length === 1 ? "gasto" : "gastos"}
              </p>
            </div>

            <div className="history-sales">
              <span>Total de gastos</span>
              <strong>{formatMoney(expensesTotal)}</strong>
            </div>
          </div>

          {filteredExpenses.length === 0 ? (
            <div className="history-empty">
              <Wallet size={34} />
              <h3>No hay gastos</h3>
              <p>
                No encontramos gastos registrados en la fecha seleccionada.
              </p>
            </div>
          ) : (
            <div className="history-order-list">
              {filteredExpenses.map((expense) => (
                <article className="history-order-card" key={expense.id}>
                  <div className="history-order-header">
                    <div>
                      <strong>{expense.concept}</strong>
                      <span>{getExpenseCategoryLabel(expense.category)}</span>
                    </div>

                    <strong>{formatMoney(expense.amount)}</strong>
                  </div>

                  <div className="history-order-brands">
                    <span className="history-brand-tag">
                      {getExpenseAssignmentLabel(expense.assignment)}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}

export default History;