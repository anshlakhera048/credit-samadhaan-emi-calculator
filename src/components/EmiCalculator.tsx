import { useMemo, useState } from 'react';
import {
  calculateEmi,
  formatInr,
  validateEmiInputs,
  type EmiField,
  type EmiInputValues,
} from '../lib/emi';

const DEFAULT_VALUES: EmiInputValues = {
  amount: '500000',
  annualRate: '10',
  tenureMonths: '60',
};

interface FieldConfig {
  name: EmiField;
  label: string;
  helperText: string;
  prefix?: string;
  suffix?: string;
  inputMode: 'decimal' | 'numeric';
  placeholder: string;
}

const FIELDS: FieldConfig[] = [
  {
    name: 'amount',
    label: 'Loan amount',
    helperText: 'Total amount you plan to borrow.',
    prefix: '₹',
    inputMode: 'decimal',
    placeholder: '5,00,000',
  },
  {
    name: 'annualRate',
    label: 'Annual interest rate',
    helperText: 'Use 0 for an interest-free loan.',
    suffix: '%',
    inputMode: 'decimal',
    placeholder: '10',
  },
  {
    name: 'tenureMonths',
    label: 'Tenure',
    helperText: 'Repayment period in whole months.',
    suffix: 'months',
    inputMode: 'numeric',
    placeholder: '60',
  },
];

export function EmiCalculator() {
  const [values, setValues] = useState<EmiInputValues>(DEFAULT_VALUES);
  const [touched, setTouched] = useState<Partial<Record<EmiField, boolean>>>({});

  const { inputs, errors } = useMemo(() => validateEmiInputs(values), [values]);
  const result = useMemo(
    () => (inputs ? calculateEmi(inputs) : null),
    [inputs],
  );

  const principalShare =
    inputs && result && result.totalPayment > 0
      ? (inputs.amount / result.totalPayment) * 100
      : 0;

  function updateField(field: EmiField, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setTouched((current) => ({ ...current, [field]: true }));
  }

  function resetCalculator() {
    setValues(DEFAULT_VALUES);
    setTouched({});
  }

  return (
    <section className="calculator" aria-labelledby="calculator-title">
      <div className="calculator__intro">
        <p className="eyebrow">Loan planning</p>
        <h1 id="calculator-title">EMI Calculator</h1>
        <p>
          Enter the loan amount, annual interest rate, and tenure to see the
          monthly EMI and total interest payable.
        </p>
      </div>

      <div className="calculator__grid">
        <form
          className="calculator__form"
          noValidate
          onSubmit={(event) => event.preventDefault()}
        >
          {FIELDS.map((field) => {
            const error = touched[field.name] ? errors[field.name] : undefined;
            const helperId = `${field.name}-helper`;
            const errorId = `${field.name}-error`;

            return (
              <div className="field" key={field.name}>
                <label htmlFor={field.name}>{field.label}</label>
                <div
                  className={`field__control${error ? ' field__control--error' : ''}`}
                >
                  {field.prefix ? (
                    <span className="field__affix" aria-hidden="true">
                      {field.prefix}
                    </span>
                  ) : null}
                  <input
                    id={field.name}
                    name={field.name}
                    type="text"
                    inputMode={field.inputMode}
                    autoComplete="off"
                    placeholder={field.placeholder}
                    value={values[field.name]}
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? `${helperId} ${errorId}` : helperId}
                    onChange={(event) => updateField(field.name, event.target.value)}
                    onBlur={() =>
                      setTouched((current) => ({ ...current, [field.name]: true }))
                    }
                  />
                  {field.suffix ? (
                    <span className="field__affix" aria-hidden="true">
                      {field.suffix}
                    </span>
                  ) : null}
                </div>
                <p className="field__helper" id={helperId}>
                  {field.helperText}
                </p>
                {error ? (
                  <p className="field__error" id={errorId} role="alert">
                    {error}
                  </p>
                ) : null}
              </div>
            );
          })}

          <button className="reset-button" type="button" onClick={resetCalculator}>
            Reset to example values
          </button>
        </form>

        <div className="results" aria-live="polite">
          {result && inputs ? (
            <>
              <p className="results__label">Monthly EMI</p>
              <p className="results__emi">{formatInr(result.monthlyEmi)}</p>

              <dl className="results__details">
                <div>
                  <dt>Principal amount</dt>
                  <dd>{formatInr(inputs.amount)}</dd>
                </div>
                <div>
                  <dt>Total interest</dt>
                  <dd>{formatInr(result.totalInterest)}</dd>
                </div>
                <div>
                  <dt>Total payable</dt>
                  <dd>{formatInr(result.totalPayment)}</dd>
                </div>
              </dl>

              <div
                className="breakdown"
                role="img"
                aria-label={`Principal is ${principalShare.toFixed(1)} percent of the total payable amount.`}
              >
                <span
                  className="breakdown__principal"
                  style={{ width: `${principalShare}%` }}
                />
                <span className="breakdown__interest" />
              </div>
              <div className="breakdown__legend" aria-hidden="true">
                <span>
                  <i className="legend-dot legend-dot--principal" /> Principal
                </span>
                <span>
                  <i className="legend-dot legend-dot--interest" /> Interest
                </span>
              </div>
            </>
          ) : (
            <div className="results__empty">
              <p className="results__label">Monthly EMI</p>
              <p className="results__placeholder">—</p>
              <p>Correct the highlighted inputs to see the EMI and total interest.</p>
            </div>
          )}
        </div>
      </div>

      <p className="calculator__note">
        EMI is calculated using the reducing-balance formula. Actual lender
        charges, fees, and rounding may change the final payable amount.
      </p>
    </section>
  );
}
