import {
  TrendingUp,
  ClipboardList,
  Wallet,
  History,
} from "lucide-react";

import type { AppTab } from "../../types";

type BottomNavProps = {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
};

function BottomNav({ activeTab, onTabChange }: BottomNavProps) {
  return (
    <nav className="bottom-nav">
      <button
        className={activeTab === "inicio" ? "nav-item active" : "nav-item"}
        onClick={() => onTabChange("inicio")}
      >
        <TrendingUp size={21} />
        <span>Inicio</span>
      </button>

      <button
        className={activeTab === "pedidos" ? "nav-item active" : "nav-item"}
        onClick={() => onTabChange("pedidos")}
      >
        <ClipboardList size={21} />
        <span>Pedidos</span>
      </button>

      <button
        className={activeTab === "gastos" ? "nav-item active" : "nav-item"}
        onClick={() => onTabChange("gastos")}
      >
        <Wallet size={21} />
        <span>Gastos</span>
      </button>

      <button
        className={activeTab === "historial" ? "nav-item active" : "nav-item"}
        onClick={() => onTabChange("historial")}
      >
        <History size={21} />
        <span>Historial</span>
      </button>
    </nav>
  );
}

export default BottomNav;