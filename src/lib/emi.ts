export interface EmiInputValues {
  amount: string;
  annualRate: string;
  tenureMonths: string;
}

export interface ParsedEmiInputs {
  amount: number;
  annualRate: number;
  tenureMonths: number;
}

export type EmiField = keyof EmiInputValues;

export type EmiValidationErrors = Partial<Record<EmiField, string>>;

export interface EmiResult {
  monthlyEmi: number;
  totalInterest: number;
  totalPayment: number;
}

export const EMI_LIMITS = {
  maxAmount: 1_000_000_000, // ₹100 crore
  maxAnnualRate: 100,
  maxTenureMonths: 600, // 50 years
} as const;

const DECIMAL_PATTERN = /^(?:\d+(?:\.\d*)?|\.\d+)$/;
const INTEGER_PATTERN = /^\d+$/;

/**
 * Accepts plain numbers as well as values typed with comma separators,
 * for example "5,00,000". Signs, exponent notation, and other characters
 * are rejected so validation errors stay predictable for users.
 */
function normaliseNumericInput(value: string): string {
  return value.trim().replace(/[,\s]/g, '');
}

function parseDecimal(
  value: string,
  fieldLabel: string,
): { value: number } | { error: string } {
  const normalised = normaliseNumericInput(value);

  if (normalised === '') {
    return { error: `${fieldLabel} is required.` };
  }

  if (!DECIMAL_PATTERN.test(normalised)) {
    return { error: `Enter a valid ${fieldLabel.toLowerCase()}.` };
  }

  const parsed = Number(normalised);
  if (!Number.isFinite(parsed)) {
    return { error: `Enter a valid ${fieldLabel.toLowerCase()}.` };
  }

  return { value: parsed };
}

export function validateEmiInputs(values: EmiInputValues): {
  inputs: ParsedEmiInputs | null;
  errors: EmiValidationErrors;
} {
  const errors: EmiValidationErrors = {};

  const amount = parseDecimal(values.amount, 'Loan amount');
  if ('error' in amount) {
    errors.amount = amount.error;
  } else if (amount.value <= 0) {
    errors.amount = 'Loan amount must be greater than 0.';
  } else if (amount.value > EMI_LIMITS.maxAmount) {
    errors.amount = 'Loan amount must be ₹100 crore or less.';
  }

  const annualRate = parseDecimal(values.annualRate, 'Interest rate');
  if ('error' in annualRate) {
    errors.annualRate = annualRate.error;
  } else if (annualRate.value < 0) {
    errors.annualRate = 'Interest rate cannot be negative.';
  } else if (annualRate.value > EMI_LIMITS.maxAnnualRate) {
    errors.annualRate = 'Interest rate must be 100% or less.';
  }

  const tenureText = normaliseNumericInput(values.tenureMonths);
  let tenureMonths: number | null = null;

  if (tenureText === '') {
    errors.tenureMonths = 'Tenure is required.';
  } else if (!INTEGER_PATTERN.test(tenureText)) {
    errors.tenureMonths = 'Enter tenure as a whole number of months.';
  } else {
    tenureMonths = Number(tenureText);
    if (!Number.isSafeInteger(tenureMonths) || tenureMonths <= 0) {
      errors.tenureMonths = 'Tenure must be at least 1 month.';
    } else if (tenureMonths > EMI_LIMITS.maxTenureMonths) {
      errors.tenureMonths = 'Tenure must be 600 months (50 years) or less.';
    }
  }

  if (
    Object.keys(errors).length > 0 ||
    'error' in amount ||
    'error' in annualRate ||
    tenureMonths === null
  ) {
    return { inputs: null, errors };
  }

  return {
    inputs: {
      amount: amount.value,
      annualRate: annualRate.value,
      tenureMonths,
    },
    errors,
  };
}

export function calculateEmi({
  amount,
  annualRate,
  tenureMonths,
}: ParsedEmiInputs): EmiResult {
  const monthlyRate = annualRate / 12 / 100;

  // The standard EMI formula divides by the monthly rate, so a 0% loan
  // needs this explicit branch instead of producing NaN.
  const monthlyEmi =
    monthlyRate === 0
      ? amount / tenureMonths
      : (amount * monthlyRate * (1 + monthlyRate) ** tenureMonths) /
        ((1 + monthlyRate) ** tenureMonths - 1);

  const totalPayment = monthlyEmi * tenureMonths;

  return {
    monthlyEmi,
    totalInterest: totalPayment - amount,
    totalPayment,
  };
}

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatInr(value: number): string {
  return inrFormatter.format(value);
}
