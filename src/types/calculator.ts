export type CalculatorTab = 'calculator' | 'gpa' | 'percentage' | 'emi' | 'converter';

export type CalculatorSubMode = 'basic' | 'scientific';

export type AngleUnit = 'deg' | 'rad';

export interface HistoryItem {
  id: string;
  category: 'Basic' | 'Scientific' | 'GPA' | 'Percentage' | 'EMI' | 'Converter';
  expression: string;
  result: string;
  rawResult?: string;
  timestamp: string;
  tab: CalculatorTab;
  subMode?: CalculatorSubMode;
  angleUnit?: AngleUnit;
}

export interface GpaSubject {
  id: string;
  name: string;
  credits: string;
  grade: string;
}

export type UnitCategory = 'length' | 'weight' | 'temperature' | 'area' | 'time';
