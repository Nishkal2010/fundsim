import React from 'react'; // kept
import { useFundModel } from '../../hooks/useFundModel';
import { Slider } from '../Slider';
import { formatMillions, formatMultiple } from '../../utils/formatting';

export function DealSliders() {
  const { inputs, setInput } = useFundModel();
  const capitalPerDeal = (inputs.fundSize * 0.85) / inputs.dealMultiples.length;

  const updateDeal = (index: number, value: number) => {
    const newMultiples = [...inputs.dealMultiples];
    newMultiples[index] = value;
    setInput('dealMultiples', newMultiples);
  };

  const getDealStatus = (multiple: number) => {
    if (multiple >= 3.0) return 'positive';
    if (multiple >= 1.0) return 'neutral';
    return 'negative';
  };

  return (
    <div
      className="rounded-xl p-5"
      style={{ background: '#141519', border: '1px solid #2b2d34' }}
    >
      <div className="mb-4">
        <h3 className="text-sm font-semibold text-[#ece9e2]">Deal-by-Deal Multiples</h3>
        <p className="text-xs text-[#7d808a] mt-0.5">
          Individual deal multiples for American waterfall calculation. Each deal: {formatMillions(capitalPerDeal)}
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {inputs.dealMultiples.map((multiple, i) => {
          const proceeds = capitalPerDeal * multiple;
          const status = getDealStatus(multiple);
          return (
            <div key={i} className="flex flex-col gap-3">
              <div
                className="rounded-lg p-3 text-center"
                style={{
                  background: status === 'positive' ? 'rgba(31, 169, 113,0.08)' : status === 'negative' ? 'rgba(224, 82, 79,0.08)' : 'rgba(198, 161, 75,0.08)',
                  border: `1px solid ${status === 'positive' ? 'rgba(31, 169, 113,0.2)' : status === 'negative' ? 'rgba(224, 82, 79,0.2)' : 'rgba(198, 161, 75,0.2)'}`,
                }}
              >
                <div className="text-[10px] text-[#7d808a] uppercase tracking-wide mb-1">Deal {i + 1}</div>
                <div
                  className="text-xl font-bold tabular-nums"
                  style={{
                    color: status === 'positive' ? '#1fa971' : status === 'negative' ? '#e0524f' : '#d9be7a',
                  }}
                >
                  {formatMultiple(multiple)}
                </div>
                <div className="text-[10px] text-[#a6a8b0] mt-1">
                  {formatMillions(proceeds)} proceeds
                </div>
              </div>
              <Slider
                label=""
                value={multiple}
                min={0}
                max={15}
                step={0.5}
                format={v => `${v.toFixed(1)}x`}
                onChange={v => updateDeal(i, v)}
              />
            </div>
          );
        })}
      </div>
      <div
        className="mt-4 pt-4 flex items-center justify-between text-xs"
        style={{ borderTop: '1px solid #2b2d34' }}
      >
        <span className="text-[#7d808a]">
          Portfolio avg: {formatMultiple(inputs.dealMultiples.reduce((a, b) => a + b, 0) / inputs.dealMultiples.length)}
        </span>
        <span className="text-[#7d808a]">
          Total proceeds: {formatMillions(inputs.dealMultiples.reduce((s, m) => s + capitalPerDeal * m, 0))}
        </span>
        <span style={{ color: inputs.dealMultiples.filter(m => m < 1).length > 0 ? '#e0524f' : '#1fa971' }}>
          {inputs.dealMultiples.filter(m => m < 1).length} loss(es)
        </span>
      </div>
    </div>
  );
}
