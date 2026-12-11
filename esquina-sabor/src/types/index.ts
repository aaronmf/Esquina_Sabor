export type AppTab = "inicio" | "pedidos" | "gastos" | "historial";

export type Brand = "pizza-mia" | "kaames";

export type PaymentMethod = "cash" | "card";

export type ExpenseCategory = Brand | "shared";

export type OrderStatus = "pending" | "delivered" | "cancelled";

export type OrderType = "delivery" | "local";

export type OrderItem = {
  id: string;
  productName: string;
  brand: Brand;
  quantity: number;
  unitPrice: number;
};

export type Order = {
  id: string;
  createdAt: string;
  items: OrderItem[];
  paymentMethod: PaymentMethod;
  orderType: OrderType;
  address: string;
  takenBy: string;
  status: OrderStatus;
  total: number;
};

export type ExpenseType =
  | "ingredients"
  | "packaging"
  | "services"
  | "transport"
  | "maintenance"
  | "other";

export type Expense = {
  id: string;
  date: string;
  concept: string;
  category: ExpenseType;
  assignment: ExpenseCategory;
  amount: number;
};
