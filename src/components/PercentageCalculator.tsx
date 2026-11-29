import React, { useState } from 'react';
import { AlertCircle, TrendingDown, TrendingUp } from 'lucide-react';
import { formatDisplayNumber, formatRawNumber } from '../utils/mathEngine';

interface PercentageCalculatorProps {
  onRecordHistory: (
    category: 'Percentage',
    expression: string,
    result: string,
    rawResult: string
  ) => void;
}

export const PercentageCalculator: React.FC<PercentageCalculatorProps> = ({ onRecordHistory }) => {
  // Mode 1: What is X% of Y?
  const [m1Percent, setM1Percent] = useState('15');
  const [m1Total, setM1Total] = useState('240');
  const [m1Result, setM1Result] = useState<string | null>('36');
  const [m1Error, setM1Error] = useState<string | null>(null);

  // Mode 2: X is what percentage of Y?
  const [m2Part, setM2Part] = useState('45');
  const [m2Whole, setM2Whole] = useState('180');
  const [m2Result, setM2Result] = useState<string | null>('25%');
  const [m2Error, setM2Error] = useState<string | null>(null);

  // Mode 3: Percentage increase / decrease
  const [m3Initial, setM3Initial] = useState('120');
  const [m3Final, setM3Final] = useState('150');
  const [m3Result, setM3Result] = useState<{
    pctText: string;
    diffText: string;
    direction: 'increase' | 'decrease' | 'none';
  } | null>({
    pctText: '25%',
    diffText: '+30',
    direction: 'increase',
  });
  const [m3Error, setM3Error] = useState<string | null>(null);

  const calcMode1 = (e: React.FormEvent) => {
    e.preventDefault();
    if (m1Percent.trim() === '' || m1Total.trim() === '') {
      setM1Error('Please enter both percentage and value fields.');
      setM1Result(null);
      return;
    }
    const p = Number(m1Percent);
    const y = Number(m1Total);
    if (!Number.isFinite(p) || !Number.isFinite(y)) {
      setM1Error('Please enter valid numbers.');
      setM1Result(null);
      return;
    }

    const ans = Number(((p / 100) * y).toPrecision(12));
    const formatted = formatDisplayNumber(ans);
    setM1Error(null);
    setM1Result(formatted);
    onRecordHistory('Percentage', `${p}% of ${y}`, formatted, formatRawNumber(ans));
  };

  const calcMode2 = (e: React.FormEvent) => {
    e.preventDefault();
    if (m2Part.trim() === '' || m2Whole.trim() === '') {
      setM2Error('Please enter both X and Y values.');
      setM2Result(null);
      return;
    }
    const x = Number(m2Part);
    const y = Number(m2Whole);
    if (!Number.isFinite(x) || !Number.isFinite(y)) {
      setM2Error('Please enter valid numbers.');
      setM2Result(null);
      return;
    }
    if (y === 0) {
      setM2Error('Cannot divide by zero: base value Y must not be 0.');
      setM2Result(null);
      return;
    }

    const ans = Number(((x / y) * 100).toPrecision(12));
    const formatted = `${formatDisplayNumber(ans)}%`;
    setM2Error(null);
    setM2Result(formatted);
    onRecordHistory('Percentage', `${x} is what % of ${y}`, formatted, formatRawNumber(ans));
  };

  const calcMode3 = (e: React.FormEvent) => {
    e.preventDefault();
    if (m3Initial.trim() === '' || m3Final.trim() === '') {
      setM3Error('Please enter both initial and final values.');
      setM3Result(null);
      return;
    }
    const initVal = Number(m3Initial);
    const finalVal = Number(m3Final);
    if (!Number.isFinite(initVal) || !Number.isFinite(finalVal)) {
      setM3Error('Please enter valid numbers.');
      setM3Result(null);
      return;
    }
    if (initVal === 0) {
      setM3Error('Initial value cannot be zero when calculating percentage change.');
      setM3Result(null);
      return;
    }

    const diff = Number((finalVal - initVal).toPrecision(12));
    const pct = Number((((finalVal - initVal) / Math.abs(initVal)) * 100).toPrecision(12));
    const direction: 'increase' | 'decrease' | 'none' =
      pct > 0 ? 'increase' : pct < 0 ? 'decrease' : 'none';
    const pctAbs = formatDisplayNumber(Math.abs(pct));
    const diffFormatted = `${diff > 0 ? '+' : ''}${formatDisplayNumber(diff)}`;

    setM3Error(null);
    setM3Result({
      pctText: `${pctAbs}%`,
      diffText: diffFormatted,
      direction,
    });

    const label =
      direction === 'increase'
        ? `${pctAbs}% Increase`
        : direction === 'decrease'
        ? `${pctAbs}% Decrease`
        : '0% (No change)';
    onRecordHistory(
      'Percentage',
      `Change from ${initVal} to ${finalVal}`,
      label,
      formatRawNumber(pct)
    );
  };

  const inputClass =
    'w-full min-h-[42px] px-3 py-2 font-mono-tabular text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent';

  return (
    <section
      aria-label="Percentage Calculator"
      className="animate-panel-enter bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden"
    >
      <div className="px-5 sm:px-6 py-5 border-b border-slate-200 dark:border-slate-800">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
          Percentage Calculator
        </h2>
        <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
          Calculate percentages, proportions, and percentage increase or decrease
        </p>
      </div>

      <div className="divide-y divide-slate-200 dark:divide-slate-800">
        {/* 1. What is X% of Y? */}
        <form onSubmit={calcMode1} className="p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50">
              1. What is X% of Y?
            </h3>
            <span className="text-xs font-mono-tabular text-slate-500 dark:text-slate-400">
              Formula: (X ÷ 100) × Y
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
            <div className="sm:col-span-4">
              <label
                htmlFor="pct-m1-x"
                className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5"
              >
                Percentage (X%)
              </label>
              <input
                id="pct-m1-x"
                type="number"
                step="any"
                value={m1Percent}
                onChange={(e) => setM1Percent(e.target.value)}
                placeholder="e.g. 15"
                className={inputClass}
              />
            </div>

            <div className="sm:col-span-5">
              <label
                htmlFor="pct-m1-y"
                className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5"
              >
                Value (Y)
              </label>
              <input
                id="pct-m1-y"
                type="number"
                step="any"
                value={m1Total}
                onChange={(e) => setM1Total(e.target.value)}
                placeholder="e.g. 240"
                className={inputClass}
              />
            </div>

            <div className="sm:col-span-3">
              <button
                type="submit"
                className="calc-btn w-full min-h-[42px] px-4 py-2 text-sm font-medium rounded-lg bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap cursor-pointer"
              >
                Calculate
              </button>
            </div>
          </div>

          {m1Error && (
            <div
              role="alert"
              className="flex items-center gap-2 text-sm text-red-700 dark:text-red-300"
            >
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{m1Error}</span>
            </div>
          )}

          {m1Result !== null && !m1Error && (
            <div className="flex items-baseline justify-between pt-1">
              <span className="text-sm text-slate-600 dark:text-slate-400">Result</span>
              <span className="font-mono-tabular text-xl font-semibold text-blue-600 dark:text-blue-400">
                {m1Result}
              </span>
            </div>
          )}
        </form>

        {/* 2. X is what percentage of Y? */}
        <form onSubmit={calcMode2} className="p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50">
              2. X is what percentage of Y?
            </h3>
            <span className="text-xs font-mono-tabular text-slate-500 dark:text-slate-400">
              Formula: (X ÷ Y) × 100%
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
            <div className="sm:col-span-4">
              <label
                htmlFor="pct-m2-x"
                className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5"
              >
                Part (X)
              </label>
              <input
                id="pct-m2-x"
                type="number"
                step="any"
                value={m2Part}
                onChange={(e) => setM2Part(e.target.value)}
                placeholder="e.g. 45"
                className={inputClass}
              />
            </div>

            <div className="sm:col-span-5">
              <label
                htmlFor="pct-m2-y"
                className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5"
              >
                Total (Y)
              </label>
              <input
                id="pct-m2-y"
                type="number"
                step="any"
                value={m2Whole}
                onChange={(e) => setM2Whole(e.target.value)}
                placeholder="e.g. 180"
                className={inputClass}
              />
            </div>

            <div className="sm:col-span-3">
              <button
                type="submit"
                className="calc-btn w-full min-h-[42px] px-4 py-2 text-sm font-medium rounded-lg bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap cursor-pointer"
              >
                Calculate
              </button>
            </div>
          </div>

          {m2Error && (
            <div
              role="alert"
              className="flex items-center gap-2 text-sm text-red-700 dark:text-red-300"
            >
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{m2Error}</span>
            </div>
          )}

          {m2Result !== null && !m2Error && (
            <div className="flex items-baseline justify-between pt-1">
              <span className="text-sm text-slate-600 dark:text-slate-400">Result</span>
              <span className="font-mono-tabular text-xl font-semibold text-blue-600 dark:text-blue-400">
                {m2Result}
              </span>
            </div>
          )}
        </form>

        {/* 3. Percentage Increase / Decrease */}
        <form onSubmit={calcMode3} className="p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50">
              3. Percentage Increase / Decrease
            </h3>
            <span className="text-xs font-mono-tabular text-slate-500 dark:text-slate-400">
              Formula: ((Final − Initial) ÷ |Initial|) × 100%
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
            <div className="sm:col-span-4">
              <label
                htmlFor="pct-m3-init"
                className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5"
              >
                Initial Value
              </label>
              <input
                id="pct-m3-init"
                type="number"
                step="any"
                value={m3Initial}
                onChange={(e) => setM3Initial(e.target.value)}
                placeholder="e.g. 120"
                className={inputClass}
              />
            </div>

            <div className="sm:col-span-5">
              <label
                htmlFor="pct-m3-final"
                className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5"
              >
                Final Value
              </label>
              <input
                id="pct-m3-final"
                type="number"
                step="any"
                value={m3Final}
                onChange={(e) => setM3Final(e.target.value)}
                placeholder="e.g. 150"
                className={inputClass}
              />
            </div>

            <div className="sm:col-span-3">
              <button
                type="submit"
                className="calc-btn w-full min-h-[42px] px-4 py-2 text-sm font-medium rounded-lg bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap cursor-pointer"
              >
                Calculate
              </button>
            </div>
          </div>

          {m3Error && (
            <div
              role="alert"
              className="flex items-center gap-2 text-sm text-red-700 dark:text-red-300"
            >
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{m3Error}</span>
            </div>
          )}

          {m3Result && !m3Error && (
            <div className="flex flex-wrap items-baseline justify-between gap-2 pt-1">
              <span className="text-sm text-slate-600 dark:text-slate-400">
                Change ({m3Result.diffText})
              </span>
              <span
                className={`inline-flex items-center gap-1.5 font-mono-tabular text-xl font-semibold ${
                  m3Result.direction === 'increase'
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : m3Result.direction === 'decrease'
                    ? 'text-red-700 dark:text-red-400'
                    : 'text-slate-700 dark:text-slate-300'
                }`}
              >
                {m3Result.direction === 'increase' && (
                  <TrendingUp className="w-4 h-4" aria-hidden="true" />
                )}
                {m3Result.direction === 'decrease' && (
                  <TrendingDown className="w-4 h-4" aria-hidden="true" />
                )}
                <span>
                  {m3Result.pctText}{' '}
                  {m3Result.direction === 'increase'
                    ? 'Increase'
                    : m3Result.direction === 'decrease'
                    ? 'Decrease'
                    : 'No Change'}
                </span>
              </span>
            </div>
          )}
        </form>
      </div>
    </section>
  );
};
