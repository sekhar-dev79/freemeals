export const GRADE_SCALES = {
  ten: { label: '10-point (O, A+, A…)', max: 10, grades: { O: 10, 'A+': 9, A: 8, 'B+': 7, B: 6, C: 5, P: 4, 'F or absent': 0 } },
  four: { label: '4-point (A, A−, B+…)', max: 4, grades: { A: 4, 'A−': 3.7, 'B+': 3.3, B: 3, 'B−': 2.7, 'C+': 2.3, C: 2, 'C−': 1.7, 'D+': 1.3, D: 1, F: 0 } },
} as const;
export type GradeScale = keyof typeof GRADE_SCALES;

/** Each grade counts in proportion to its credits. Nothing until there is at least one credit. */
export function gradeAverage(courses: { credits: number; points: number }[]): number | undefined {
  const credits = courses.reduce((sum, course) => sum + course.credits, 0);
  return credits > 0 ? courses.reduce((sum, course) => sum + course.credits * course.points, 0) / credits : undefined;
}

/** percentage = (CGPA − minus) × times + plus */
export interface Conversion {
  minus: number;
  times: number;
  plus: number;
}
export const toPercentage = (cgpa: number, { minus, times, plus }: Conversion) => (cgpa - minus) * times + plus;
export const toCgpa = (percentage: number, { minus, times, plus }: Conversion) => (percentage - plus) / times + minus;

/** The final exam score that brings the overall mark to the target. */
export const scoreNeeded = (current: number, finalWeight: number, target: number) => (target - current * (1 - finalWeight / 100)) / (finalWeight / 100);

export function attendance(attended: number, held: number, required: number): { percent: number; canMiss: number; mustAttend: number } {
  const need = required / 100;
  // The small allowance stops rounding errors from adding a class at exact boundaries.
  const canMiss = need > 0 ? Math.max(0, Math.floor(attended / need - held + 1e-9)) : Infinity;
  const short = need * held - attended;
  const mustAttend = short <= 1e-9 ? 0 : need >= 1 ? Infinity : Math.ceil(short / (1 - need) - 1e-9);
  return { percent: held ? (attended / held) * 100 : 0, canMiss, mustAttend };
}

export interface LoanYear {
  year: number;
  principal: number;
  interest: number;
  balance: number;
}
export function loan(amount: number, yearlyRate: number, months: number): { emi: number; total: number; interest: number; years: LoanYear[] } {
  const rate = yearlyRate / 1200;
  const emi = rate === 0 ? amount / months : (amount * rate * (1 + rate) ** months) / ((1 + rate) ** months - 1);
  const years: LoanYear[] = [];
  let balance = amount;
  for (let month = 0; month < months; month++) {
    if (month % 12 === 0) years.push({ year: years.length + 1, principal: 0, interest: 0, balance });
    const row = years.at(-1)!;
    const interest = balance * rate;
    row.interest += interest;
    row.principal += emi - interest;
    balance = Math.max(0, balance - (emi - interest));
    row.balance = balance < 0.005 ? 0 : balance;
  }
  return { emi, total: emi * months, interest: emi * months - amount, years };
}

export const simpleInterest = (principal: number, rate: number, years: number) => (principal * rate * years) / 100;
export const compoundInterest = (principal: number, rate: number, years: number, timesAYear: number) =>
  principal * (1 + rate / 100 / timesAYear) ** (timesAYear * years) - principal;

export const rupees = (value: number) => `₹${value.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;

// ---------------------------------------------------------------------------
// Dates, as YYYY-MM-DD. Working in UTC keeps clock changes from adding or losing an hour.
// ---------------------------------------------------------------------------
export interface DateSpan {
  years: number;
  months: number;
  days: number;
  totalDays: number;
}
export function dateSpan(from: string, to: string): DateSpan {
  const [start, end] = from <= to ? [new Date(from), new Date(to)] : [new Date(to), new Date(from)];
  let months = (end.getUTCFullYear() - start.getUTCFullYear()) * 12 + end.getUTCMonth() - start.getUTCMonth();
  // The same day some months on, or the last day of a shorter month.
  const after = (count: number) => {
    const target = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + count + 1, 0));
    target.setUTCDate(Math.min(start.getUTCDate(), target.getUTCDate()));
    return target;
  };
  if (after(months) > end) months--;
  return {
    years: Math.floor(months / 12), months: months % 12,
    days: Math.round((end.getTime() - after(months).getTime()) / 86_400_000),
    totalDays: Math.round((end.getTime() - start.getTime()) / 86_400_000),
  };
}
const plural = (count: number, word: string) => `${count.toLocaleString('en-IN')} ${word}${count === 1 ? '' : 's'}`;
export function describeSpan({ years, months, days }: DateSpan): string {
  const parts = [years && plural(years, 'year'), months && plural(months, 'month'), days && plural(days, 'day')].filter(Boolean);
  return parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts.at(-1)}` : String(parts[0] ?? '0 days');
}
export { plural };

// ---------------------------------------------------------------------------
// Units: how many of the base unit one of each is worth. Temperature is handled apart.
// ---------------------------------------------------------------------------
export const UNITS = {
  length: { label: 'Length', units: { Millimetre: 0.001, Centimetre: 0.01, Metre: 1, Kilometre: 1000, Inch: 0.0254, Foot: 0.3048, Yard: 0.9144, Mile: 1609.344 } },
  mass: { label: 'Weight', units: { Milligram: 1e-6, Gram: 0.001, Kilogram: 1, Quintal: 100, Tonne: 1000, Ounce: 0.028349523125, Pound: 0.45359237, Tola: 0.0116638038 } },
  temperature: { label: 'Temperature', units: { Celsius: 0, Fahrenheit: 0, Kelvin: 0 } },
  area: { label: 'Area', units: { 'Square centimetre': 0.0001, 'Square metre': 1, 'Square kilometre': 1e6, Hectare: 10_000, 'Square foot': 0.09290304, 'Square yard': 0.83612736, Cent: 40.468564224, Acre: 4046.8564224 } },
  volume: { label: 'Volume', units: { Millilitre: 0.001, Litre: 1, 'Cubic metre': 1000, Teaspoon: 0.005, Tablespoon: 0.015, Cup: 0.25, 'US gallon': 3.785411784, 'UK gallon': 4.54609 } },
  speed: { label: 'Speed', units: { 'Metres per second': 1, 'Kilometres per hour': 1 / 3.6, 'Miles per hour': 0.44704, Knot: 1852 / 3600 } },
  time: { label: 'Time', units: { Second: 1, Minute: 60, Hour: 3600, Day: 86_400, Week: 604_800 } },
  data: { label: 'File size', units: { Byte: 1, Kilobyte: 1e3, Megabyte: 1e6, Gigabyte: 1e9, Terabyte: 1e12, 'Kibibyte (KiB)': 1024, 'Mebibyte (MiB)': 1024 ** 2, 'Gibibyte (GiB)': 1024 ** 3 } },
  pressure: { label: 'Pressure', units: { Pascal: 1, Kilopascal: 1000, Bar: 100_000, Atmosphere: 101_325, 'Millimetre of mercury': 133.322387415, 'Pound per square inch': 6894.757293168 } },
  energy: { label: 'Energy', units: { Joule: 1, Kilojoule: 1000, Calorie: 4.184, Kilocalorie: 4184, 'Watt hour': 3600, 'Kilowatt hour': 3.6e6, Electronvolt: 1.602176634e-19 } },
} as const;
export type UnitKind = keyof typeof UNITS;

export function convertUnit(kind: UnitKind, value: number, from: string, to: string): number {
  if (kind !== 'temperature') {
    const units: Record<string, number> = UNITS[kind].units;
    return (value * units[from]!) / units[to]!;
  }
  const celsius = from === 'Fahrenheit' ? ((value - 32) * 5) / 9 : from === 'Kelvin' ? value - 273.15 : value;
  return to === 'Fahrenheit' ? (celsius * 9) / 5 + 32 : to === 'Kelvin' ? celsius + 273.15 : celsius;
}
