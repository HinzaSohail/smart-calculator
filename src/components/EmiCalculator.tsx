import React, { useMemo, useState } from 'react';
import { AlertCircle, BookmarkPlus, RotateCcw } from 'lucide-react';
import { calculateEmi } from '../utils/financialGpa';

interface EmiCalculatorProps {
  onRecordHistory: (
    category: 'EMI',
    expression: string,
    result: string,
    rawResult: string
  ) => void;
}

const formatCurrency = (val: number): string =>
  val.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export const EmiCalculator: React.FC<EmiCalculatorProps> = ({ onRecordHistory }) => {
  const [loanAmount, setLoanAmount] = useState('250000');
  const [interestRate, setInterestRate] = useState('6.5');
  const [duration, setDuration] = useState('20');
  const [durationUnit, setDurationUnit] = useState<'years' | 'months'>('years');
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);

  const emiOutput = useMemo(() => {
    if (
      loanAmount.trim() === '' ||
      interestRate.trim() === '' ||
      duration.trim() === ''
    ) {
      return { error: 'Please fill in loan amount, interest rate, and loan duration.' };
    }
    return calculateEmi(
      Number(loanAmount),
      Number(interestRate),
      Number(duration),
      durationUnit
    );
  }, [loanAmount, interestRate, duration, durationUnit]);

  const handleReset = () => {
    setLoanAmount('250000');
    setInterestRate('6.5');
    setDuration('20');
    setDurationUnit('years');
    setSaveFeedback(null);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (emiOutput.error || emiOutput.monthlyEmi === undefined) {
      setSaveFeedback(null);
      return;
    }

    const monthlyFormatted = formatCurrency(emiOutput.monthlyEmi);
    const expr = `EMI · ${Number(loanAmount).toLocaleString('en-US')} @ ${interestRate}% for ${duration} ${durationUnit}`;
    onRecordHistory(
      'EMI',
      expr,
      `${monthlyFormatted}/mo`,
      emiOutput.monthlyEmi.toFixed(2)
    );
    setSaveFeedback('Saved EMI calculation to history.');
  };

  const principalNum = Number(loanAmount);
  const totalPayment = emiOutput.totalPayment ?? 0;
  const totalInterest = emiOutput.totalInterest ?? 0;
  const principalPct =
    totalPayment > 0 && Number.isFinite(principalNum)
      ? Math.min(100, Math.max(0, (principalNum / totalPayment) * 100))
      : 100;
  const interestPct = Math.max(0, 100 - principalPct);

  const inputClass =
    'w-full min-h-[44px] px-3.5 py-2 font-mono-tabular text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent';

  return (
    <section
      aria-label="EMI Calculator"
      className="animate-panel-enter bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden"
    >
      <div className="px-5 sm:px-6 py-5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
            EMI Calculator
          </h2>
          <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
            Estimate monthly loan installments, total interest, and total repayment
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="calc-btn inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          Reset
        </button>
      </div>

      <form onSubmit={handleSave} className="p-5 sm:p-6 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label
              htmlFor="emi-principal"
              className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5"
            >
              Loan Amount
            </label>
            <input
              id="emi-principal"
              type="number"
              min="1"
              step="any"
              value={loanAmount}
              onChange={(e) => {
                setLoanAmount(e.target.value);
                setSaveFeedback(null);
              }}
              placeholder="e.g. 250000"
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="emi-rate"
              className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5"
            >
              Interest Rate (% per year)
            </label>
            <input
              id="emi-rate"
              type="number"
              min="0"
              max="100"
              step="0.01"
              value={interestRate}
              onChange={(e) => {
                setInterestRate(e.target.value);
                setSaveFeedback(null);
              }}
              placeholder="e.g. 6.5"
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="emi-duration"
              className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5"
            >
              Loan Duration
            </label>
            <div className="flex gap-2">
              <input
                id="emi-duration"
                type="number"
                min="1"
                step="1"
                value={duration}
                onChange={(e) => {
                  setDuration(e.target.value);
                  setSaveFeedback(null);
                }}
                placeholder="e.g. 20"
                className={inputClass}
              />
              <select
                aria-label="Duration unit"
                value={durationUnit}
                onChange={(e) => {
                  setDurationUnit(e.target.value as 'years' | 'months');
                  setSaveFeedback(null);
                }}
                className="min-h-[44px] px-2.5 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer"
              >
                <option value="years">Years</option>
                <option value="months">Months</option>
              </select>
            </div>
          </div>
        </div>

        {emiOutput.error ? (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-3.5 py-2.5 text-sm text-red-700 dark:text-red-300"
          >
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
            <span>{emiOutput.error}</span>
          </div>
        ) : (
          <div className="pt-5 border-t border-slate-200 dark:border-slate-800 space-y-5">
            {/* Summary Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:divide-x divide-slate-200 dark:divide-slate-800">
              <div>
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Monthly EMI ({emiOutput.months} months)
                </div>
                <div className="mt-1 font-mono-tabular text-2xl sm:text-3xl font-semibold text-blue-600 dark:text-blue-400">
                  {formatCurrency(emiOutput.monthlyEmi ?? 0)}
                </div>
              </div>

              <div className="sm:pl-4">
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Total Interest
                </div>
                <div className="mt-1 font-mono-tabular text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-50">
                  {formatCurrency(totalInterest)}
                </div>
              </div>

              <div className="sm:pl-4">
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Total Payment
                </div>
                <div className="mt-1 font-mono-tabular text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-50">
                  {formatCurrency(totalPayment)}
                </div>
              </div>
            </div>

            {/* Principal vs Interest Visual Breakdown Bar */}
            <div className="space-y-2">
              <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden flex">
                <div
                  className="bg-blue-600 dark:bg-blue-500 transition-all duration-200"
                  style={{ width: `${principalPct}%` }}
                />
                <div
                  className="bg-amber-500 dark:bg-amber-400 transition-all duration-200"
                  style={{ width: `${interestPct}%` }}
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400 font-mono-tabular">
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className="w-2.5 h-2.5 rounded-sm bg-blue-600 dark:bg-blue-500"
                    aria-hidden="true"
                  />
                  Principal: {principalPct.toFixed(1)}%
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className="w-2.5 h-2.5 rounded-sm bg-amber-500 dark:bg-amber-400"
                    aria-hidden="true"
                  />
                  Total Interest: {interestPct.toFixed(1)}%
                </span>
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            {saveFeedback && (
              <p className="text-sm font-medium text-emerald-700 dark:text-emerald-400">
                {saveFeedback}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={Boolean(emiOutput.error)}
            className="calc-btn inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium rounded-lg bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white disabled:opacity-45 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap cursor-pointer"
          >
            <BookmarkPlus className="w-4 h-4" aria-hidden="true" />
            Save to History
          </button>
        </div>
      </form>
    </section>
  );
};
