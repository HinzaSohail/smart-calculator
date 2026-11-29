import React, { useMemo, useState } from 'react';
import { AlertCircle, BookmarkPlus, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { GpaSubject } from '../types/calculator';
import { calculateGpa, GRADE_SCALE } from '../utils/financialGpa';

interface GpaCalculatorProps {
  onRecordHistory: (
    category: 'GPA',
    expression: string,
    result: string,
    rawResult: string
  ) => void;
}

const createInitialSubjects = (): GpaSubject[] => [
  { id: 'sub-1', name: 'Calculus I', credits: '4', grade: 'A' },
  { id: 'sub-2', name: 'Computer Science', credits: '3', grade: 'A-' },
  { id: 'sub-3', name: 'Academic Writing', credits: '3', grade: 'B+' },
];

export const GpaCalculator: React.FC<GpaCalculatorProps> = ({ onRecordHistory }) => {
  const [subjects, setSubjects] = useState<GpaSubject[]>(createInitialSubjects);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);
  const [submitAttempted, setSubmitAttempted] = useState(false);

  const summary = useMemo(() => calculateGpa(subjects), [subjects]);

  const handleAddSubject = () => {
    setSaveFeedback(null);
    setSubjects((prev) => [
      ...prev,
      {
        id: `sub-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: '',
        credits: '3',
        grade: 'A',
      },
    ]);
  };

  const handleUpdateSubject = (id: string, field: keyof GpaSubject, value: string) => {
    setSaveFeedback(null);
    setSubjects((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const handleRemoveSubject = (id: string) => {
    setSaveFeedback(null);
    setSubjects((prev) => prev.filter((item) => item.id !== id));
  };

  const handleResetAll = () => {
    setSubjects(createInitialSubjects());
    setSubmitAttempted(false);
    setSaveFeedback(null);
  };

  const handleSaveToHistory = () => {
    setSubmitAttempted(true);
    if (summary.errors.length > 0 || summary.gpa === null) {
      setSaveFeedback(null);
      return;
    }

    const gpaFormatted = summary.gpa.toFixed(2);
    const expr = `GPA · ${summary.validSubjectCount} subject${
      summary.validSubjectCount === 1 ? '' : 's'
    }, ${summary.totalCredits} credits`;
    onRecordHistory('GPA', expr, `${gpaFormatted} / 4.00`, gpaFormatted);
    setSaveFeedback('Saved GPA calculation to history.');
  };

  return (
    <section
      aria-label="GPA Calculator"
      className="animate-panel-enter bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden"
    >
      {/* Header & Live Summary Strip */}
      <div className="px-5 sm:px-6 py-5 border-b border-slate-200 dark:border-slate-800">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
              GPA Calculator
            </h2>
            <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
              Standard 4.00 scale · Automatically updates as you edit subjects
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleResetAll}
              className="calc-btn inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Reset All
            </button>
          </div>
        </div>

        {/* Summary Metrics (hairline dividers, no nested cards) */}
        <div className="mt-5 pt-5 border-t border-slate-200 dark:border-slate-800 grid grid-cols-3 gap-4 divide-x divide-slate-200 dark:divide-slate-800">
          <div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Cumulative GPA
            </div>
            <div className="mt-1 font-mono-tabular text-2xl sm:text-3xl font-semibold text-blue-600 dark:text-blue-400">
              {summary.gpa !== null && summary.errors.length === 0
                ? summary.gpa.toFixed(2)
                : '—'}
            </div>
          </div>

          <div className="pl-4">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Total Credits
            </div>
            <div className="mt-1 font-mono-tabular text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-50">
              {summary.totalCredits > 0 ? summary.totalCredits : '0'}
            </div>
          </div>

          <div className="pl-4">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Quality Points
            </div>
            <div className="mt-1 font-mono-tabular text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-50">
              {summary.totalQualityPoints > 0 ? summary.totalQualityPoints.toFixed(1) : '0.0'}
            </div>
          </div>
        </div>
      </div>

      {/* Subject Rows */}
      <div className="p-5 sm:p-6 space-y-4">
        {subjects.length === 0 ? (
          <div className="py-10 text-center">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              No subjects added yet. Add your first course to calculate your GPA.
            </p>
            <button
              type="button"
              onClick={handleAddSubject}
              className="calc-btn mt-4 inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              Add First Subject
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {/* Column labels on desktop */}
            <div className="hidden sm:grid sm:grid-cols-12 gap-3 pb-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <div className="col-span-5">Course / Subject Name</div>
              <div className="col-span-3">Credit Hours</div>
              <div className="col-span-3">Grade</div>
              <div className="col-span-1 text-right">Remove</div>
            </div>

            {subjects.map((subject, idx) => {
              const creditsVal = Number(subject.credits);
              const isCreditsInvalid =
                subject.credits.trim() === '' ||
                Number.isNaN(creditsVal) ||
                creditsVal <= 0 ||
                creditsVal > 30;

              return (
                <div
                  key={subject.id}
                  className="py-3.5 first:pt-2 last:pb-2 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center"
                >
                  <div className="sm:col-span-5">
                    <label
                      htmlFor={`subject-name-${subject.id}`}
                      className="sm:hidden block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1"
                    >
                      Course / Subject {idx + 1}
                    </label>
                    <input
                      id={`subject-name-${subject.id}`}
                      type="text"
                      value={subject.name}
                      onChange={(e) => handleUpdateSubject(subject.id, 'name', e.target.value)}
                      placeholder={`Subject ${idx + 1} (e.g. Physics)`}
                      className="w-full min-h-[42px] px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                    />
                  </div>

                  <div className="grid grid-cols-2 sm:contents gap-3">
                    <div className="sm:col-span-3">
                      <label
                        htmlFor={`subject-credits-${subject.id}`}
                        className="sm:hidden block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1"
                      >
                        Credit Hours
                      </label>
                      <input
                        id={`subject-credits-${subject.id}`}
                        type="number"
                        min="0.5"
                        max="30"
                        step="0.5"
                        value={subject.credits}
                        onChange={(e) =>
                          handleUpdateSubject(subject.id, 'credits', e.target.value)
                        }
                        aria-invalid={isCreditsInvalid}
                        className={`w-full min-h-[42px] px-3 py-2 font-mono-tabular text-sm rounded-lg border bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50 focus:outline-none focus:ring-2 focus:border-transparent ${
                          isCreditsInvalid
                            ? 'border-red-400 dark:border-red-600 focus:ring-red-500'
                            : 'border-slate-200 dark:border-slate-700 focus:ring-blue-600'
                        }`}
                      />
                    </div>

                    <div className="sm:col-span-3">
                      <label
                        htmlFor={`subject-grade-${subject.id}`}
                        className="sm:hidden block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1"
                      >
                        Grade
                      </label>
                      <select
                        id={`subject-grade-${subject.id}`}
                        value={subject.grade}
                        onChange={(e) => handleUpdateSubject(subject.id, 'grade', e.target.value)}
                        className="w-full min-h-[42px] px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent cursor-pointer"
                      >
                        {GRADE_SCALE.map((g) => (
                          <option key={g.label} value={g.label}>
                            {g.label} ({g.points.toFixed(1)})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="sm:col-span-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() => handleRemoveSubject(subject.id)}
                      aria-label={`Remove ${subject.name || `subject ${idx + 1}`}`}
                      className="calc-btn min-h-[42px] min-w-[42px] inline-flex items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Validation Errors */}
        {(summary.errors.length > 0 && (submitAttempted || subjects.some((s) => s.credits !== ''))) && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-3.5 py-2.5 text-sm text-red-700 dark:text-red-300"
          >
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
            <div className="space-y-0.5">
              {summary.errors.map((err, i) => (
                <p key={i}>{err}</p>
              ))}
            </div>
          </div>
        )}

        {saveFeedback && (
          <p className="text-sm font-medium text-emerald-700 dark:text-emerald-400">
            {saveFeedback}
          </p>
        )}

        {/* Bottom Actions */}
        {subjects.length > 0 && (
          <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleAddSubject}
              className="calc-btn inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              Add Subject
            </button>

            <button
              type="button"
              onClick={handleSaveToHistory}
              className="calc-btn inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium rounded-lg bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap cursor-pointer"
            >
              <BookmarkPlus className="w-4 h-4" aria-hidden="true" />
              Save to History
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
