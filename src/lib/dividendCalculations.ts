export type InvestmentAmount = 1000000 | 2000000 | 3000000 | 4000000 | 5000000 | 6000000 | 7000000 | 8000000 | 9000000 | 10000000 | 11000000 | 12000000 | 13000000 | 14000000 | 15000000 | 20000000;

export type TenureMonths = 6 | 12 | 18 | 24;

export interface DividendTableEntry {
  months: TenureMonths;
  label: string;
  rate: number;
  minAmount?: InvestmentAmount;
  maxAmount?: InvestmentAmount;
}

export const DIVIDEND_TABLE: DividendTableEntry[] = [
  { months: 6, label: '6 Months — 16% Dividend', rate: 0.16, maxAmount: 10000000 },
  { months: 12, label: '12 Months — 37% Dividend', rate: 0.37 },
  { months: 18, label: '18 Months — 47% Dividend', rate: 0.47 },
  { months: 24, label: '24 Months — 74% Dividend', rate: 0.74 },
];

export const INVESTMENT_TIERS: InvestmentAmount[] = [
  1000000, 2000000, 3000000, 4000000, 5000000, 6000000, 7000000, 8000000,
  9000000, 10000000, 11000000, 12000000, 13000000, 14000000, 15000000, 20000000,
];

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', minimumFractionDigits: 0 }).format(amount);
}

export function calculateDividend(principal: number, tenureMonths: TenureMonths): { dividend: number; totalMaturity: number; rate: number } {
  const entry = DIVIDEND_TABLE.find((d) => d.months === tenureMonths);
  if (!entry) throw new Error(`Invalid tenure: ${tenureMonths}`);
  const rate = entry.rate;
  const dividend = Math.round(principal * rate);
  const totalMaturity = principal + dividend;
  return { dividend, totalMaturity, rate };
}

export function getAvailableTenures(principal: number): DividendTableEntry[] {
  return DIVIDEND_TABLE.filter((d) => !d.maxAmount || principal <= d.maxAmount);
}

export function getDefaultTenure(principal: number): TenureMonths {
  const available = getAvailableTenures(principal);
  return available[0]?.months ?? 12;
}

export function getMaturityDate(agreementDate: string, tenureMonths: TenureMonths): Date {
  const date = new Date(agreementDate);
  date.setMonth(date.getMonth() + tenureMonths);
  return date;
}

export function formatDate(dateStr: string | Date): string {
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-NG', { year: 'numeric', month: 'long', day: 'numeric' });
}