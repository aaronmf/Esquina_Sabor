
import { CalendarDays } from "lucide-react";
import type { Expense, ExpenseType, ExpenseCategory } from "../../types";

type RecentExpensesProps = {
  expenses: Expense[];
};

const money = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
});

const categoryLabels: Record<ExpenseType, string> = {
  ingredients: "Ingredientes e insumos",
  packaging: "Empaques",
  services: "Servicios",
  transport: "Transporte",
  maintenance: "Mantenimiento",
  other: "Otros",
};

const assignmentLabels: Record<ExpenseCategory, string> = {
  "pizza-mia": "Pizza Mía",
  kaames: "KAAMES",
  shared: "Compartido",
};

function RecentExpenses({ expenses }: RecentExpensesProps) {
  // Los gastos se agregan al final del arreglo.
  // Por eso reverse() muestra primero los últimos registrados.
  const recentExpenses = [...expenses]
    .reverse()
    .slice(0, 5);

  return (
    <section className="dashboard-section">
      <div className="section-heading">
        <div>
          <h3>Gastos de hoy</h3>
          <p>Últimos gastos registrados</p>
        </div>
      </div>

      {recentExpenses.length === 0 ? (
        <div className="empty-expenses">
          <div className="empty-orders-icon">
            <CalendarDays size={26} />
          </div>

          <h4>Aún no hay gastos</h4>
          <p>
            Cuando registres un gasto, aparecerá aquí.
          </p>
        </div>
      ) : (
        <div className="expense-list">
          {recentExpenses.map((expense) => (
            <article className="expense-card" key={expense.id}>
              <div className="expense-card-main">
                <div>
                  <h4>{expense.concept}</h4>
                  <span>
                    {categoryLabels[expense.category]}
                  </span>
                </div>

                <strong>{money.format(expense.amount)}</strong>
              </div>

              <div className="expense-card-details">
                <span>Registrado hoy</span>

                <span
                  className={`expense-tag ${expense.assignment}`}
                >
                  {assignmentLabels[expense.assignment]}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default RecentExpenses;
