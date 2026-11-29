import React, { useMemo, useState } from 'react';
import { AlertCircle, ArrowLeftRight, BookmarkPlus } from 'lucide-react';
import { UnitCategory } from '../types/calculator';
import {
  convertUnits,
  formatConvertedValue,
  UNIT_CATEGORIES,
} from '../utils/converters';

interface UnitConverterProps {
  onRecordHistory: (
    category: 'Converter',
    expression: string,
    result: string,
    rawResult: string
  ) => void;
}

const CATEGORY_ORDER: UnitCategory[] = [
  'length',
  'weight',
  'temperature',
  'area',
  'time',
];

export const UnitConverter: React.FC<UnitConverterProps> = ({ onRecordHistory }) => {
  const [category, setCategory] = useState<UnitCategory>('length');
  const [inputValue, setInputValue] = useState('1');
  const [fromUnit, setFromUnit] = useState('km');
  const [toUnit, setToUnit] = useState('mi');
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);

  const units = UNIT_CATEGORIES[category].units;

  const handleCategoryChange = (nextCategory: UnitCategory) => {
    const nextUnits = UNIT_CATEGORIES[nextCategory].units;
    setCategory(nextCategory);
    setFromUnit(nextUnits[0].id);
    setToUnit(nextUnits[1]?.id ?? nextUnits[0].id);
    setInputValue(nextCategory === 'temperature' ? '25' : '1');
    setSaveFeedback(null);
  };

  const handleSwap = () => {
    setFromUnit(toUnit);
    setToUnit(fromUnit);
    setSaveFeedback(null);
  };

  const conversion = useMemo(() => {
    if (inputValue.trim() === '') {
      return { error: 'Enter a value to convert.' };
    }
    const parsed = Number(inputValue);
    if (!Number.isFinite(parsed)) {
      return { error: 'Please enter a valid numeric value.' };
    }
    return convertUnits(category, parsed, fromUnit, toUnit);
  }, [category, inputValue, fromUnit, toUnit]);

  const unitEquivalence = useMemo(() => {
    const oneUnit = convertUnits(category, 1, fromUnit, toUnit);
    if (oneUnit.value === undefined) return null;
    const fromSym = units.find((u) => u.id === fromUnit)?.symbol ?? '';
    const toSym = units.find((u) => u.id === toUnit)?.symbol ?? '';
    return `1 ${fromSym} = ${formatConvertedValue(oneUnit.value)} ${toSym}`;
  }, [category, fromUnit, toUnit, units]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (conversion.error || conversion.value === undefined) {
      setSaveFeedback(null);
      return;
    }

    const fromSym = units.find((u) => u.id === fromUnit)?.symbol ?? fromUnit;
    const toSym = units.find((u) => u.id === toUnit)?.symbol ?? toUnit;
    const formatted = formatConvertedValue(conversion.value);
    onRecordHistory(
      'Converter',
      `${inputValue} ${fromSym} → ${toSym}`,
      `${formatted} ${toSym}`,
      String(conversion.value)
    );
    setSaveFeedback('Saved conversion to history.');
  };

  const fromUnitObj = units.find((u) => u.id === fromUnit);
  const toUnitObj = units.find((u) => u.id === toUnit);

  return (
    <section
      aria-label="Unit Converter"
      className="animate-panel-enter bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden"
    >
      <div className="px-5 sm:px-6 py-5 border-b border-slate-200 dark:border-slate-800 space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
            Unit Converter
          </h2>
          <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
            Convert between standard metric and imperial measurements
          </p>
        </div>

        {/* Category Tabs */}
        <div
          role="tablist"
          aria-label="Unit categories"
          className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 overflow-x-auto thin-scrollbar"
        >
          {CATEGORY_ORDER.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={category === cat}
              onClick={() => handleCategoryChange(cat)}
              className={`px-3.5 py-1.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                category === cat
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {UNIT_CATEGORIES[cat].label}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSave} className="p-5 sm:p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-4">
            <label
              htmlFor="converter-value"
              className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5"
            >
              Value
            </label>
            <input
              id="converter-value"
              type="number"
              step="any"
              value={inputValue}
              onChange={(e) => {
                setInputValue(e.target.value);
                setSaveFeedback(null);
              }}
              placeholder="Enter value"
              className="w-full min-h-[44px] px-3.5 py-2 font-mono-tabular text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
            />
          </div>

          <div className="md:col-span-3">
            <label
              htmlFor="converter-from"
              className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5"
            >
              From
            </label>
            <select
              id="converter-from"
              value={fromUnit}
              onChange={(e) => {
                setFromUnit(e.target.value);
                setSaveFeedback(null);
              }}
              className="w-full min-h-[44px] px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer"
            >
              {units.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.label} ({u.symbol})
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2 flex justify-center">
            <button
              type="button"
              onClick={handleSwap}
              aria-label="Swap units"
              title="Swap units"
              className="calc-btn w-full md:w-auto min-h-[44px] px-3.5 inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 cursor-pointer"
            >
              <ArrowLeftRight className="w-4 h-4" aria-hidden="true" />
              <span className="md:hidden text-sm font-medium">Swap Units</span>
            </button>
          </div>

          <div className="md:col-span-3">
            <label
              htmlFor="converter-to"
              className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5"
            >
              To
            </label>
            <select
              id="converter-to"
              value={toUnit}
              onChange={(e) => {
                setToUnit(e.target.value);
                setSaveFeedback(null);
              }}
              className="w-full min-h-[44px] px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer"
            >
              {units.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.label} ({u.symbol})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Output / Validation */}
        {conversion.error ? (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-3.5 py-2.5 text-sm text-red-700 dark:text-red-300"
          >
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
            <span>{conversion.error}</span>
          </div>
        ) : (
          <div className="pt-5 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-baseline justify-between gap-4">
            <div>
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Converted Result
              </div>
              <div className="mt-1 font-mono-tabular text-2xl sm:text-3xl font-semibold text-blue-600 dark:text-blue-400">
                {formatConvertedValue(conversion.value ?? 0)}{' '}
                <span className="text-lg font-medium text-slate-600 dark:text-slate-300">
                  {toUnitObj?.symbol}
                </span>
              </div>
            </div>

            <div className="text-right">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {fromUnitObj?.label} to {toUnitObj?.label}
              </div>
              {unitEquivalence && (
                <div className="mt-1 font-mono-tabular text-xs text-slate-600 dark:text-slate-300">
                  {unitEquivalence}
                </div>
              )}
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
            disabled={Boolean(conversion.error)}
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
