import React from 'react'; // kept
import { Bookmark, RotateCcw } from 'lucide-react';
import type { JCurveData, FundInputs } from '../../types/fund';
import { formatPercent, formatIRR, formatMultiple } from '../../utils/formatting';

interface ScenarioComparisonProps {
  currentData: JCurveData;
  currentInputs: FundInputs;
  savedData: JCurveData | null;
  savedInputs: FundInputs | null;
  onSave: () => void;
  onClear: () => void;
}

export function ScenarioComparison({
  currentData,
  currentInputs,
  savedData,
  savedInputs,
  onSave,
  onClear,
}: ScenarioComparisonProps) {
  return (
    <div
      className="rounded-xl p-4"
      style={{ background: '#141519', border: '1px solid #2b2d34' }}
    >
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold text-[#ece9e2]">Scenario Comparison</h3>
          <p className="text-xs text-[#7d808a]">Save current parameters as Scenario A to compare</p>
        </div>
        <div className="flex gap-2">
          {savedData ? (
            <button
              onClick={onClear}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors"
              style={{
                background: 'rgba(224, 82, 79,0.1)',
                color: '#e0524f',
                border: '1px solid rgba(224, 82, 79,0.3)',
              }}
            >
              <RotateCcw size={12} />
              Clear
            </button>
          ) : (
            <button
              onClick={onSave}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors"
              style={{
                background: 'rgba(198, 161, 75,0.1)',
                color: '#d9be7a',
                border: '1px solid rgba(198, 161, 75,0.3)',
              }}
            >
              <Bookmark size={12} />
              Save as Scenario A
            </button>
          )}
        </div>
      </div>

      {savedData && savedInputs ? (
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr style={{ borderBottom: '1px solid #2b2d34' }}>
                <th className="pb-2 text-left text-[#7d808a] font-medium">Metric</th>
                <th className="pb-2 text-right text-[#d9be7a] font-medium">
                  Scenario A (saved)
                </th>
                <th className="pb-2 text-right text-[#e8913a] font-medium">
                  Scenario B (current)
                </th>
                <th className="pb-2 text-right text-[#7d808a] font-medium">Delta</th>
              </tr>
            </thead>
            <tbody className="space-y-1">
              {[
                {
                  label: 'Net IRR',
                  a: formatIRR(savedData.netIRR),
                  b: formatIRR(currentData.netIRR),
                  delta: savedData.netIRR !== null && currentData.netIRR !== null
                    ? `${((currentData.netIRR - savedData.netIRR) * 100).toFixed(1)}pp`
                    : 'N/A',
                  positive: (savedData.netIRR ?? 0) <= (currentData.netIRR ?? 0),
                },
                {
                  label: 'Final MOIC',
                  a: formatMultiple(savedData.finalNetMultiple),
                  b: formatMultiple(currentData.finalNetMultiple),
                  delta: `${(currentData.finalNetMultiple - savedData.finalNetMultiple).toFixed(2)}x`,
                  positive: currentData.finalNetMultiple >= savedData.finalNetMultiple,
                },
                {
                  label: 'Trough Depth',
                  a: `${savedData.troughValue.toFixed(1)}%`,
                  b: `${currentData.troughValue.toFixed(1)}%`,
                  delta: `${(currentData.troughValue - savedData.troughValue).toFixed(1)}%`,
                  positive: currentData.troughValue > savedData.troughValue,
                },
                {
                  label: 'Breakeven Year',
                  a: savedData.breakevenYear !== null ? `Yr ${savedData.breakevenYear}` : 'Never',
                  b: currentData.breakevenYear !== null ? `Yr ${currentData.breakevenYear}` : 'Never',
                  delta: savedData.breakevenYear !== null && currentData.breakevenYear !== null
                    ? `${currentData.breakevenYear - savedData.breakevenYear}yr`
                    : 'N/A',
                  positive: (currentData.breakevenYear ?? 99) <= (savedData.breakevenYear ?? 99),
                },
                {
                  label: 'Loss Ratio',
                  a: formatPercent(savedInputs.lossRatio),
                  b: formatPercent(currentInputs.lossRatio),
                  delta: `${((currentInputs.lossRatio - savedInputs.lossRatio) * 100).toFixed(1)}pp`,
                  positive: currentInputs.lossRatio <= savedInputs.lossRatio,
                },
                {
                  label: 'Avg Exit Multiple',
                  a: formatMultiple(savedInputs.avgExitMultiple),
                  b: formatMultiple(currentInputs.avgExitMultiple),
                  delta: `${(currentInputs.avgExitMultiple - savedInputs.avgExitMultiple).toFixed(2)}x`,
                  positive: currentInputs.avgExitMultiple >= savedInputs.avgExitMultiple,
                },
              ].map(row => (
                <tr key={row.label} style={{ borderBottom: '1px solid #1b1d22' }}>
                  <td className="py-2 text-[#a6a8b0]">{row.label}</td>
                  <td className="py-2 text-right tabular-nums text-[#d9be7a]">{row.a}</td>
                  <td className="py-2 text-right tabular-nums text-[#e8913a]">{row.b}</td>
                  <td
                    className="py-2 text-right tabular-nums font-medium"
                    style={{ color: row.positive ? '#1fa971' : '#e0524f' }}
                  >
                    {row.delta}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div
          className="text-center py-8 rounded-lg"
          style={{ background: '#1b1d22', border: '1px dashed #2b2d34' }}
        >
          <p className="text-sm text-[#7d808a]">
            Adjust parameters and save to compare two scenarios side-by-side
          </p>
        </div>
      )}
    </div>
  );
}
