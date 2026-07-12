import React from "react";
import { motion } from "framer-motion";
import { useDECA } from "../DECAFinanceSuite";
import { formatCurrency } from "../utils/decaUtils";
import {
  blank,
  colHeaders,
  downloadCSV,
  fmtUSD,
  grandTotal,
  item,
  meta,
  note,
  rule,
  section,
  subtotal,
  type CsvRow,
} from "../../../utils/csvExport";

const monoStyle: React.CSSProperties = {
  fontFamily: "monospace",
  fontSize: 13,
};

const labelStyle: React.CSSProperties = {
  fontSize: 13,
  color: "#a6a8b0",
  padding: "5px 0",
};

const boldLabelStyle: React.CSSProperties = {
  ...labelStyle,
  color: "#ece9e2",
  fontWeight: 700,
};

const totalLabelStyle: React.CSSProperties = {
  ...boldLabelStyle,
  fontSize: 15,
  color: "#7fa8de",
};

const sectionHeaderStyle: React.CSSProperties = {
  fontSize: 11,
  fontWeight: 700,
  color: "#7fa8de",
  letterSpacing: "0.08em",
  textTransform: "uppercase",
  padding: "12px 0 4px",
};

function BSRow({
  label,
  value,
  bold,
  totalRow,
  indent,
  editable,
  onEdit,
}: {
  label: string;
  value: number;
  bold?: boolean;
  totalRow?: boolean;
  indent?: boolean;
  editable?: boolean;
  onEdit?: (val: number) => void;
}) {
  const [editing, setEditing] = React.useState(false);
  const [raw, setRaw] = React.useState(String(value));

  const labelSt: React.CSSProperties = totalRow
    ? totalLabelStyle
    : bold
      ? boldLabelStyle
      : { ...labelStyle, paddingLeft: indent ? 16 : 0 };

  const valueSt: React.CSSProperties = {
    ...monoStyle,
    textAlign: "right",
    color: totalRow ? "#7fa8de" : bold ? "#ece9e2" : "#a6a8b0",
    fontWeight: totalRow || bold ? 700 : 400,
    fontSize: totalRow ? 15 : 13,
  };

  const handleBlur = () => {
    setEditing(false);
    const parsed = parseFloat(raw);
    if (!isNaN(parsed) && onEdit) onEdit(parsed);
    else setRaw(String(value));
  };

  return (
    <tr
      style={{
        borderBottom:
          bold || totalRow ? "1px solid #2b2d34" : "1px solid #1b1d22",
        background: totalRow ? "rgba(37,99,235,0.06)" : "transparent",
      }}
    >
      <td style={labelSt}>{label}</td>
      <td style={valueSt}>
        {editable && editing ? (
          <input
            autoFocus
            type="number"
            value={raw}
            onChange={(e) => setRaw(e.target.value)}
            onBlur={handleBlur}
            style={{
              background: "#1b1d22",
              border: "1px solid #3e6dc4",
              borderRadius: 4,
              color: "#ece9e2",
              fontFamily: "monospace",
              fontSize: 13,
              padding: "2px 6px",
              width: 120,
              textAlign: "right",
            }}
          />
        ) : (
          <span
            style={{ cursor: editable ? "pointer" : "default" }}
            onClick={() => {
              if (editable) {
                setRaw(String(value));
                setEditing(true);
              }
            }}
            title={editable ? "Click to edit" : undefined}
          >
            {formatCurrency(value)}
            {editable && (
              <span
                style={{
                  marginLeft: 6,
                  fontSize: 10,
                  color: "#3e6dc4",
                  opacity: 0.7,
                }}
              >
                ✎
              </span>
            )}
          </span>
        )}
      </td>
    </tr>
  );
}

function SectionHeader({ label }: { label: string }) {
  return (
    <tr>
      <td colSpan={2} style={sectionHeaderStyle}>
        {label}
      </td>
    </tr>
  );
}

function Spacer() {
  return (
    <tr>
      <td colSpan={2} style={{ padding: 6 }} />
    </tr>
  );
}

export function Step6_BalanceSheet() {
  const { computed, dispatch, state } = useDECA();
  const bs = computed.balanceSheet;

  const patchOverride = (
    field:
      | "accountsReceivable"
      | "inventory"
      | "prepaidExpenses"
      | "otherLongTermAssets"
      | "accountsPayable"
      | "accruedExpenses",
    val: number,
  ) => dispatch({ type: "SET_BS_OVERRIDES", payload: { [field]: val } });

  const exportBalanceSheetCSV = () => {
    const bizName = state.businessOverview.businessName || "My Business";
    const today = new Date().toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
    const balanceCheckMsg = bs.isBalanced
      ? "BALANCED — Assets = Liabilities + Equity"
      : `DOES NOT BALANCE — Difference: ${fmtUSD(Math.abs(bs.difference))}`;

    const rows: CsvRow[] = [
      // ── Metadata ───────────────────────────────────
      meta("Business Name", bizName),
      meta("Report", "Balance Sheet"),
      meta("As Of", "End of Year 1"),
      meta("Currency", "USD"),
      meta("Prepared", today),
      blank(),
      colHeaders("Field", "Amount (USD)"),
      blank(),
      // ── Assets ─────────────────────────────────────
      section("ASSETS"),
      blank(),
      section("  CURRENT ASSETS"),
      item("Cash & Cash Equivalents", fmtUSD(bs.cash)),
      item("Accounts Receivable", fmtUSD(bs.accountsReceivable)),
      item("Inventory", fmtUSD(bs.inventory)),
      item("Prepaid Expenses", fmtUSD(bs.prepaidExpenses)),
      blank(),
      subtotal("Total Current Assets", fmtUSD(bs.totalCurrentAssets)),
      blank(),
      blank(),
      section("  NON-CURRENT ASSETS"),
      item("Equipment (Gross)", fmtUSD(bs.equipmentGross)),
      item(
        "Less: Accumulated Depreciation",
        fmtUSD(-bs.accumulatedDepreciation),
      ),
      item("Net Equipment", fmtUSD(bs.netEquipment)),
      item("Other Long-Term Assets", fmtUSD(bs.otherLongTermAssets)),
      blank(),
      subtotal("Total Non-Current Assets", fmtUSD(bs.totalLongTermAssets)),
      blank(),
      blank(),
      grandTotal("TOTAL ASSETS", fmtUSD(bs.totalAssets)),
      blank(),
      blank(),
      // ── Liabilities ────────────────────────────────
      section("LIABILITIES"),
      blank(),
      section("  CURRENT LIABILITIES"),
      item("Accounts Payable", fmtUSD(bs.accountsPayable)),
      item(
        "Short-Term Loan Portion (due < 12 months)",
        fmtUSD(bs.shortTermLoanPortion),
      ),
      item("Accrued Expenses", fmtUSD(bs.accruedExpenses)),
      blank(),
      subtotal("Total Current Liabilities", fmtUSD(bs.totalCurrentLiabilities)),
      blank(),
      blank(),
      section("  LONG-TERM LIABILITIES"),
      item("Long-Term Debt (due > 12 months)", fmtUSD(bs.longTermDebt)),
      blank(),
      subtotal(
        "Total Long-Term Liabilities",
        fmtUSD(bs.totalLongTermLiabilities),
      ),
      blank(),
      blank(),
      grandTotal("TOTAL LIABILITIES", fmtUSD(bs.totalLiabilities)),
      blank(),
      blank(),
      // ── Equity ─────────────────────────────────────
      section("SHAREHOLDERS' EQUITY"),
      item(
        "Initial Investment (Equity + Founder Capital)",
        fmtUSD(bs.initialInvestment),
      ),
      item(
        "Retained Earnings (Cumulative Net Income)",
        fmtUSD(bs.retainedEarnings),
      ),
      blank(),
      subtotal("Total Owner Equity", fmtUSD(bs.totalOwnerEquity)),
      blank(),
      blank(),
      grandTotal(
        "TOTAL LIABILITIES & EQUITY",
        fmtUSD(bs.totalLiabilitiesAndEquity),
      ),
      blank(),
      blank(),
      // ── Balance Check ──────────────────────────────
      rule(),
      item("Balance Check", balanceCheckMsg),
      blank(),
      blank(),
      // ── Notes ──────────────────────────────────────
      rule(),
      section("NOTES"),
      note("Balance sheet as of end of Year 1."),
      note(
        "Editable fields: Accounts Receivable, Inventory, Prepaid Expenses, Other Long-Term Assets, Accounts Payable, Accrued Expenses.",
      ),
      note(
        "Cash and loan balances are auto-computed from the Cash Flow Statement.",
      ),
      note(
        "Retained Earnings = cumulative net income from the Income Statement.",
      ),
      note("Source: DECA Business Finance Suite — Balance Sheet module."),
    ];

    downloadCSV("balance_sheet.csv", rows);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      style={{ padding: "24px 0", color: "#ece9e2" }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          marginBottom: 20,
        }}
      >
        <div>
          <h2
            style={{
              fontSize: 22,
              fontWeight: 700,
              color: "#ece9e2",
              margin: 0,
            }}
          >
            Balance Sheet
          </h2>
          <p style={{ color: "#7d808a", fontSize: 13, marginTop: 4 }}>
            As of End of Year 1 — Editable fields marked with ✎
          </p>
        </div>
        <button
          onClick={exportBalanceSheetCSV}
          style={{
            background: "#1b1d22",
            border: "1px solid #2b2d34",
            borderRadius: "0.45rem",
            padding: "0.4rem 0.875rem",
            fontSize: "0.78rem",
            color: "#a6a8b0",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          ↓ Export CSV
        </button>
      </div>

      {/* Balance Check Banner */}
      <div
        style={{
          background: bs.isBalanced
            ? "rgba(31, 169, 113,0.1)"
            : "rgba(224, 82, 79,0.1)",
          border: `1px solid ${bs.isBalanced ? "#1fa971" : "#e0524f"}`,
          borderRadius: 8,
          padding: "12px 20px",
          marginBottom: 24,
          display: "flex",
          alignItems: "center",
          gap: 12,
        }}
      >
        <span style={{ fontSize: 20 }}>{bs.isBalanced ? "✅" : "❌"}</span>
        <div>
          {bs.isBalanced ? (
            <span style={{ color: "#1fa971", fontWeight: 600 }}>
              Balance Sheet Balanced. Assets = Liabilities + Equity ={" "}
              <span style={{ fontFamily: "monospace" }}>
                {formatCurrency(bs.totalAssets)}
              </span>
            </span>
          ) : (
            <span style={{ color: "#e0524f", fontWeight: 600 }}>
              BALANCE SHEET DOES NOT BALANCE. Difference:{" "}
              <span style={{ fontFamily: "monospace" }}>
                {formatCurrency(Math.abs(bs.difference))}
              </span>
              . Check retained earnings and loan balances.
            </span>
          )}
        </div>
      </div>

      {/* Two-column layout */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        {/* ASSETS */}
        <div
          style={{
            background: "#141519",
            border: "1px solid #1b1d22",
            borderRadius: 10,
            padding: "20px 24px",
          }}
        >
          <div
            style={{
              fontSize: 14,
              fontWeight: 700,
              color: "#ece9e2",
              marginBottom: 8,
              borderBottom: "2px solid #3e6dc4",
              paddingBottom: 8,
            }}
          >
            ASSETS
          </div>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <tbody>
              <SectionHeader label="Current Assets" />
              <BSRow label="Cash" value={bs.cash} indent />
              <BSRow
                label="Accounts Receivable"
                value={bs.accountsReceivable}
                indent
                editable
                onEdit={(v) => patchOverride("accountsReceivable", v)}
              />
              <BSRow
                label="Inventory"
                value={bs.inventory}
                indent
                editable
                onEdit={(v) => patchOverride("inventory", v)}
              />
              <BSRow
                label="Prepaid Expenses"
                value={bs.prepaidExpenses}
                indent
                editable
                onEdit={(v) => patchOverride("prepaidExpenses", v)}
              />
              <BSRow
                label="Total Current Assets"
                value={bs.totalCurrentAssets}
                bold
              />

              <Spacer />
              <SectionHeader label="Long-Term Assets" />
              <BSRow
                label="Equipment (Gross)"
                value={bs.equipmentGross}
                indent
              />
              <BSRow
                label="Less: Accumulated Depreciation"
                value={-bs.accumulatedDepreciation}
                indent
              />
              <BSRow
                label="Net Equipment"
                value={bs.netEquipment}
                indent
                bold
              />
              <BSRow
                label="Other Long-Term Assets"
                value={bs.otherLongTermAssets}
                indent
                editable
                onEdit={(v) => patchOverride("otherLongTermAssets", v)}
              />
              <BSRow
                label="Total Long-Term Assets"
                value={bs.totalLongTermAssets}
                bold
              />

              <Spacer />
              <BSRow label="TOTAL ASSETS" value={bs.totalAssets} totalRow />
            </tbody>
          </table>
        </div>

        {/* LIABILITIES + EQUITY */}
        <div
          style={{
            background: "#141519",
            border: "1px solid #1b1d22",
            borderRadius: 10,
            padding: "20px 24px",
          }}
        >
          <div
            style={{
              fontSize: 14,
              fontWeight: 700,
              color: "#ece9e2",
              marginBottom: 8,
              borderBottom: "2px solid #c6a14b",
              paddingBottom: 8,
            }}
          >
            LIABILITIES + EQUITY
          </div>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <tbody>
              <SectionHeader label="Current Liabilities" />
              <BSRow
                label="Accounts Payable"
                value={bs.accountsPayable}
                indent
                editable
                onEdit={(v) => patchOverride("accountsPayable", v)}
              />
              <BSRow
                label="Short-Term Loan Portion"
                value={bs.shortTermLoanPortion}
                indent
              />
              <BSRow
                label="Accrued Expenses"
                value={bs.accruedExpenses}
                indent
                editable
                onEdit={(v) => patchOverride("accruedExpenses", v)}
              />
              <BSRow
                label="Total Current Liabilities"
                value={bs.totalCurrentLiabilities}
                bold
              />

              <Spacer />
              <SectionHeader label="Long-Term Liabilities" />
              <BSRow label="Long-Term Debt" value={bs.longTermDebt} indent />
              <BSRow
                label="Total Long-Term Liabilities"
                value={bs.totalLongTermLiabilities}
                bold
              />

              <Spacer />
              <BSRow
                label="TOTAL LIABILITIES"
                value={bs.totalLiabilities}
                bold
              />

              <Spacer />
              <SectionHeader label="Owner's Equity" />
              <BSRow
                label="Initial Investment"
                value={bs.initialInvestment}
                indent
              />
              <BSRow
                label="Retained Earnings (Net Income)"
                value={bs.retainedEarnings}
                indent
              />
              <BSRow
                label="Total Owner's Equity"
                value={bs.totalOwnerEquity}
                bold
              />

              <Spacer />
              <BSRow
                label="TOTAL LIABILITIES + EQUITY"
                value={bs.totalLiabilitiesAndEquity}
                totalRow
              />
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit hint */}
      <p
        style={{
          marginTop: 16,
          color: "#7d808a",
          fontSize: 12,
          textAlign: "center",
        }}
      >
        Click any ✎ value to override. Cash and loan figures are auto-computed
        from prior steps.
      </p>
    </motion.div>
  );
}
