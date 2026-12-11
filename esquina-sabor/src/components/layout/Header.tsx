
import { Pizza, CalendarDays } from "lucide-react";

function Header() {
  return (
    <header className="app-header">

      <div className="brand">
        <div className="brand-icon">
          <Pizza size={24} />
        </div>

        <div>
          <h1>La Esquina del Sabor</h1>
          <p>Panel de administración</p>
        </div>
      </div>

      <div className="header-date">
        <CalendarDays size={16} />
        <span>Hoy</span>
      </div>

    </header>
  );
}

export default Header;
