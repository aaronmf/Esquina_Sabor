
import { Pizza, ShoppingBag } from "lucide-react";

type BrandFigures = {
  cash: number;
  card: number;
  expenses: number;
  balance: number;
};

type BrandBalanceProps = {
  pizza: BrandFigures;
  kaames: BrandFigures;
};

const money = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
});

function BrandBalance({ pizza, kaames }: BrandBalanceProps) {
  return (
    <section className="dashboard-section">
      <div className="section-heading">
        <div>
          <h3>Balance por marca</h3>
          <p>Ingresos y gastos de hoy</p>
        </div>
      </div>

      <div className="brand-balance-grid">
        <article className="brand-balance-card">
          <div className="brand-card-heading">
            <div className="brand-logo pizza-color">
              <Pizza size={20} />
            </div>
            <h4>Pizza Mía</h4>
          </div>

          <div className="payment-row">
            <span>Efectivo</span>
            <strong>{money.format(pizza.cash / 100)}</strong>
          </div>

          <div className="payment-row">
            <span>Tarjeta</span>
            <strong>{money.format(pizza.card / 100)}</strong>
          </div>

          <div className="payment-row">
            <span>Gastos</span>
            <strong className="expense-amount">
              {money.format(pizza.expenses / 100)}
            </strong>
          </div>

          <div className="brand-total">
            <span>Balance neto</span>
            <strong>{money.format(pizza.balance / 100)}</strong>
          </div>
        </article>

        <article className="brand-balance-card">
          <div className="brand-card-heading">
            <div className="brand-logo kaames-color">
              <ShoppingBag size={20} />
            </div>
            <h4>KAAMES</h4>
          </div>

          <div className="payment-row">
            <span>Efectivo</span>
            <strong>{money.format(kaames.cash / 100)}</strong>
          </div>

          <div className="payment-row">
            <span>Tarjeta</span>
            <strong>{money.format(kaames.card / 100)}</strong>
          </div>

          <div className="payment-row">
            <span>Gastos</span>
            <strong className="expense-amount">
              {money.format(kaames.expenses / 100)}
            </strong>
          </div>

          <div className="brand-total">
            <span>Balance neto</span>
            <strong>{money.format(kaames.balance / 100)}</strong>
          </div>
        </article>
      </div>
    </section>
  );
}

export default BrandBalance;
