
export type AppTab = "inicio" | "pedidos" | "gastos" | "historial";

export type Brand = "pizza-mia" | "kaames";

export type PaymentMethod = "cash" | "card";

export type ExpenseCategory = Brand | "shared";

export type OrderStatus = "pending" | "delivered" | "cancelled";

export type OrderType = "delivery" | "local";

// Categorías para organizar el catálogo
export type ProductCategory =
  | "pizzas"
  | "alitas"
  | "makis"
  | "yakimeshi"
  | "promotions"
  | "other";

// Producto individual dentro de un pedido
export type OrderItem = {
  id: string;
  productId?: string;
  productName: string;
  brand: Brand;
  category?: ProductCategory;
  quantity: number;
  unitPrice: number;
  flavor?: string;
  specifications?: string;
};

// Datos completos de un pedido
export type Order = {
  id: string;
  createdAt: string;
  items: OrderItem[];

  // Información del cliente
  customerName?: string;
  customerPhone?: string;

  // Información del pedido
  paymentMethod: PaymentMethod;
  orderType: OrderType;
  address: string;
  deliveryInstructions?: string;
  observations?: string;

  takenBy: string;
  status: OrderStatus;
  total: number;
};

// Tipos de gastos
export type ExpenseType =
  | "ingredients"
  | "packaging"
  | "services"
  | "transport"
  | "maintenance"
  | "other";

// Registro de gastos
export type Expense = {
  id: string;
  date: string;
  concept: string;
  category: ExpenseType;
  assignment: ExpenseCategory;
  amount: number;
};