import React from 'react';
import { formatCurrency, formatPercent } from '../utils/calculations';

export default function Results({ roi, paybackPeriod, totalNetProfit, label, accentColor }) {
  const isProfit = totalNetProfit >= 0;
  const cardTitle = label ? `Results — ${label}` : 'Results';

  return (
    <div className="card results-card" style={accentColor ? { borderTop: `3px solid ${accentColor}` } : {}}>
      <h2 className="card-title">
        {accentColor && <span className="scenario-dot" style={{ background: accentColor }} />}
        {cardTitle}
      </h2>

      <div className="metrics">
        <div className="metric">
          <span className="metric-label">ROI</span>
          <span className={`metric-value ${roi >= 0 ? 'positive' : 'negative'}`}>
            {formatPercent(roi)}
          </span>
        </div>

        <div className="metric">
          <span className="metric-label">Payback Period</span>
          <span className="metric-value">
            {paybackPeriod === null ? 'Never' : `${paybackPeriod} months`}
          </span>
        </div>

        <div className="metric">
          <span className="metric-label">Total Net Profit</span>
          <span className={`metric-value ${isProfit ? 'positive' : 'negative'}`}>
            {formatCurrency(totalNetProfit)}
          </span>
        </div>
      </div>
    </div>
  );
}
