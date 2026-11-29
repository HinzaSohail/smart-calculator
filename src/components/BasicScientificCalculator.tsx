import React, { useEffect, useState, useCallback } from 'react';
import { AlertCircle, Delete } from 'lucide-react';
import { AngleUnit, CalculatorSubMode } from '../types/calculator';
import {
  evaluateExpression,
  formatDisplayNumber,
  formatRawNumber,
  MathEvaluationError,
} from '../utils/mathEngine';

interface BasicScientificCalculatorProps {
  subMode: CalculatorSubMode;
  onSubModeChange: (mode: CalculatorSubMode) => void;
  angleUnit: AngleUnit;
  onAngleUnitChange: (unit: AngleUnit) => void;
  expression: string;
  onExpressionChange: (expr: string) => void;
  displayResult: string;
  onDisplayResultChange: (res: string) => void;
  lastAnswer: string;
  onLastAnswerChange: (ans: string) => void;
  onRecordHistory: (
    category: 'Basic' | 'Scientific',
    expression: string,
    result: string,
    rawResult: string
  ) => void;
}

const OPERATORS = new Set(['+', '-', '×', '÷', '^']);

export const BasicScientificCalculator: React.FC<BasicScientificCalculatorProps> = ({
  subMode,
  onSubModeChange,
  angleUnit,
  onAngleUnitChange,
  expression,
  onExpressionChange,
  displayResult,
  onDisplayResultChange,
  lastAnswer,
  onLastAnswerChange,
  onRecordHistory,
}) => {
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [justEvaluated, setJustEvaluated] = useState(false);

  const clearAll = useCallback(() => {
    onExpressionChange('');
    onDisplayResultChange('0');
    setErrorMsg(null);
    setJustEvaluated(false);
  }, [onExpressionChange, onDisplayResultChange]);

  const handleBackspace = useCallback(() => {
    setErrorMsg(null);
    if (justEvaluated) {
      setJustEvaluated(false);
    }
    if (!expression) {
      onDisplayResultChange('0');
      return;
    }

    // Remove multi-character function tokens cleanly if at the end
    const functionTokens = ['sqrt(', 'sin(', 'cos(', 'tan(', 'log(', 'ln(', '√('];
    for (const fn of functionTokens) {
      if (expression.endsWith(fn)) {
        const next = expression.slice(0, -fn.length);
        onExpressionChange(next);
        if (!next) onDisplayResultChange('0');
        return;
      }
    }

    const next = expression.slice(0, -1);
    onExpressionChange(next);
    if (!next) {
      onDisplayResultChange('0');
    }
  }, [expression, justEvaluated, onDisplayResultChange, onExpressionChange]);

  const appendDigitOrConstant = useCallback(
    (token: string) => {
      setErrorMsg(null);
      if (justEvaluated) {
        onExpressionChange(token === '.' ? '0.' : token);
        onDisplayResultChange(token === '.' ? '0.' : token);
        setJustEvaluated(false);
        return;
      }

      if (token === '.') {
        // Check last number segment to prevent multiple decimals like 12.3.4
        const segments = expression.split(/[+\-×÷^()%!√]/);
        const currentSeg = segments[segments.length - 1] ?? '';
        if (currentSeg.includes('.')) {
          return;
        }
        const prefix = currentSeg === '' ? '0.' : '.';
        const next = expression + prefix;
        onExpressionChange(next);
        onDisplayResultChange(next);
        return;
      }

      const next = expression + token;
      onExpressionChange(next);
      onDisplayResultChange(next);
    },
    [expression, justEvaluated, onDisplayResultChange, onExpressionChange]
  );

  const appendOperator = useCallback(
    (op: string) => {
      setErrorMsg(null);
      if (justEvaluated) {
        const base = lastAnswer || '0';
        const next = base + op;
        onExpressionChange(next);
        onDisplayResultChange(next);
        setJustEvaluated(false);
        return;
      }

      if (!expression) {
        if (op === '-') {
          onExpressionChange('-');
          onDisplayResultChange('-');
        }
        return;
      }

      const lastChar = expression[expression.length - 1];
      if (OPERATORS.has(lastChar)) {
        // Allow negative sign after ×, ÷, or ^
        if (op === '-' && (lastChar === '×' || lastChar === '÷' || lastChar === '^')) {
          const next = expression + op;
          onExpressionChange(next);
          onDisplayResultChange(next);
          return;
        }
        // Replace trailing operator
        if (expression.length === 1 && lastChar === '-') {
          return;
        }
        const next = expression.slice(0, -1) + op;
        onExpressionChange(next);
        onDisplayResultChange(next);
        return;
      }

      if (lastChar === '(' && op !== '-') {
        return;
      }

      const next = expression + op;
      onExpressionChange(next);
      onDisplayResultChange(next);
    },
    [expression, justEvaluated, lastAnswer, onDisplayResultChange, onExpressionChange]
  );

  const appendPostfix = useCallback(
    (postfix: string) => {
      setErrorMsg(null);
      if (justEvaluated) {
        const base = lastAnswer || '0';
        const next = base + postfix;
        onExpressionChange(next);
        onDisplayResultChange(next);
        setJustEvaluated(false);
        return;
      }
      if (!expression) return;
      const lastChar = expression[expression.length - 1];
      if (OPERATORS.has(lastChar) || lastChar === '(') return;
      const next = expression + postfix;
      onExpressionChange(next);
      onDisplayResultChange(next);
    },
    [expression, justEvaluated, lastAnswer, onDisplayResultChange, onExpressionChange]
  );

  const appendFunction = useCallback(
    (fnPrefix: string) => {
      setErrorMsg(null);
      if (justEvaluated) {
        const next = fnPrefix;
        onExpressionChange(next);
        onDisplayResultChange(next);
        setJustEvaluated(false);
        return;
      }
      const next = expression + fnPrefix;
      onExpressionChange(next);
      onDisplayResultChange(next);
    },
    [expression, justEvaluated, onDisplayResultChange, onExpressionChange]
  );

  const toggleSign = useCallback(() => {
    setErrorMsg(null);
    if (justEvaluated && lastAnswer) {
      const flipped = lastAnswer.startsWith('-') ? lastAnswer.slice(1) : `-${lastAnswer}`;
      onExpressionChange(flipped);
      onDisplayResultChange(flipped);
      setJustEvaluated(false);
      return;
    }

    if (!expression) {
      onExpressionChange('-');
      onDisplayResultChange('-');
      return;
    }

    if (expression.startsWith('-(') && expression.endsWith(')')) {
      const unwrapped = expression.slice(2, -1);
      onExpressionChange(unwrapped);
      onDisplayResultChange(unwrapped || '0');
      return;
    }

    // Wrap or negate simple number
    if (/^-?\d+(\.\d+)?$/.test(expression)) {
      const toggled = expression.startsWith('-') ? expression.slice(1) : `-${expression}`;
      onExpressionChange(toggled);
      onDisplayResultChange(toggled);
      return;
    }

    const wrapped = `-(${expression})`;
    onExpressionChange(wrapped);
    onDisplayResultChange(wrapped);
  }, [expression, justEvaluated, lastAnswer, onDisplayResultChange, onExpressionChange]);

  const applyReciprocal = useCallback(() => {
    setErrorMsg(null);
    if (justEvaluated && lastAnswer) {
      const next = `1÷(${lastAnswer})`;
      onExpressionChange(next);
      onDisplayResultChange(next);
      setJustEvaluated(false);
      return;
    }
    if (!expression) {
      onExpressionChange('1÷(');
      onDisplayResultChange('1÷(');
      return;
    }
    const next = `1÷(${expression})`;
    onExpressionChange(next);
    onDisplayResultChange(next);
  }, [expression, justEvaluated, lastAnswer, onDisplayResultChange, onExpressionChange]);

  const applySquare = useCallback(() => {
    setErrorMsg(null);
    if (justEvaluated && lastAnswer) {
      const base = lastAnswer.startsWith('-') ? `(${lastAnswer})` : lastAnswer;
      const next = `${base}^2`;
      onExpressionChange(next);
      onDisplayResultChange(next);
      setJustEvaluated(false);
      return;
    }
    if (!expression) return;
    const lastChar = expression[expression.length - 1];
    if (OPERATORS.has(lastChar) || lastChar === '(') return;
    const next = `${expression}^2`;
    onExpressionChange(next);
    onDisplayResultChange(next);
  }, [expression, justEvaluated, lastAnswer, onDisplayResultChange, onExpressionChange]);

  const handleEvaluate = useCallback(() => {
    const targetExpr = expression.trim();
    if (!targetExpr) {
      setErrorMsg('Enter an expression to calculate.');
      return;
    }

    try {
      const numericResult = evaluateExpression(targetExpr, angleUnit);
      const formatted = formatDisplayNumber(numericResult);
      const raw = formatRawNumber(numericResult);
      setErrorMsg(null);
      onDisplayResultChange(formatted);
      onLastAnswerChange(raw);
      setJustEvaluated(true);
      onRecordHistory(
        subMode === 'scientific' ? 'Scientific' : 'Basic',
        targetExpr,
        formatted,
        raw
      );
    } catch (err) {
      if (err instanceof MathEvaluationError) {
        setErrorMsg(err.message);
      } else {
        setErrorMsg('Invalid calculation. Please check your expression.');
      }
    }
  }, [
    angleUnit,
    expression,
    onDisplayResultChange,
    onLastAnswerChange,
    onRecordHistory,
    subMode,
  ]);

  // Live preview calculation when expression is valid and complete
  const livePreview = React.useMemo(() => {
    if (!expression || justEvaluated) return null;
    try {
      const val = evaluateExpression(expression, angleUnit);
      const formatted = formatDisplayNumber(val);
      if (formatted === expression) return null;
      return formatted;
    } catch {
      return null;
    }
  }, [angleUnit, expression, justEvaluated]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }

      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const key = e.key;
      if (/^[0-9]$/.test(key)) {
        e.preventDefault();
        appendDigitOrConstant(key);
      } else if (key === '.') {
        e.preventDefault();
        appendDigitOrConstant('.');
      } else if (key === '+') {
        e.preventDefault();
        appendOperator('+');
      } else if (key === '-') {
        e.preventDefault();
        appendOperator('-');
      } else if (key === '*') {
        e.preventDefault();
        appendOperator('×');
      } else if (key === '/') {
        e.preventDefault();
        appendOperator('÷');
      } else if (key === '^') {
        e.preventDefault();
        appendOperator('^');
      } else if (key === '%') {
        e.preventDefault();
        appendPostfix('%');
      } else if (key === '!') {
        e.preventDefault();
        appendPostfix('!');
      } else if (key === '(' || key === ')') {
        e.preventDefault();
        appendDigitOrConstant(key);
      } else if (key === 'Enter' || key === '=') {
        e.preventDefault();
        handleEvaluate();
      } else if (key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (key === 'Escape') {
        e.preventDefault();
        clearAll();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    appendDigitOrConstant,
    appendOperator,
    appendPostfix,
    clearAll,
    handleBackspace,
    handleEvaluate,
  ]);

  const numBtnClass =
    'calc-btn min-h-[50px] sm:min-h-[54px] rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-800/80 text-slate-900 dark:text-slate-50 font-mono-tabular text-lg font-medium hover:bg-slate-50 dark:hover:bg-slate-700/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap select-none cursor-pointer';

  const opBtnClass =
    'calc-btn min-h-[50px] sm:min-h-[54px] rounded-xl border border-blue-100 dark:border-blue-900/50 bg-blue-50/70 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 font-mono-tabular text-lg font-semibold hover:bg-blue-100/80 dark:hover:bg-blue-900/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap select-none cursor-pointer';

  const utilBtnClass =
    'calc-btn min-h-[50px] sm:min-h-[54px] rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-100/80 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium text-base hover:bg-slate-200/80 dark:hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap select-none cursor-pointer flex items-center justify-center';

  const sciBtnClass =
    'calc-btn min-h-[44px] rounded-lg border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-200 font-mono-tabular text-xs sm:text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-700/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap select-none cursor-pointer';

  return (
    <section
      aria-label="Calculator"
      className="animate-panel-enter bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden"
    >
      {/* Mode Switcher Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 sm:px-6 py-4 border-b border-slate-200 dark:border-slate-800">
        <div
          role="tablist"
          aria-label="Calculator mode"
          className="inline-flex items-center p-1 rounded-lg bg-slate-100 dark:bg-slate-800"
        >
          <button
            type="button"
            role="tab"
            aria-selected={subMode === 'basic'}
            onClick={() => onSubModeChange('basic')}
            className={`px-3.5 py-1.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              subMode === 'basic'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            Basic Calculator
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subMode === 'scientific'}
            onClick={() => onSubModeChange('scientific')}
            className={`px-3.5 py-1.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              subMode === 'scientific'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            Scientific Calculator
          </button>
        </div>

        {subMode === 'scientific' && (
          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => onAngleUnitChange('deg')}
              aria-pressed={angleUnit === 'deg'}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                angleUnit === 'deg'
                  ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              DEG
            </button>
            <button
              type="button"
              onClick={() => onAngleUnitChange('rad')}
              aria-pressed={angleUnit === 'rad'}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                angleUnit === 'rad'
                  ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              RAD
            </button>
          </div>
        )}
      </div>

      {/* Display Screen */}
      <div className="px-5 sm:px-6 py-5 bg-slate-50/70 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800">
        <div className="min-h-[24px] flex items-center justify-end text-right">
          <p
            aria-label="Current expression"
            className="font-mono-tabular text-sm sm:text-base text-slate-500 dark:text-slate-400 overflow-x-auto thin-scrollbar whitespace-nowrap max-w-full"
          >
            {justEvaluated && expression ? `${expression} =` : expression || '\u00A0'}
          </p>
        </div>

        <div className="mt-1.5 min-h-[48px] flex items-baseline justify-end text-right">
          <output
            aria-live="polite"
            aria-label="Calculator result"
            className="font-mono-tabular text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 dark:text-slate-50 overflow-x-auto thin-scrollbar whitespace-nowrap max-w-full"
          >
            {displayResult}
          </output>
        </div>

        <div className="mt-1 min-h-[20px] flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span className="font-mono-tabular">
            {lastAnswer ? `ANS = ${lastAnswer}` : ''}
          </span>
          <span className="font-mono-tabular">
            {livePreview ? `= ${livePreview}` : ''}
          </span>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="mt-3 flex items-start gap-2 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-3.5 py-2.5 text-sm text-red-700 dark:text-red-300"
          >
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
            <span>{errorMsg}</span>
          </div>
        )}
      </div>

      {/* Keypad Container */}
      <div className="p-5 sm:p-6 space-y-3">
        {subMode === 'scientific' && (
          <div
            aria-label="Scientific functions"
            className="grid grid-cols-5 gap-2 sm:gap-2.5 pb-3 border-b border-slate-200 dark:border-slate-800"
          >
            <button type="button" onClick={() => appendFunction('sin(')} className={sciBtnClass}>
              sin
            </button>
            <button type="button" onClick={() => appendFunction('cos(')} className={sciBtnClass}>
              cos
            </button>
            <button type="button" onClick={() => appendFunction('tan(')} className={sciBtnClass}>
              tan
            </button>
            <button type="button" onClick={() => appendFunction('log(')} className={sciBtnClass}>
              log
            </button>
            <button type="button" onClick={() => appendFunction('ln(')} className={sciBtnClass}>
              ln
            </button>

            <button type="button" onClick={applySquare} className={sciBtnClass} title="Square (x²)">
              x²
            </button>
            <button
              type="button"
              onClick={() => appendFunction('√(')}
              className={sciBtnClass}
              title="Square root"
            >
              √
            </button>
            <button
              type="button"
              onClick={() => appendOperator('^')}
              className={sciBtnClass}
              title="Power (xʸ)"
            >
              xʸ
            </button>
            <button
              type="button"
              onClick={applyReciprocal}
              className={sciBtnClass}
              title="Reciprocal (1/x)"
            >
              1/x
            </button>
            <button
              type="button"
              onClick={() => appendPostfix('!')}
              className={sciBtnClass}
              title="Factorial (n!)"
            >
              n!
            </button>

            <button type="button" onClick={() => appendDigitOrConstant('(')} className={sciBtnClass}>
              (
            </button>
            <button type="button" onClick={() => appendDigitOrConstant(')')} className={sciBtnClass}>
              )
            </button>
            <button type="button" onClick={() => appendDigitOrConstant('π')} className={sciBtnClass}>
              π
            </button>
            <button type="button" onClick={() => appendDigitOrConstant('e')} className={sciBtnClass}>
              e
            </button>
            <button
              type="button"
              onClick={() => {
                if (lastAnswer) appendDigitOrConstant(lastAnswer);
              }}
              disabled={!lastAnswer}
              className={`${sciBtnClass} disabled:opacity-40 disabled:cursor-not-allowed`}
              title="Insert previous answer"
            >
              ANS
            </button>
          </div>
        )}

        {/* Standard 4-Column Keypad */}
        <div className="grid grid-cols-4 gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={clearAll}
            className="calc-btn min-h-[50px] sm:min-h-[54px] rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50/70 dark:bg-red-950/30 text-red-700 dark:text-red-300 font-semibold text-base hover:bg-red-100/80 dark:hover:bg-red-900/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 whitespace-nowrap select-none cursor-pointer"
            aria-label="Clear all"
          >
            C
          </button>
          <button
            type="button"
            onClick={handleBackspace}
            className={utilBtnClass}
            aria-label="Delete last character"
            title="Backspace"
          >
            <Delete className="w-5 h-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => appendPostfix('%')}
            className={utilBtnClass}
            aria-label="Percentage"
          >
            %
          </button>
          <button
            type="button"
            onClick={() => appendOperator('÷')}
            className={opBtnClass}
            aria-label="Divide"
          >
            ÷
          </button>

          <button type="button" onClick={() => appendDigitOrConstant('7')} className={numBtnClass}>
            7
          </button>
          <button type="button" onClick={() => appendDigitOrConstant('8')} className={numBtnClass}>
            8
          </button>
          <button type="button" onClick={() => appendDigitOrConstant('9')} className={numBtnClass}>
            9
          </button>
          <button
            type="button"
            onClick={() => appendOperator('×')}
            className={opBtnClass}
            aria-label="Multiply"
          >
            ×
          </button>

          <button type="button" onClick={() => appendDigitOrConstant('4')} className={numBtnClass}>
            4
          </button>
          <button type="button" onClick={() => appendDigitOrConstant('5')} className={numBtnClass}>
            5
          </button>
          <button type="button" onClick={() => appendDigitOrConstant('6')} className={numBtnClass}>
            6
          </button>
          <button
            type="button"
            onClick={() => appendOperator('-')}
            className={opBtnClass}
            aria-label="Subtract"
          >
            −
          </button>

          <button type="button" onClick={() => appendDigitOrConstant('1')} className={numBtnClass}>
            1
          </button>
          <button type="button" onClick={() => appendDigitOrConstant('2')} className={numBtnClass}>
            2
          </button>
          <button type="button" onClick={() => appendDigitOrConstant('3')} className={numBtnClass}>
            3
          </button>
          <button
            type="button"
            onClick={() => appendOperator('+')}
            className={opBtnClass}
            aria-label="Add"
          >
            +
          </button>

          <button
            type="button"
            onClick={toggleSign}
            className={numBtnClass}
            aria-label="Toggle positive or negative sign"
          >
            ±
          </button>
          <button type="button" onClick={() => appendDigitOrConstant('0')} className={numBtnClass}>
            0
          </button>
          <button
            type="button"
            onClick={() => appendDigitOrConstant('.')}
            className={numBtnClass}
            aria-label="Decimal point"
          >
            .
          </button>
          <button
            type="button"
            onClick={handleEvaluate}
            className="calc-btn min-h-[50px] sm:min-h-[54px] rounded-xl bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white font-mono-tabular text-xl font-semibold shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-600 dark:focus-visible:ring-offset-slate-900 whitespace-nowrap select-none cursor-pointer"
            aria-label="Calculate result"
          >
            =
          </button>
        </div>
      </div>
    </section>
  );
};
