import { GpaSubject } from '../types/calculator';

export interface GradeOption {
  label: string;
  points: number;
}

export const GRADE_SCALE: GradeOption[] = [
  { label: 'A+', points: 4.0 },
  { label: 'A', points: 4.0 },
  { label: 'A-', points: 3.7 },
  { label: 'B+', points: 3.3 },
  { label: 'B', points: 3.0 },
  { label: 'B-', points: 2.7 },
  { label: 'C+', points: 2.3 },
  { label: 'C', points: 2.0 },
  { label: 'C-', points: 1.7 },
  { label: 'D+', points: 1.3 },
  { label: 'D', points: 1.0 },
  { label: 'F', points: 0.0 },
];

export interface GpaSummary {
  gpa: number | null;
  totalCredits: number;
  totalQualityPoints: number;
  validSubjectCount: number;
  errors: string[];
}

export function calculateGpa(subjects: GpaSubject[]): GpaSummary {
  const errors: string[] = [];
  let totalCredits = 0;
  let totalQualityPoints = 0;
  let validSubjectCount = 0;

  if (subjects.length === 0) {
    return {
      gpa: null,
      totalCredits: 0,
      totalQualityPoints: 0,
      validSubjectCount: 0,
      errors: ['Add at least one subject to calculate GPA.'],
    };
  }

  subjects.forEach((sub, idx) => {
    const creditsNum = Number(sub.credits);
    const gradeObj = GRADE_SCALE.find((g) => g.label === sub.grade);
    const rowLabel = sub.name.trim() ? `"${sub.name.trim()}"` : `Subject ${idx + 1}`;

    if (sub.credits.trim() === '' || Number.isNaN(creditsNum) || creditsNum <= 0) {
      errors.push(`${rowLabel}: enter credit hours greater than 0.`);
      return;
    }

    if (creditsNum > 30) {
      errors.push(`${rowLabel}: credit hours should be 30 or less.`);
      return;
    }

    if (!gradeObj) {
      errors.push(`${rowLabel}: select a valid grade.`);
      return;
    }

    totalCredits += creditsNum;
    totalQualityPoints += creditsNum * gradeObj.points;
    validSubjectCount++;
  });

  if (totalCredits === 0 || validSubjectCount === 0) {
    return {
      gpa: null,
      totalCredits: 0,
      totalQualityPoints: 0,
      validSubjectCount: 0,
      errors,
    };
  }

  return {
    gpa: totalQualityPoints / totalCredits,
    totalCredits,
    totalQualityPoints,
    validSubjectCount,
    errors,
  };
}

export interface EmiResult {
  monthlyEmi?: number;
  totalPayment?: number;
  totalInterest?: number;
  months?: number;
  error?: string;
}

export function calculateEmi(
  principal: number,
  annualRate: number,
  duration: number,
  durationUnit: 'years' | 'months'
): EmiResult {
  if (!Number.isFinite(principal) || principal <= 0) {
    return { error: 'Loan amount must be greater than 0.' };
  }
  if (!Number.isFinite(annualRate) || annualRate < 0 || annualRate > 100) {
    return { error: 'Interest rate must be between 0% and 100%.' };
  }
  if (!Number.isFinite(duration) || duration <= 0) {
    return { error: 'Loan duration must be greater than 0.' };
  }

  const months = durationUnit === 'years' ? Math.round(duration * 12) : Math.round(duration);
  if (months <= 0) {
    return { error: 'Total loan duration must be at least 1 month.' };
  }
  if (months > 1200) {
    return { error: 'Loan duration cannot exceed 100 years (1,200 months).' };
  }

  if (annualRate === 0) {
    const monthlyEmi = principal / months;
    return {
      monthlyEmi,
      totalPayment: principal,
      totalInterest: 0,
      months,
    };
  }

  const monthlyRate = annualRate / 12 / 100;
  const factor = Math.pow(1 + monthlyRate, months);
  const monthlyEmi = (principal * monthlyRate * factor) / (factor - 1);
  const totalPayment = monthlyEmi * months;
  const totalInterest = totalPayment - principal;

  if (!Number.isFinite(monthlyEmi) || !Number.isFinite(totalPayment)) {
    return { error: 'Loan calculation exceeds numeric limits. Please adjust inputs.' };
  }

  return {
    monthlyEmi,
    totalPayment,
    totalInterest,
    months,
  };
}
