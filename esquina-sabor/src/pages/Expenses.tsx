
import { useState } from "react";
import type { FormEvent } from "react";
import { Wallet, Plus, CalendarDays} from "lucide-react";

import type {
  Expense,
  ExpenseType,
  ExpenseCategory,
} from "../types";

type ExpensesProps = {
  expenses: Expense[];
  onAddExpense: (expense: Expense) => void;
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

function getLocalDate() {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offset)
    .toISOString()
    .slice(0, 10);
}

function Expenses({ expenses, onAddExpense }: ExpensesProps) {
  const [date, setDate] = useState(getLocalDate());
  const [concept, setConcept] = useState("");
  const [category, setCategory] = useState<ExpenseType>("ingredients");
  const [assignment, setAssignment] =
    useState<ExpenseCategory>("shared");
  const [amount, setAmount] = useState("");

  const totalExpenses = expenses.reduce(
    (total, expense) => total + expense.amount,
    0
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const numericAmount = Number(amount);

    if (!concept.trim() || !date || numericAmount <= 0) {
      return;
    }

    const newExpense: Expense = {
      id: crypto.randomUUID(),
      date,
      concept: concept.trim(),
      category,
      assignment,
      amount: Math.round(numericAmount * 100) / 100,
    };

    onAddExpense(newExpense);

    setConcept("");
    setAmount("");
    setCategory("ingredients");
    setAssignment("shared");
    setDate(getLocalDate());
  }

  return (
    <div className="expenses-page">
      <section className="expenses-welcome">
        <div>
          <h2>Control de gastos</h2>
          <p>Registra y organiza los gastos del negocio.</p>
        </div>

        <div className="expenses-icon">
          <Wallet size={24} />
        </div>
      </section>

      <section className="expense-summary">
        <div className="expense-summary-icon">
          <Wallet size={22} />
        </div>

        <div>
          <p>Gastos registrados</p>
          <h2>{money.format(totalExpenses)}</h2>
          <span>{expenses.length} movimientos registrados</span>
        </div>
      </section>

      <section className="expense-form-section">
        <div className="expense-section-heading">
          <div>
            <h3>Nuevo gasto</h3>
            <p>Completa los datos del movimiento.</p>
          </div>
        </div>

        <form className="expense-form" onSubmit={handleSubmit}>
          <div className="form-field">
            <label htmlFor="expense-concept">Concepto</label>
            <input
              id="expense-concept"
              type="text"
              placeholder="Ej. Compra de queso y harina"
              value={concept}
              onChange={(event) => setConcept(event.target.value)}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="expense-amount">Importe</label>
            <input
              id="expense-amount"
              type="number"
              placeholder="0.00"
              min="0.01"
              step="0.01"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="expense-date">Fecha del gasto</label>
            <input
              id="expense-date"
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="expense-category">Categoría</label>
            <select
              id="expense-category"
              value={category}
              onChange={(event) =>
                setCategory(event.target.value as ExpenseType)
              }
            >
              <option value="ingredients">Ingredientes e insumos</option>
              <option value="packaging">Empaques</option>
              <option value="services">Servicios</option>
              <option value="transport">Transporte</option>
              <option value="maintenance">Mantenimiento</option>
              <option value="other">Otros</option>
            </select>
          </div>

          <div className="form-field">
            <label>¿A qué marca corresponde?</label>

            <div className="expense-assignment-options">
              <button
                type="button"
                className={`expense-assignment-button pizza ${
                  assignment === "pizza-mia" ? "selected" : ""
                }`}
                onClick={() => setAssignment("pizza-mia")}
              >
                Pizza Mía
              </button>

              <button
                type="button"
                className={`expense-assignment-button kaames ${
                  assignment === "kaames" ? "selected" : ""
                }`}
                onClick={() => setAssignment("kaames")}
              >
                KAAMES
              </button>

              <button
                type="button"
                className={`expense-assignment-button shared ${
                  assignment === "shared" ? "selected" : ""
                }`}
                onClick={() => setAssignment("shared")}
              >
                Compartido
              </button>
            </div>

            <p className="expense-assignment-hint">
              {assignment === "shared"
                ? "Este gasto se dividirá 50/50 entre ambas marcas."
                : `Este gasto se asignará únicamente a ${assignmentLabels[assignment]}.`}
            </p>
          </div>

          <button type="submit" className="save-expense-button">
            <Plus size={18} />
            Registrar gasto
          </button>
        </form>
      </section>

      <section className="expense-history-section">
        <div className="expense-section-heading">
          <div>
            <h3>Movimientos recientes</h3>
            <p>Gastos registrados en el negocio.</p>
          </div>
        </div>

        {expenses.length === 0 ? (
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
            {[...expenses]
              .sort((a, b) => b.date.localeCompare(a.date))
              .map((expense) => (
                <article className="expense-card" key={expense.id}>
                  <div className="expense-card-main">
                    <div>
                      <h4>{expense.concept}</h4>
                      <span>
                        {new Date(
                          `${expense.date}T12:00:00`
                        ).toLocaleDateString("es-MX", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </div>

                    <strong>{money.format(expense.amount)}</strong>
                  </div>

                  <div className="expense-card-details">
                    <span>{categoryLabels[expense.category]}</span>
                    <span className={`expense-tag ${expense.assignment}`}>
                      {assignmentLabels[expense.assignment]}
                    </span>
                  </div>
                </article>
              ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default Expenses;
