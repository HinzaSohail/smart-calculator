import { useCallback, useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { BasicScientificCalculator } from './components/BasicScientificCalculator';
import { EmiCalculator } from './components/EmiCalculator';
import { GpaCalculator } from './components/GpaCalculator';
import { HistoryPanel } from './components/HistoryPanel';
import { PercentageCalculator } from './components/PercentageCalculator';
import { UnitConverter } from './components/UnitConverter';
import {
  AngleUnit,
  CalculatorSubMode,
  CalculatorTab,
  HistoryItem,
} from './types/calculator';

const THEME_STORAGE_KEY = 'smart-calculator-theme';
const HISTORY_STORAGE_KEY = 'smart-calculator-history';
const MAX_HISTORY_ITEMS = 50;

const NAV_ITEMS: { id: CalculatorTab; label: string }[] = [
  { id: 'calculator', label: 'Calculator' },
  { id: 'gpa', label: 'GPA' },
  { id: 'percentage', label: 'Percentage' },
  { id: 'emi', label: 'EMI' },
  { id: 'converter', label: 'Converter' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<CalculatorTab>('calculator');
  const [subMode, setSubMode] = useState<CalculatorSubMode>('basic');
  const [angleUnit, setAngleUnit] = useState<AngleUnit>('deg');

  // Calculator expression state lifted so History reuse can populate it seamlessly
  const [expression, setExpression] = useState('');
  const [displayResult, setDisplayResult] = useState('0');
  const [lastAnswer, setLastAnswer] = useState('');

  // Theme state synced with document.documentElement and localStorage
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'dark' || saved === 'light') return saved;
      if (
        typeof window !== 'undefined' &&
        window.matchMedia &&
        window.matchMedia('(prefers-color-scheme: dark)').matches
      ) {
        return 'dark';
      }
    } catch {
      // Ignore storage errors
    }
    return 'light';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  // History state synced with localStorage
  const [history, setHistory] = useState<HistoryItem[]>(() => {
    try {
      const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Ignore storage errors
    }
  }, [history]);

  const handleRecordHistory = useCallback(
    (
      category: HistoryItem['category'],
      expr: string,
      result: string,
      rawResult?: string
    ) => {
      const tabMap: Record<HistoryItem['category'], CalculatorTab> = {
        Basic: 'calculator',
        Scientific: 'calculator',
        GPA: 'gpa',
        Percentage: 'percentage',
        EMI: 'emi',
        Converter: 'converter',
      };

      const entry: HistoryItem = {
        id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        category,
        expression: expr,
        result,
        rawResult,
        timestamp: new Date().toISOString(),
        tab: tabMap[category],
        subMode: category === 'Scientific' ? 'scientific' : category === 'Basic' ? 'basic' : undefined,
        angleUnit: category === 'Scientific' ? angleUnit : undefined,
      };

      setHistory((prev) => [entry, ...prev].slice(0, MAX_HISTORY_ITEMS));
    },
    [angleUnit]
  );

  const handleClearHistory = useCallback(() => {
    setHistory([]);
  }, []);

  const handleReuseItem = useCallback((item: HistoryItem) => {
    if (item.tab === 'calculator') {
      setActiveTab('calculator');
      if (item.subMode) {
        setSubMode(item.subMode);
      }
      if (item.angleUnit) {
        setAngleUnit(item.angleUnit);
      }
      setExpression(item.expression);
      setDisplayResult(item.result);
      if (item.rawResult) {
        setLastAnswer(item.rawResult);
      }
      return;
    }

    // For GPA, Percentage, EMI, and Converter entries: load the numeric value into the main Calculator so user can reuse it immediately
    if (item.rawResult && /^-?\d+(\.\d+)?(e[+-]?\d+)?$/i.test(item.rawResult)) {
      setActiveTab('calculator');
      setExpression(item.rawResult);
      setDisplayResult(item.rawResult);
      setLastAnswer(item.rawResult);
    } else {
      setActiveTab(item.tab);
    }
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-50 transition-colors duration-200">
      {/* Header: 3-Zone Top Bar Contract */}
      <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('calculator');
            }}
            className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
          >
            Smart Calculator
          </a>

          {/* Zone 2: Desktop Navigation Links */}
          <nav
            aria-label="Calculator sections"
            className="hidden md:flex items-center gap-6"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative py-5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded ${
                    isActive
                      ? 'text-blue-600 dark:text-blue-400'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-0.5 bg-blue-600 dark:bg-blue-400"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Theme Toggle Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="calc-btn inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-4 h-4 text-amber-400" aria-hidden="true" />
                  <span>Light Mode</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-slate-600" aria-hidden="true" />
                  <span>Dark Mode</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Bar */}
        <nav
          aria-label="Mobile calculator sections"
          className="md:hidden border-t border-slate-200 dark:border-slate-800 px-4 py-2 flex items-center gap-1 overflow-x-auto thin-scrollbar"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Dashboard Workspace */}
      <main id="top" className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Active Calculator Viewport */}
          <div className="lg:col-span-8">
            {activeTab === 'calculator' && (
              <BasicScientificCalculator
                subMode={subMode}
                onSubModeChange={setSubMode}
                angleUnit={angleUnit}
                onAngleUnitChange={setAngleUnit}
                expression={expression}
                onExpressionChange={setExpression}
                displayResult={displayResult}
                onDisplayResultChange={setDisplayResult}
                lastAnswer={lastAnswer}
                onLastAnswerChange={setLastAnswer}
                onRecordHistory={handleRecordHistory}
              />
            )}

            {activeTab === 'gpa' && (
              <GpaCalculator onRecordHistory={handleRecordHistory} />
            )}

            {activeTab === 'percentage' && (
              <PercentageCalculator onRecordHistory={handleRecordHistory} />
            )}

            {activeTab === 'emi' && (
              <EmiCalculator onRecordHistory={handleRecordHistory} />
            )}

            {activeTab === 'converter' && (
              <UnitConverter onRecordHistory={handleRecordHistory} />
            )}
          </div>

          {/* Calculation History Sidebar */}
          <div className="lg:col-span-4">
            <HistoryPanel
              history={history}
              onReuseItem={handleReuseItem}
              onClearHistory={handleClearHistory}
            />
          </div>
        </div>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <p>© {new Date().getFullYear()} Smart Calculator. All calculations run locally in your browser.</p>
          <p className="font-mono-tabular">
            Shortcuts: Enter to evaluate · Esc to clear · Backspace to delete
          </p>
        </div>
      </footer>
    </div>
  );
}
