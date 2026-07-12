import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { useFundModel } from '../../hooks/useFundModel';
import { formatMillions } from '../../utils/formatting';

export function FeeTable() {
  const { lifecycle } = useFundModel();
  const [open, setOpen] = useState(false);

  return (
    <div
      className="rounded-xl overflow-hidden"
      style={{ border: '1px solid #2b2d34' }}
    >
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-5 py-3 text-left transition-colors"
        style={{ background: '#141519' }}
      >
        <span className="text-sm font-semibold text-[#ece9e2]">Year-by-Year Detail Table</span>
        {open ? (
          <ChevronUp size={16} style={{ color: '#7d808a' }} />
        ) : (
          <ChevronDown size={16} style={{ color: '#7d808a' }} />
        )}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            style={{ overflow: 'hidden' }}
          >
            <div style={{ background: '#141519', borderTop: '1px solid #2b2d34' }}>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr style={{ background: '#1b1d22' }}>
                      {['Year', 'Capital Called', 'Mgmt Fee', 'Capital Deployed', 'Cumulative Deployed', 'Remaining Commitment'].map(h => (
                        <th
                          key={h}
                          className="px-4 py-2 text-left font-semibold uppercase tracking-wider"
                          style={{ color: '#7d808a', fontSize: '10px' }}
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {lifecycle.years.map((y, i) => (
                      <tr
                        key={y.year}
                        style={{
                          background: i % 2 === 0 ? '#141519' : '#0e1014',
                          borderBottom: '1px solid #1b1d22',
                        }}
                      >
                        <td className="px-4 py-2 font-medium text-[#a6a8b0]">Year {y.year}</td>
                        <td className="px-4 py-2 tabular-nums text-[#ece9e2]">{formatMillions(y.capitalCalled)}</td>
                        <td className="px-4 py-2 tabular-nums" style={{ color: '#e0524f' }}>{formatMillions(y.mgmtFee)}</td>
                        <td className="px-4 py-2 tabular-nums text-[#d9be7a]">{formatMillions(y.capitalDeployed)}</td>
                        <td className="px-4 py-2 tabular-nums text-[#ece9e2]">{formatMillions(y.cumulativeDeployed)}</td>
                        <td className="px-4 py-2 tabular-nums text-[#7d808a]">{formatMillions(y.remainingCommitment)}</td>
                      </tr>
                    ))}
                    <tr style={{ background: '#1b1d22', borderTop: '2px solid #2b2d34' }}>
                      <td className="px-4 py-2 font-bold text-[#ece9e2]">Total</td>
                      <td className="px-4 py-2 tabular-nums font-bold text-[#ece9e2]">
                        {formatMillions(lifecycle.years.reduce((s, y) => s + y.capitalCalled, 0))}
                      </td>
                      <td className="px-4 py-2 tabular-nums font-bold" style={{ color: '#e0524f' }}>
                        {formatMillions(lifecycle.totalMgmtFees)}
                      </td>
                      <td className="px-4 py-2 tabular-nums font-bold text-[#d9be7a]">
                        {formatMillions(lifecycle.netInvestableCapital)}
                      </td>
                      <td className="px-4 py-2" />
                      <td className="px-4 py-2" />
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
