import { describe, expect, it } from 'vitest';
import { calculateEmi, validateEmiInputs } from './emi';

describe('calculateEmi', () => {
  it('calculates EMI, total interest, and total payment', () => {
    const result = calculateEmi({
      amount: 500_000,
      annualRate: 10,
      tenureMonths: 60,
    });

    expect(result.monthlyEmi).toBeCloseTo(10_623.52, 2);
    expect(result.totalInterest).toBeCloseTo(137_411.34, 2);
    expect(result.totalPayment).toBeCloseTo(637_411.34, 2);
  });

  it('handles a 0% interest loan without dividing by zero', () => {
    const result = calculateEmi({
      amount: 120_000,
      annualRate: 0,
      tenureMonths: 12,
    });

    expect(result).toEqual({
      monthlyEmi: 10_000,
      totalInterest: 0,
      totalPayment: 120_000,
    });
  });
});

describe('validateEmiInputs', () => {
  it('accepts comma-formatted amounts', () => {
    const { inputs, errors } = validateEmiInputs({
      amount: '5,00,000',
      annualRate: '10.5',
      tenureMonths: '60',
    });

    expect(errors).toEqual({});
    expect(inputs).toEqual({
      amount: 500_000,
      annualRate: 10.5,
      tenureMonths: 60,
    });
  });

  it('requires every field', () => {
    const { inputs, errors } = validateEmiInputs({
      amount: '',
      annualRate: ' ',
      tenureMonths: '',
    });

    expect(inputs).toBeNull();
    expect(errors.amount).toMatch(/required/i);
    expect(errors.annualRate).toMatch(/required/i);
    expect(errors.tenureMonths).toMatch(/required/i);
  });

  it('rejects zero or negative loan amounts', () => {
    expect(
      validateEmiInputs({ amount: '0', annualRate: '10', tenureMonths: '12' })
        .errors.amount,
    ).toMatch(/greater than 0/i);

    expect(
      validateEmiInputs({ amount: '-1000', annualRate: '10', tenureMonths: '12' })
        .errors.amount,
    ).toMatch(/valid loan amount/i);
  });

  it('rejects invalid and excessive interest rates', () => {
    expect(
      validateEmiInputs({ amount: '100000', annualRate: 'abc', tenureMonths: '12' })
        .errors.annualRate,
    ).toMatch(/valid interest rate/i);

    expect(
      validateEmiInputs({ amount: '100000', annualRate: '101', tenureMonths: '12' })
        .errors.annualRate,
    ).toMatch(/100% or less/i);
  });

  it('requires tenure to be a positive whole number of months', () => {
    expect(
      validateEmiInputs({ amount: '100000', annualRate: '10', tenureMonths: '12.5' })
        .errors.tenureMonths,
    ).toMatch(/whole number/i);

    expect(
      validateEmiInputs({ amount: '100000', annualRate: '10', tenureMonths: '0' })
        .errors.tenureMonths,
    ).toMatch(/at least 1 month/i);
  });
});
