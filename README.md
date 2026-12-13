# Loan EMI Calculator

A small React and TypeScript web component for calculating the monthly EMI and total interest payable on a loan.

## Features

- Inputs for loan amount, annual interest rate, and tenure in months
- Live calculation as inputs change
- Inline validation with clear, field-specific error messages
- Handles empty, invalid, negative, and excessive values
- Handles the 0% interest edge case separately
- Accepts comma-formatted amounts such as `5,00,000`
- Displays monthly EMI, principal, total interest, and total payable
- Principal-versus-interest breakdown bar
- Responsive and keyboard-accessible interface
- INR formatting using Indian number grouping

## Tech stack

- React
- TypeScript
- Vite
- Vitest

## Run locally

```bash
npm install
npm run dev
```

Then open the local URL shown by Vite.

## Verify

```bash
npm test
npm run build
```

## Calculation

The calculator uses the reducing-balance EMI formula:

```text
r = annual interest rate / 12 / 100

EMI = P × r × (1 + r)^n / ((1 + r)^n − 1)

Total interest = (EMI × n) − P
```

Where:

- `P` is the principal loan amount
- `r` is the monthly interest rate
- `n` is the tenure in months

For a 0% loan, the formula would divide by zero, so the calculator uses:

```text
EMI = P / n
```

### Example

For a loan of ₹5,00,000 at 10% annual interest over 60 months:

- Monthly EMI: **₹10,623.52**
- Total interest: **₹1,37,411.34**
- Total payable: **₹6,37,411.34**

## Validation rules

- Loan amount is required and must be greater than 0 and no more than ₹100 crore.
- Annual interest rate is required and must be between 0% and 100%.
- Tenure is required and must be a whole number between 1 and 600 months.
- Results are hidden while any input is invalid.

## Project structure

```text
src/
  components/
    EmiCalculator.tsx   # Reusable React component and input feedback
  lib/
    emi.ts              # Pure validation, calculation, and formatting logic
    emi.test.ts         # Unit tests for calculations and edge cases
  App.tsx
  main.tsx
  styles.css
```

Keeping calculation and validation in `src/lib/emi.ts` separates the financial logic from React rendering, making it easier to test and reuse.

## AI-assisted development

This assignment was developed with **Muse AI** as a development assistant, as discussed with the hiring team. Muse was used to break down the requirements, plan the component structure, implement the calculator, and identify edge cases. The EMI formula and implementation were cross-checked against a known example, and the calculation and validation logic are covered by automated tests.
