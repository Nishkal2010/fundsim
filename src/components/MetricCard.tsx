import React, { useState } from "react";

interface MetricCardProps {
  label: string;
  value: string;
  description?: string;
  status?: "positive" | "negative" | "neutral";
  subtitle?: string;
}

const statusColors = {
  positive: {
    value: "#1fa971",
    bg: "rgba(31, 169, 113,0.08)",
    bgHover: "rgba(31, 169, 113,0.13)",
    border: "rgba(31, 169, 113,0.2)",
    borderHover: "rgba(31, 169, 113,0.4)",
  },
  negative: {
    value: "#e0524f",
    bg: "rgba(224, 82, 79,0.08)",
    bgHover: "rgba(224, 82, 79,0.13)",
    border: "rgba(224, 82, 79,0.2)",
    borderHover: "rgba(224, 82, 79,0.4)",
  },
  neutral: {
    value: "#d9be7a",
    bg: "rgba(198, 161, 75,0.08)",
    bgHover: "rgba(198, 161, 75,0.13)",
    border: "rgba(198, 161, 75,0.2)",
    borderHover: "rgba(198, 161, 75,0.4)",
  },
};

export function MetricCard({
  label,
  value,
  description,
  status = "neutral",
  subtitle,
}: MetricCardProps) {
  const [hovered, setHovered] = useState(false);
  const c = statusColors[status];

  return (
    <div
      role="region"
      aria-label={label}
      className="rounded-xl p-4 flex flex-col gap-1"
      style={{
        background: hovered ? c.bgHover : c.bg,
        border: `1px solid ${hovered ? c.borderHover : c.border}`,
        transform: hovered ? "translateY(-2px)" : "translateY(0)",
        boxShadow: hovered ? `0 8px 24px ${c.bg}` : "none",
        transition: "all 0.2s cubic-bezier(0.4,0,0.2,1)",
        cursor: "default",
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="text-[10px] font-semibold uppercase tracking-widest text-[#a6a8b0]">
        {label}
      </div>
      <div
        className="text-3xl font-bold tabular-nums leading-none"
        style={{ color: c.value, transition: "color 0.2s" }}
        aria-live="polite"
        aria-atomic="true"
      >
        {value}
      </div>
      {subtitle && <div className="text-xs text-[#7d808a]">{subtitle}</div>}
      {description && (
        <div className="text-xs text-[#a6a8b0] mt-1">{description}</div>
      )}
    </div>
  );
}
