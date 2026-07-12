import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useDECA } from "./DECAFinanceSuite";
import {
  getVisibleSteps,
  STEP_LABELS,
  EVENT_CONFIG,
} from "./config/eventConfig";

import { Step0_EventSelector } from "./steps/Step0_EventSelector";
import { Step1_BusinessOverview } from "./steps/Step1_BusinessOverview";
import { Step2_Assumptions } from "./steps/Step2_Assumptions";
import { Step3_StartupCosts } from "./steps/Step3_StartupCosts";
import { Step4_IncomeStatement } from "./steps/Step4_IncomeStatement";
import { Step5_CashFlow } from "./steps/Step5_CashFlow";
import { Step6_BalanceSheet } from "./steps/Step6_BalanceSheet";
import { Step7_ThreeYearPlan } from "./steps/Step7_ThreeYearPlan";
import { Step8_CapitalNeeds } from "./steps/Step8_CapitalNeeds";
import { Step9_BreakEven } from "./steps/Step9_BreakEven";
import { Step10_Sensitivity } from "./steps/Step10_Sensitivity";
import { Step11_ImplementationBudget } from "./steps/Step11_ImplementationBudget";
import { Step12_InternationalFinance } from "./steps/Step12_InternationalFinance";
import { Step13_CurrentFinancials } from "./steps/Step13_CurrentFinancials";
import { Step14_Review } from "./steps/Step14_Review";

interface Props {
  onBackToLanding: () => void;
}

const STEP_COMPONENTS: Record<number, React.ComponentType> = {
  0: Step0_EventSelector,
  1: Step1_BusinessOverview,
  2: Step2_Assumptions,
  3: Step3_StartupCosts,
  4: Step4_IncomeStatement,
  5: Step5_CashFlow,
  6: Step6_BalanceSheet,
  7: Step7_ThreeYearPlan,
  8: Step8_CapitalNeeds,
  9: Step9_BreakEven,
  10: Step10_Sensitivity,
  11: Step11_ImplementationBudget,
  12: Step12_InternationalFinance,
  13: Step13_CurrentFinancials,
  14: Step14_Review,
};

export function DECAWizard({ onBackToLanding }: Props) {
  const {
    state,
    dispatch,
    computed,
    assignmentMode,
    setAssignmentMode,
    parametersLocked,
    setParametersLocked,
  } = useDECA();
  const { currentStep, eventCode } = state;
  const { validations } = computed;

  // Defense text required before printing in assignment mode
  const [defenseText, setDefenseText] = React.useState("");

  const visibleSteps = getVisibleSteps(eventCode);
  const currentIndex = visibleSteps.indexOf(currentStep);
  const totalSteps = visibleSteps.length;
  const progressPct =
    totalSteps > 1 ? (currentIndex / (totalSteps - 1)) * 100 : 0;

  const errorCount = validations.filter(
    (v) => !v.passed && v.severity === "error",
  ).length;
  const warningCount = validations.filter(
    (v) => !v.passed && v.severity === "warning",
  ).length;
  const passedCount = validations.filter((v) => v.passed).length;

  const canGoBack = currentIndex > 0;
  const canGoNext = currentIndex < totalSteps - 1;

  function goNext() {
    if (canGoNext) {
      dispatch({ type: "SET_STEP", payload: visibleSteps[currentIndex + 1] });
    }
  }

  function goBack() {
    if (canGoBack) {
      dispatch({ type: "SET_STEP", payload: visibleSteps[currentIndex - 1] });
    }
  }

  const StepComponent = STEP_COMPONENTS[currentStep] ?? Step0_EventSelector;
  const eventCfg = eventCode ? EVENT_CONFIG[eventCode] : null;

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: "#0c0d10" }}
    >
      {/* ── Top bar — matches main site Header style ── */}
      <div
        className="sticky top-0 z-50 px-6 py-3 flex items-center justify-between gap-4"
        style={{
          background: "#141519",
          borderBottom: "1px solid #2b2d34",
        }}
      >
        {/* Left: brand breadcrumb */}
        <div className="flex items-center gap-2 shrink-0">
          <span
            className="font-serif leading-none tracking-tight"
            style={{ fontSize: "18px", color: "#ece9e2" }}
          >
            FundSim
          </span>
          <span style={{ color: "#3a3d45", fontSize: "14px" }}>/</span>
          <span
            className="text-xs font-bold tracking-widest px-2 py-1 rounded"
            style={{
              background: "rgba(198, 161, 75,0.15)",
              color: "#d9be7a",
              border: "1px solid rgba(198, 161, 75,0.3)",
              fontFamily: "monospace",
            }}
          >
            DECA SUITE
          </span>
          {eventCode && (
            <span
              className="text-xs px-2 py-1 rounded font-bold"
              style={{
                background: "rgba(212,175,55,0.1)",
                color: "#c6a14b",
                border: "1px solid rgba(212,175,55,0.25)",
                fontFamily: "monospace",
              }}
            >
              {eventCode}
            </span>
          )}
        </div>

        {/* Center: progress bar */}
        <div className="flex-1 max-w-lg">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs" style={{ color: "#7d808a" }}>
              Step {currentIndex + 1} of {totalSteps}
            </span>
            <span className="text-xs" style={{ color: "#7d808a" }}>
              {Math.round(progressPct)}% complete
            </span>
          </div>
          <div
            className="h-1.5 rounded-full overflow-hidden"
            style={{ background: "#1b1d22" }}
          >
            <motion.div
              className="h-full rounded-full"
              style={{
                background: "linear-gradient(90deg, #c6a14b, #d9be7a)",
              }}
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>

        {/* Right: assignment mode + validation status + exit */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Assignment Mode toggle — instructor-facing */}
          {!assignmentMode ? (
            <button
              onClick={() => setAssignmentMode(true)}
              className="text-xs px-2 py-1 rounded-lg"
              style={{
                background: "rgba(245,158,11,0.08)",
                color: "#e8913a",
                border: "1px solid rgba(245,158,11,0.25)",
                cursor: "pointer",
                transition: "all 0.18s ease",
              }}
              title="Enable Assignment Mode — locks parameters and requires written assumption defense before printing"
            >
              Instructor
            </button>
          ) : (
            <div className="flex items-center gap-1">
              <span
                className="text-xs px-2 py-1 rounded-lg font-bold"
                style={{
                  background: "rgba(245,158,11,0.15)",
                  color: "#e8913a",
                  border: "1px solid rgba(245,158,11,0.4)",
                }}
              >
                Assignment Mode
              </span>
              <button
                onClick={() => {
                  setParametersLocked(!parametersLocked);
                }}
                className="text-xs px-2 py-1 rounded-lg"
                style={{
                  background: parametersLocked
                    ? "rgba(224, 82, 79,0.1)"
                    : "rgba(31, 169, 113,0.08)",
                  color: parametersLocked ? "#e0524f" : "#1fa971",
                  border: parametersLocked
                    ? "1px solid rgba(224, 82, 79,0.3)"
                    : "1px solid rgba(31, 169, 113,0.25)",
                  cursor: "pointer",
                  transition: "all 0.18s ease",
                }}
                title={
                  parametersLocked
                    ? "Unlock parameters"
                    : "Lock parameters so students cannot change them"
                }
              >
                {parametersLocked ? "Locked" : "Lock Params"}
              </button>
              <button
                onClick={() => {
                  setAssignmentMode(false);
                  setParametersLocked(false);
                }}
                className="text-xs px-2 py-1 rounded-lg"
                style={{
                  background: "rgba(55,65,81,0.4)",
                  color: "#7d808a",
                  border: "1px solid #2b2d34",
                  cursor: "pointer",
                }}
              >
                ✕
              </button>
            </div>
          )}

          {errorCount > 0 && (
            <span
              className="text-xs px-2 py-1 rounded font-bold"
              style={{
                background: "rgba(224, 82, 79,0.1)",
                color: "#e0524f",
                border: "1px solid rgba(224, 82, 79,0.25)",
              }}
            >
              {errorCount} error{errorCount > 1 ? "s" : ""}
            </span>
          )}
          {warningCount > 0 && (
            <span
              className="text-xs px-2 py-1 rounded font-bold"
              style={{
                background: "rgba(245,158,11,0.1)",
                color: "#e8913a",
                border: "1px solid rgba(245,158,11,0.25)",
              }}
            >
              {warningCount} warning{warningCount > 1 ? "s" : ""}
            </span>
          )}
          {errorCount === 0 && warningCount === 0 && passedCount > 0 && (
            <span
              className="text-xs px-2 py-1 rounded font-bold"
              style={{
                background: "rgba(31, 169, 113,0.1)",
                color: "#1fa971",
                border: "1px solid rgba(31, 169, 113,0.25)",
              }}
            >
              ✓ {passedCount} checks passed
            </span>
          )}
          <a
            href="#status"
            className="text-xs px-2 py-1 rounded-lg"
            style={{
              color: "#7d808a",
              textDecoration: "none",
              border: "1px solid transparent",
              transition: "all 0.18s ease",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLAnchorElement).style.color = "#a6a8b0";
              (e.currentTarget as HTMLAnchorElement).style.borderColor =
                "#2b2d34";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLAnchorElement).style.color = "#7d808a";
              (e.currentTarget as HTMLAnchorElement).style.borderColor =
                "transparent";
            }}
            title="Service uptime and SLA"
          >
            Status
          </a>
          <button
            onClick={onBackToLanding}
            className="text-xs px-3 py-1.5 rounded-lg"
            style={{
              background: "rgba(55,65,81,0.5)",
              color: "#a6a8b0",
              border: "1px solid #2b2d34",
              cursor: "pointer",
              transition: "all 0.18s ease",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.color = "#ece9e2";
              (e.currentTarget as HTMLButtonElement).style.background =
                "#2b2d34";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.color = "#a6a8b0";
              (e.currentTarget as HTMLButtonElement).style.background =
                "rgba(55,65,81,0.5)";
            }}
          >
            ← Exit
          </button>
        </div>
      </div>

      {/* ── Step pill nav (horizontal scroll) — matches TabBar style ── */}
      <div
        className="px-6 py-2 overflow-x-auto flex items-center gap-1"
        style={{
          borderBottom: "1px solid #2b2d34",
          background: "#141519",
        }}
      >
        {visibleSteps.map((stepNum, idx) => {
          const isActive = stepNum === currentStep;
          const isDone = idx < currentIndex;
          return (
            <button
              key={stepNum}
              onClick={() => dispatch({ type: "SET_STEP", payload: stepNum })}
              className="relative shrink-0 px-3 py-2 rounded text-xs font-medium transition-all"
              style={{
                background: isActive
                  ? "rgba(198, 161, 75,0.1)"
                  : isDone
                    ? "rgba(31, 169, 113,0.08)"
                    : "transparent",
                color: isActive ? "#d9be7a" : isDone ? "#1fa971" : "#7d808a",
                border: isActive
                  ? "1px solid rgba(198, 161, 75,0.3)"
                  : isDone
                    ? "1px solid rgba(31, 169, 113,0.2)"
                    : "1px solid transparent",
                cursor: "pointer",
              }}
            >
              {isDone ? "✓ " : ""}
              {STEP_LABELS[stepNum] ?? `Step ${stepNum}`}
              {isActive && (
                <motion.div
                  layoutId="deca-step-indicator"
                  className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full"
                  style={{
                    background: "linear-gradient(90deg, #c6a14b, #d9be7a)",
                  }}
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* ── Rubric callout (if event selected) ── */}
      {eventCfg && currentStep > 0 && (
        <div
          className="mx-6 mt-4 px-4 py-3 rounded-lg text-xs"
          style={{
            background: "rgba(198, 161, 75,0.06)",
            border: "1px solid rgba(198, 161, 75,0.2)",
            color: "#e4ce97",
          }}
        >
          <span className="font-bold" style={{ color: "#d9be7a" }}>
            {eventCfg.code} Rubric:{" "}
          </span>
          {eventCfg.rubricNotes}
        </div>
      )}

      {/* ── Step content ── */}
      <div className="flex-1 overflow-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
            className="max-w-6xl mx-auto px-6 py-6"
          >
            <StepComponent />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* ── Assignment Mode: defense gate shown above bottom nav at Review step ── */}
      {assignmentMode && currentStep === 14 && (
        <div
          className="px-6 py-4"
          style={{
            background: "rgba(245,158,11,0.04)",
            borderTop: "1px solid rgba(245,158,11,0.2)",
          }}
        >
          <p
            className="text-xs font-semibold mb-2"
            style={{ color: "#e8913a" }}
          >
            Assignment Mode — Written Assumption Defense Required
          </p>
          <p className="text-xs mb-2" style={{ color: "#a6a8b0" }}>
            Before generating your print, explain in 2–3 sentences why your key
            assumptions (revenue growth, COGS %, loan terms) are realistic for
            your specific business. Judges ask this in the oral round.
          </p>
          <textarea
            value={defenseText}
            onChange={(e) => setDefenseText(e.target.value)}
            placeholder="e.g. My 10% MoM growth rate is supported by the local market gap I identified in my competitive analysis. COGS at 30% reflects supplier quotes I obtained. The 7% loan rate matches current SBA loan averages for my state..."
            rows={3}
            style={{
              width: "100%",
              background: "#141519",
              border: `1px solid ${defenseText.trim().length >= 80 ? "rgba(31, 169, 113,0.4)" : "rgba(245,158,11,0.3)"}`,
              borderRadius: "8px",
              padding: "10px 12px",
              color: "#cfd1d6",
              fontSize: "13px",
              resize: "vertical",
              outline: "none",
              fontFamily: "inherit",
            }}
          />
          <p
            className="text-xs mt-1"
            style={{
              color: defenseText.trim().length >= 80 ? "#1fa971" : "#7d808a",
            }}
          >
            {defenseText.trim().length >= 80
              ? "Defense complete — print enabled."
              : `${defenseText.trim().length}/80 characters minimum`}
          </p>
        </div>
      )}

      {/* ── Bottom nav ── */}
      <div
        className="sticky bottom-0 px-6 py-4 flex items-center justify-between"
        style={{
          background: "#141519",
          borderTop: "1px solid #2b2d34",
        }}
      >
        <button
          onClick={goBack}
          disabled={!canGoBack}
          className="px-6 py-2.5 rounded-lg text-sm font-medium"
          style={{
            background: canGoBack ? "rgba(55,65,81,0.6)" : "rgba(31,41,55,0.3)",
            color: canGoBack ? "#cfd1d6" : "#3a3d45",
            border: `1px solid ${canGoBack ? "#2b2d34" : "#1b1d22"}`,
            cursor: canGoBack ? "pointer" : "not-allowed",
            transition: "all 0.18s ease",
          }}
        >
          ← Back
        </button>

        <span className="text-xs" style={{ color: "#3a3d45" }}>
          {STEP_LABELS[currentStep] ?? `Step ${currentStep}`}
        </span>

        {currentStep === 14 ? (
          (() => {
            // In assignment mode, print requires a written defense (≥80 chars).
            const defenseReady =
              !assignmentMode || defenseText.trim().length >= 80;
            return (
              <button
                onClick={() => {
                  if (defenseReady) window.print();
                }}
                disabled={!defenseReady}
                className="px-6 py-2.5 rounded-lg text-sm font-bold"
                style={{
                  background: defenseReady
                    ? "linear-gradient(135deg, #c6a14b, #d9be7a)"
                    : "rgba(31,41,55,0.3)",
                  color: defenseReady ? "#fff" : "#3a3d45",
                  border: "none",
                  cursor: defenseReady ? "pointer" : "not-allowed",
                  boxShadow: defenseReady
                    ? "0 0 20px rgba(198, 161, 75,0.3)"
                    : "none",
                  transition: "all 0.18s ease",
                }}
                title={
                  !defenseReady
                    ? "Complete the written assumption defense above to enable printing"
                    : undefined
                }
              >
                Print Financial Section
              </button>
            );
          })()
        ) : (
          <button
            onClick={goNext}
            disabled={!canGoNext}
            className="px-6 py-2.5 rounded-lg text-sm font-bold"
            style={{
              background: canGoNext
                ? "linear-gradient(135deg, #c6a14b, #d9be7a)"
                : "rgba(31,41,55,0.3)",
              color: canGoNext ? "#fff" : "#3a3d45",
              border: "none",
              cursor: canGoNext ? "pointer" : "not-allowed",
              boxShadow: canGoNext ? "0 0 20px rgba(198, 161, 75,0.3)" : "none",
              transition: "all 0.18s ease",
            }}
          >
            Next →
          </button>
        )}
      </div>
    </div>
  );
}
