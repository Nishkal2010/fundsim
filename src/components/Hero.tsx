import React from "react";
import { motion } from "framer-motion";
import { CheckCircle, XCircle } from "lucide-react";
import { FundSimLogo } from "./FundSimLogo";

const competitors = [
  {
    name: "Wall Street Prep",
    price: "$499–$1,497",
    interactive: false,
    depth: "IB + PE only. No VC. Videos + PDFs.",
  },
  {
    name: "Breaking Into Wall Street",
    price: "$497–$1,497",
    interactive: false,
    depth: "IB-focused. Very thin on VC. Passive video.",
  },
  {
    name: "CFI",
    price: "$497/yr",
    interactive: false,
    depth: "Generalist. No PE/VC simulation depth.",
  },
  {
    name: "SimCap",
    price: "Gated / invite",
    interactive: true,
    depth: "VC only. No PE or IB. Not self-serve.",
  },
  {
    name: "Textbooks / Excel",
    price: "$80–$200",
    interactive: false,
    depth: "Static. No feedback. High skill barrier.",
  },
];

interface HeroProps {
  onStart: () => void;
}

export function Hero({ onStart }: HeroProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full flex flex-col items-center px-6 py-14"
      style={{
        background: "linear-gradient(180deg, #0c0d10 0%, #0D1424 100%)",
      }}
    >
      <div className="w-full max-w-5xl">
        <div className="text-center mb-8">
          <div
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold mb-4"
            style={{
              background: "rgba(224, 82, 79,0.08)",
              color: "#ec7e7b",
              border: "1px solid rgba(224, 82, 79,0.2)",
            }}
          >
            <XCircle size={11} />
            THE HONEST COMPARISON
          </div>
          <h2 className="font-serif text-3xl md:text-4xl text-[#ece9e2] leading-tight mb-3">
            Why pay $1,499 for a course{" "}
            <span style={{ color: "#d9be7a", fontStyle: "italic" }}>
              when you can simulate the deal?
            </span>
          </h2>
          <p className="text-sm text-[#7d808a] max-w-xl mx-auto">
            Every competitor teaches you <em>about</em> finance. FundSim makes
            you <em>do</em> it.
          </p>
        </div>

        <div
          className="rounded-2xl overflow-hidden"
          style={{ border: "1px solid #1b1d22" }}
        >
          {/* Table header */}
          <div
            className="grid"
            style={{
              gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr 1fr",
              background: "#0e1014",
              borderBottom: "1px solid #1b1d22",
              padding: "12px 20px",
            }}
          >
            {[
              "Platform",
              "Price",
              "PE+VC+IB",
              "Live Models",
              "Qual. Scores",
              "Free",
            ].map((h, i) => (
              <span
                key={h}
                className={`text-xs font-semibold uppercase tracking-wide ${i > 0 ? "text-center" : ""}`}
                style={{ color: "#3a3d45" }}
              >
                {h}
              </span>
            ))}
          </div>

          {/* Competitor rows */}
          {competitors.map((c, i) => (
            <div
              key={c.name}
              className="grid items-center"
              style={{
                gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr 1fr",
                padding: "14px 20px",
                background: i % 2 === 0 ? "#0c0d10" : "rgba(17,24,39,0.5)",
                borderBottom: "1px solid rgba(31,41,55,0.6)",
              }}
            >
              <div>
                <span
                  className="text-sm font-medium"
                  style={{ color: "#a6a8b0" }}
                >
                  {c.name}
                </span>
                <span
                  className="block text-[11px] mt-0.5"
                  style={{ color: "#3a3d45" }}
                >
                  {c.depth}
                </span>
              </div>
              <span
                className="text-xs text-center font-mono"
                style={{ color: "#7d808a" }}
              >
                {c.price}
              </span>
              <div className="flex justify-center">
                <XCircle size={15} color="#e0524f" />
              </div>
              <div className="flex justify-center">
                {c.interactive ? (
                  <CheckCircle size={15} color="#4bcb98" />
                ) : (
                  <XCircle size={15} color="#e0524f" />
                )}
              </div>
              <div className="flex justify-center">
                <XCircle size={15} color="#e0524f" />
              </div>
              <div className="flex justify-center">
                <XCircle size={15} color="#e0524f" />
              </div>
            </div>
          ))}

          {/* FundSim row */}
          <div
            className="grid items-center"
            style={{
              gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr 1fr",
              padding: "16px 20px",
              background: "rgba(198, 161, 75,0.08)",
              borderTop: "1px solid rgba(198, 161, 75,0.25)",
            }}
          >
            <div className="flex items-center gap-2">
              <FundSimLogo size={20} />
              <div>
                <span
                  className="text-sm font-bold"
                  style={{ color: "#ece9e2" }}
                >
                  FundSim
                </span>
                <span
                  className="ml-2 text-[10px] font-bold px-1.5 py-0.5 rounded"
                  style={{
                    background: "rgba(198, 161, 75,0.2)",
                    color: "#d9be7a",
                    border: "1px solid rgba(198, 161, 75,0.3)",
                  }}
                >
                  YOU ARE HERE
                </span>
                <span
                  className="block text-[11px] mt-0.5"
                  style={{ color: "#c6a14b" }}
                >
                  Live PE + VC + IB — qualitative + quantitative
                </span>
              </div>
            </div>
            <span
              className="text-sm text-center font-bold"
              style={{ color: "#4bcb98" }}
            >
              $0
            </span>
            <div className="flex justify-center">
              <CheckCircle size={15} color="#4bcb98" />
            </div>
            <div className="flex justify-center">
              <CheckCircle size={15} color="#4bcb98" />
            </div>
            <div className="flex justify-center">
              <CheckCircle size={15} color="#4bcb98" />
            </div>
            <div className="flex justify-center">
              <CheckCircle size={15} color="#4bcb98" />
            </div>
          </div>
        </div>

        {/* Stat strip */}
        <div className="grid grid-cols-3 gap-4 mt-6">
          {[
            { value: "28+", label: "Interactive modules", color: "#d9be7a" },
            {
              value: "3",
              label: "Career tracks: PE, VC, IB",
              color: "#4bcb98",
            },
            { value: "$0", label: "Cost. Free forever.", color: "#e8913a" },
          ].map(({ value, label, color }) => (
            <div
              key={label}
              className="text-center py-4 px-3 rounded-xl"
              style={{
                background: "rgba(17,24,39,0.6)",
                border: "1px solid #1b1d22",
              }}
            >
              <div
                className="text-2xl font-bold font-serif mb-1"
                style={{ color }}
              >
                {value}
              </div>
              <div className="text-xs" style={{ color: "#7d808a" }}>
                {label}
              </div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="flex justify-center mt-8">
          <button
            onClick={onStart}
            style={{
              background: "linear-gradient(135deg, #c6a14b, #c6a14b)",
              border: "none",
              borderRadius: 12,
              padding: "12px 32px",
              color: "#fff",
              fontSize: 15,
              fontWeight: 600,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            Pick your simulator
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path
                d="M3 8h10M9 4l4 4-4 4"
                stroke="white"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      </div>
    </motion.div>
  );
}
