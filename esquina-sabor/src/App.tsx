
import { useEffect, useState } from "react";

import Header from "./components/layout/Header";
import BottomNav from "./components/layout/BottomNav";

import Dashboard from "./pages/Dashboard";
import Orders from "./pages/Orders";
import Expenses from "./pages/Expenses";
import History from "./pages/History";

import type {
  AppTab,
  Order,
  Expense,
  OrderStatus,
} from "./types";

import "./App.css";

function App() {
  const [activeTab, setActiveTab] = useState<AppTab>("inicio");

  const [orders, setOrders] = useState<Order[]>(() => {
    try {
      const savedOrders = localStorage.getItem("esquina-orders");
      return savedOrders ? JSON.parse(savedOrders) : [];
    } catch {
      return [];
    }
  });

  const [expenses, setExpenses] = useState<Expense[]>(() => {
    try {
      const savedExpenses = localStorage.getItem("esquina-expenses");
      return savedExpenses ? JSON.parse(savedExpenses) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("esquina-orders", JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem("esquina-expenses", JSON.stringify(expenses));
  }, [expenses]);

  function addOrder(order: Order) {
    setOrders((currentOrders) => [...currentOrders, order]);
  }

  function updateOrderStatus(
    orderId: string,
    status: OrderStatus
  ) {
    setOrders((currentOrders) =>
      currentOrders.map((order) =>
        order.id === orderId
          ? { ...order, status }
          : order
      )
    );
  }

  function deleteOrder(orderId: string) {
    setOrders((currentOrders) =>
      currentOrders.filter((order) => order.id !== orderId)
    );
  }

  function addExpense(expense: Expense) {
    setExpenses((currentExpenses) => [...currentExpenses, expense]);
  }

  return (
    <div className="app-container">
      <Header />

      <main className="main-content">
        {activeTab === "inicio" && (
          <Dashboard
            orders={orders}
            expenses={expenses}
          />
        )}

        {activeTab === "pedidos" && (
          <Orders
            orders={orders}
            onAddOrder={addOrder}
            onUpdateOrderStatus={updateOrderStatus}
            onDeleteOrder={deleteOrder}
          />
        )}

        {activeTab === "gastos" && (
          <Expenses
            expenses={expenses}
            onAddExpense={addExpense}
          />
        )}

        {activeTab === "historial" && <History />}
      </main>

      <BottomNav
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />
    </div>
  );
}

export default App;
