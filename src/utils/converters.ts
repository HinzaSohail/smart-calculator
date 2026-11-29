import { UnitCategory } from '../types/calculator';

export interface UnitDefinition {
  id: string;
  label: string;
  symbol: string;
  factorToBase?: number; // Linear factor to base unit (not used for temperature)
}

export interface CategoryConfig {
  label: string;
  units: UnitDefinition[];
}

export const UNIT_CATEGORIES: Record<UnitCategory, CategoryConfig> = {
  length: {
    label: 'Length',
    units: [
      { id: 'm', label: 'Meter', symbol: 'm', factorToBase: 1 },
      { id: 'km', label: 'Kilometer', symbol: 'km', factorToBase: 1000 },
      { id: 'cm', label: 'Centimeter', symbol: 'cm', factorToBase: 0.01 },
      { id: 'mm', label: 'Millimeter', symbol: 'mm', factorToBase: 0.001 },
      { id: 'mi', label: 'Mile', symbol: 'mi', factorToBase: 1609.344 },
      { id: 'yd', label: 'Yard', symbol: 'yd', factorToBase: 0.9144 },
      { id: 'ft', label: 'Foot', symbol: 'ft', factorToBase: 0.3048 },
      { id: 'in', label: 'Inch', symbol: 'in', factorToBase: 0.0254 },
    ],
  },
  weight: {
    label: 'Weight',
    units: [
      { id: 'kg', label: 'Kilogram', symbol: 'kg', factorToBase: 1 },
      { id: 'g', label: 'Gram', symbol: 'g', factorToBase: 0.001 },
      { id: 'mg', label: 'Milligram', symbol: 'mg', factorToBase: 0.000001 },
      { id: 'lb', label: 'Pound', symbol: 'lb', factorToBase: 0.45359237 },
      { id: 'oz', label: 'Ounce', symbol: 'oz', factorToBase: 0.028349523125 },
      { id: 't', label: 'Metric Ton', symbol: 't', factorToBase: 1000 },
    ],
  },
  temperature: {
    label: 'Temperature',
    units: [
      { id: 'c', label: 'Celsius', symbol: '°C' },
      { id: 'f', label: 'Fahrenheit', symbol: '°F' },
      { id: 'k', label: 'Kelvin', symbol: 'K' },
    ],
  },
  area: {
    label: 'Area',
    units: [
      { id: 'sqm', label: 'Square Meter', symbol: 'm²', factorToBase: 1 },
      { id: 'sqkm', label: 'Square Kilometer', symbol: 'km²', factorToBase: 1_000_000 },
      { id: 'sqft', label: 'Square Foot', symbol: 'ft²', factorToBase: 0.09290304 },
      { id: 'sqyd', label: 'Square Yard', symbol: 'yd²', factorToBase: 0.83612736 },
      { id: 'ac', label: 'Acre', symbol: 'ac', factorToBase: 4046.8564224 },
      { id: 'ha', label: 'Hectare', symbol: 'ha', factorToBase: 10_000 },
    ],
  },
  time: {
    label: 'Time',
    units: [
      { id: 's', label: 'Second', symbol: 's', factorToBase: 1 },
      { id: 'ms', label: 'Millisecond', symbol: 'ms', factorToBase: 0.001 },
      { id: 'min', label: 'Minute', symbol: 'min', factorToBase: 60 },
      { id: 'hr', label: 'Hour', symbol: 'hr', factorToBase: 3600 },
      { id: 'day', label: 'Day', symbol: 'day', factorToBase: 86400 },
      { id: 'wk', label: 'Week', symbol: 'wk', factorToBase: 604800 },
      { id: 'yr', label: 'Year (365d)', symbol: 'yr', factorToBase: 31536000 },
    ],
  },
};

export interface ConversionResult {
  value?: number;
  error?: string;
}

export function convertUnits(
  category: UnitCategory,
  value: number,
  fromUnitId: string,
  toUnitId: string
): ConversionResult {
  if (!Number.isFinite(value)) {
    return { error: 'Please enter a valid number.' };
  }

  if (category !== 'temperature' && value < 0) {
    return { error: `${UNIT_CATEGORIES[category].label} cannot be negative.` };
  }

  if (category === 'temperature') {
    let celsius: number;
    if (fromUnitId === 'c') {
      if (value < -273.15) return { error: 'Temperature cannot be below absolute zero (-273.15 °C).' };
      celsius = value;
    } else if (fromUnitId === 'f') {
      if (value < -459.67) return { error: 'Temperature cannot be below absolute zero (-459.67 °F).' };
      celsius = ((value - 32) * 5) / 9;
    } else {
      if (value < 0) return { error: 'Kelvin temperature cannot be negative (below 0 K).' };
      celsius = value - 273.15;
    }

    let result: number;
    if (toUnitId === 'c') result = celsius;
    else if (toUnitId === 'f') result = (celsius * 9) / 5 + 32;
    else result = celsius + 273.15;

    return { value: Number(result.toPrecision(12)) };
  }

  const units = UNIT_CATEGORIES[category].units;
  const fromUnit = units.find((u) => u.id === fromUnitId);
  const toUnit = units.find((u) => u.id === toUnitId);

  if (!fromUnit?.factorToBase || !toUnit?.factorToBase) {
    return { error: 'Invalid unit selection.' };
  }

  const baseValue = value * fromUnit.factorToBase;
  const converted = baseValue / toUnit.factorToBase;
  return { value: Number(converted.toPrecision(12)) };
}

export function formatConvertedValue(num: number): string {
  if (!Number.isFinite(num)) return '0';
  if (Object.is(num, -0)) return '0';
  if (Math.abs(num) >= 1e12 || (Math.abs(num) > 0 && Math.abs(num) < 1e-7)) {
    return num.toExponential(6).replace(/\.?0+e/, 'e');
  }
  const rounded = Number(num.toFixed(8));
  return rounded.toLocaleString('en-US', { maximumFractionDigits: 8 });
}
