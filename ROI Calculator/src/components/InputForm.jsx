import React from 'react';

export default function InputForm({
  values,
  onChange,
  title = 'Investment Details',
  id = '',
  accentColor,
  errors = {},
}) {
  const handleChange = (e) => {
    const { name, value } = e.target;
    onChange({ ...values, [name]: Number(value) });
  };

  const fid = (name) => (id ? `${id}-${name}` : name);

  return (
    <div className="card" style={accentColor ? { borderTop: `3px solid ${accentColor}` } : {}}>
      <h2 className="card-title">
        {accentColor && <span className="scenario-dot" style={{ background: accentColor }} />}
        {title}
      </h2>

      <div className={`field${errors.initialInvestment ? ' field--error' : ''}`}>
        <label htmlFor={fid('initialInvestment')}>Initial Investment ($)</label>
        <input
          id={fid('initialInvestment')}
          name="initialInvestment"
          type="number"
          min="0"
          value={values.initialInvestment}
          onChange={handleChange}
        />
        {errors.initialInvestment && (
          <span className="field-error">{errors.initialInvestment}</span>
        )}
      </div>

      <div className={`field${errors.monthlyRevenue ? ' field--error' : ''}`}>
        <label htmlFor={fid('monthlyRevenue')}>Expected Monthly Revenue ($)</label>
        <input
          id={fid('monthlyRevenue')}
          name="monthlyRevenue"
          type="number"
          min="0"
          value={values.monthlyRevenue}
          onChange={handleChange}
        />
        {errors.monthlyRevenue && (
          <span className="field-error">{errors.monthlyRevenue}</span>
        )}
      </div>

      <div className={`field${errors.monthlyCosts ? ' field--error' : ''}`}>
        <label htmlFor={fid('monthlyCosts')}>Monthly Operating Costs ($)</label>
        <input
          id={fid('monthlyCosts')}
          name="monthlyCosts"
          type="number"
          min="0"
          value={values.monthlyCosts}
          onChange={handleChange}
        />
        {errors.monthlyCosts && (
          <span className="field-error">{errors.monthlyCosts}</span>
        )}
      </div>

      <div className="field">
        <label htmlFor={fid('period')}>Calculation Period (months)</label>
        <select
          id={fid('period')}
          name="period"
          value={values.period}
          onChange={handleChange}
        >
          <option value={12}>12 months</option>
          <option value={24}>24 months</option>
          <option value={36}>36 months</option>
        </select>
      </div>
    </div>
  );
}
