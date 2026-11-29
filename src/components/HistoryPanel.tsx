import React from 'react';
import { History, RotateCcw, Trash2 } from 'lucide-react';
import { HistoryItem } from '../types/calculator';

interface HistoryPanelProps {
  history: HistoryItem[];
  onReuseItem: (item: HistoryItem) => void;
  onClearHistory: () => void;
}

export const HistoryPanel: React.FC<HistoryPanelProps> = ({
  history,
  onReuseItem,
  onClearHistory,
}) => {
  return (
    <aside
      aria-label="Calculation History"
      className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col max-h-[640px]"
    >
      <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <History className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" aria-hidden="true" />
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50 truncate">
            History
          </h2>
          {history.length > 0 && (
            <span className="text-xs font-mono-tabular text-slate-500 dark:text-slate-400">
              · {history.length}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={onClearHistory}
          disabled={history.length === 0}
          className="calc-btn inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg text-slate-600 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 disabled:opacity-40 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
          Clear History
        </button>
      </div>

      {history.length === 0 ? (
        <div className="px-5 py-12 text-center flex-1 flex flex-col items-center justify-center">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            No saved calculations yet
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 max-w-[240px]">
            Results from your calculations will appear here so you can review or reuse them anytime.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-slate-200 dark:divide-slate-800 overflow-y-auto thin-scrollbar flex-1">
          {history.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onReuseItem(item)}
              title="Click to reuse this calculation"
              className="group w-full text-left px-5 py-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/60 focus-visible:outline-none focus-visible:bg-slate-50 dark:focus-visible:bg-slate-800/60 transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <div className="truncate">
                  <span>{item.category}</span>
                  <span aria-hidden="true"> · </span>
                  <time dateTime={item.timestamp}>{formatTimestamp(item.timestamp)}</time>
                </div>
                <span className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity shrink-0">
                  <RotateCcw className="w-3 h-3" aria-hidden="true" />
                  Reuse
                </span>
              </div>

              <div className="mt-1 font-mono-tabular text-xs sm:text-sm text-slate-600 dark:text-slate-300 truncate">
                {item.expression}
              </div>

              <div className="mt-0.5 font-mono-tabular text-base font-semibold text-slate-900 dark:text-slate-50 truncate">
                = {item.result}
              </div>
            </button>
          ))}
        </div>
      )}
    </aside>
  );
};

function formatTimestamp(iso: string): string {
  try {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return iso;
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}
