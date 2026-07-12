import React, { useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { X, Search } from "lucide-react";
import { glossaryEntries } from "../data/glossary";

interface GlossaryProps {
  open: boolean;
  onClose: () => void;
}

export function Glossary({ open, onClose }: GlossaryProps) {
  const [query, setQuery] = useState("");
  const [hoveredTerm, setHoveredTerm] = useState<string | null>(null);

  const filtered = glossaryEntries.filter(
    (e) =>
      e.term.toLowerCase().includes(query.toLowerCase()) ||
      e.definition.toLowerCase().includes(query.toLowerCase()),
  );

  return createPortal(
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 200,
              background: "rgba(0,0,0,0.6)",
              backdropFilter: "blur(4px)",
            }}
            onClick={onClose}
          />
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            style={{
              position: "fixed",
              top: 0,
              right: 0,
              bottom: 0,
              zIndex: 201,
              width: "100%",
              maxWidth: 384,
              display: "flex",
              flexDirection: "column",
              background: "#141519",
              borderLeft: "1px solid #2b2d34",
            }}
          >
            <div
              className="flex items-center justify-between px-5 py-4"
              style={{ borderBottom: "1px solid #2b2d34" }}
            >
              <div>
                <h2
                  className="text-base font-semibold"
                  style={{ color: "#ece9e2" }}
                >
                  Glossary
                </h2>
                <p className="text-xs" style={{ color: "#7d808a" }}>
                  PE/VC terms explained
                </p>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg"
                style={{
                  color: "#a6a8b0",
                  background: "#1b1d22",
                  border: "1px solid #2b2d34",
                  cursor: "pointer",
                  transition: "all 0.18s ease",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.background =
                    "#2b2d34";
                  (e.currentTarget as HTMLButtonElement).style.color =
                    "#ece9e2";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.background =
                    "#1b1d22";
                  (e.currentTarget as HTMLButtonElement).style.color =
                    "#a6a8b0";
                }}
              >
                <X size={16} />
              </button>
            </div>

            <div
              className="px-5 py-3"
              style={{ borderBottom: "1px solid #2b2d34" }}
            >
              <div className="relative">
                <Search
                  size={14}
                  className="absolute left-3 top-1/2 -translate-y-1/2"
                  style={{ color: "#7d808a" }}
                />
                <input
                  type="text"
                  placeholder="Search terms..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-2 text-sm rounded-lg outline-none"
                  style={{
                    background: "#1b1d22",
                    border: "1px solid #2b2d34",
                    color: "#ece9e2",
                    transition: "border-color 0.18s",
                  }}
                  onFocus={(e) => (e.target.style.borderColor = "#c6a14b")}
                  onBlur={(e) => (e.target.style.borderColor = "#2b2d34")}
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-3 space-y-2">
              {filtered.map((entry) => (
                <div
                  key={entry.term}
                  className="rounded-lg p-3"
                  style={{
                    background:
                      hoveredTerm === entry.term ? "#263347" : "#1b1d22",
                    border: `1px solid ${hoveredTerm === entry.term ? "rgba(198, 161, 75,0.3)" : "#2b2d34"}`,
                    transform:
                      hoveredTerm === entry.term
                        ? "translateX(3px)"
                        : "translateX(0)",
                    transition: "all 0.18s cubic-bezier(0.4,0,0.2,1)",
                    cursor: "default",
                  }}
                  onMouseEnter={() => setHoveredTerm(entry.term)}
                  onMouseLeave={() => setHoveredTerm(null)}
                >
                  <div
                    className="text-sm font-semibold mb-1"
                    style={{
                      color: hoveredTerm === entry.term ? "#e4ce97" : "#d9be7a",
                      transition: "color 0.18s",
                    }}
                  >
                    {entry.term}
                  </div>
                  <div
                    className="text-xs leading-relaxed"
                    style={{ color: "#a6a8b0" }}
                  >
                    {entry.definition}
                  </div>
                </div>
              ))}
              {filtered.length === 0 && (
                <div
                  className="text-center text-sm py-8"
                  style={{ color: "#7d808a" }}
                >
                  No matching terms
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body,
  );
}
