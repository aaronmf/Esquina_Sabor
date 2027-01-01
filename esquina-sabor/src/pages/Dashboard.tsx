
import {
  TrendingUp,
  Wallet,
  Banknote,
  ClipboardList,
} from "lucide-react";

import type { Order, Expense } from "../types";

import { getLocalDateKey } from "../utils/orders.utils";

import SummaryCard from "../components/dashboard/SummaryCard";
import BrandBalance from "../components/dashboard/BrandBalance";
import RecentOrders from "../components/dashboard/RecentOrders";
import RecentExpenses from "../components/dashboard/RecentExpenses";

type DashboardProps = {
  orders: Order[];
  expenses: Expense[];
};

const money = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
});

function Dashboard({ orders, expenses }: DashboardProps) {
  const today = getLocalDateKey(new Date());

  // Todos los pedidos registrados hoy.
  const todayOrders = orders.filter((order) => {
    const date = new Date(order.createdAt);

    return (
      !Number.isNaN(date.getTime()) &&
      getLocalDateKey(date) === today
    );
  });

  // Pedidos pendientes de hoy.
  const pendingOrders = todayOrders.filter(
    (order) => order.status === "pending"
  );

  // Solo pedidos entregados de hoy.
  const deliveredOrders = todayOrders.filter(
    (order) => order.status === "delivered"
  );

  // Solo gastos registrados hoy.
  const todayExpenses = expenses.filter(
    (expense) => expense.date === today
  );

  // Ventas por marca y forma de pago.
  const sales = {
    "pizza-mia": { cash: 0, card: 0 },
    kaames: { cash: 0, card: 0 },
  };

  deliveredOrders.forEach((order) => {
    order.items.forEach((item) => {
      const itemAmount = Math.round(
        item.quantity * item.unitPrice * 100
      );

      sales[item.brand][order.paymentMethod] += itemAmount;
    });
  });

  // Gastos por marca, trabajando en centavos.
  const brandExpenses = {
    "pizza-mia": 0,
    kaames: 0,
  };

  let totalExpensesCents = 0;

  todayExpenses.forEach((expense) => {
    const amountCents = Math.round(expense.amount * 100);

    totalExpensesCents += amountCents;

    if (expense.assignment === "pizza-mia") {
      brandExpenses["pizza-mia"] += amountCents;
    } else if (expense.assignment === "kaames") {
      brandExpenses.kaames += amountCents;
    } else {
      // Si sobra un centavo, se asigna a Pizza Mía.
      brandExpenses["pizza-mia"] += Math.ceil(amountCents / 2);
      brandExpenses.kaames += Math.floor(amountCents / 2);
    }
  });

  const pizzaSales =
    sales["pizza-mia"].cash + sales["pizza-mia"].card;

  const kaamesSales =
    sales.kaames.cash + sales.kaames.card;

  const totalSales = pizzaSales + kaamesSales;

  const totalBalance = totalSales - totalExpensesCents;

  const pizzaBalance =
    pizzaSales - brandExpenses["pizza-mia"];

  const kaamesBalance =
    kaamesSales - brandExpenses.kaames;

  return (
    <div className="dashboard">
      <section className="dashboard-welcome">
        <div>
          <h2>¡Buen día!</h2>
          <p>Este es el resumen de tu negocio.</p>
        </div>

        <span className="operation-status">
          <span className="status-dot"></span>
          En operación
        </span>
      </section>

      <section className="summary-grid">
        <SummaryCard
          title="Ventas de hoy"
          amount={money.format(totalSales / 100)}
          description="Pedidos entregados"
          icon={TrendingUp}
          color="green"
        />

        <SummaryCard
          title="Gastos de hoy"
          amount={money.format(totalExpensesCents / 100)}
          description={`${todayExpenses.length} gastos registrados`}
          icon={Wallet}
          color="yellow"
        />

        <SummaryCard
          title="Balance general"
          amount={money.format(totalBalance / 100)}
          description="Ventas menos gastos"
          icon={Banknote}
          color="blue"
        />

        <SummaryCard
          title="Pedidos de hoy"
          amount={String(todayOrders.length)}
          description={`${pendingOrders.length} pendientes`}
          icon={ClipboardList}
          color="blue"
        />
      </section>

      <BrandBalance
        pizza={{
          cash: sales["pizza-mia"].cash,
          card: sales["pizza-mia"].card,
          expenses: brandExpenses["pizza-mia"],
          balance: pizzaBalance,
        }}
        kaames={{
          cash: sales.kaames.cash,
          card: sales.kaames.card,
          expenses: brandExpenses.kaames,
          balance: kaamesBalance,
        }}
      />

      <section className="dashboard-activity-grid">
        <RecentOrders orders={todayOrders} />
        <RecentExpenses expenses={todayExpenses} />
      </section>
    </div>
  );
}

export default Dashboard;
