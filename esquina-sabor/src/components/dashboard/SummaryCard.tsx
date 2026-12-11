import type { LucideIcon } from "lucide-react";

type SummaryCardProps = {
  title: string;
  amount: string;
  description: string;
  icon: LucideIcon;
  color: string;
};

function SummaryCard({
  title,
  amount,
  description,
  icon: Icon,
  color,
}: SummaryCardProps) {
  return (
    <article className="summary-card">
      <div className={`summary-icon ${color}`}>
        <Icon size={21} />
      </div>

      <p className="summary-title">{title}</p>
      <h3 className="summary-amount">{amount}</h3>
      <span className="summary-description">{description}</span>
    </article>
  );
}

export default SummaryCard;