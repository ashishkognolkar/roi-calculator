import React, { useState } from 'react';
import { formatCurrency } from '../utils/calculations';

export default function BreakdownTable({ values, paybackPeriod, label, accentColor }) {
  const [visible, setVisible] = useState(false);
  const { initialInvestment, monthlyRevenue, monthlyCosts, period } = values;
  const netProfit = monthlyRevenue - monthlyCosts;

  const rows = Array.from({ length: period }, (_, i) => {
    const month = i + 1;
    return {
      month,
      cumulativeCashFlow: netProfit * month - initialInvestment,
    };
  });

  const isBreakEven = (month) =>
    paybackPeriod !== null && paybackPeriod <= period && month === paybackPeriod;

  return (
    <div className="card table-card" style={accentColor ? { borderTop: `3px solid ${accentColor}` } : {}}>
      <div className="table-header">
        <h2 className="card-title" style={{ marginBottom: 0, borderBottom: 'none', paddingBottom: 0 }}>
          {accentColor && <span className="scenario-dot" style={{ background: accentColor }} />}
          {label ? `Monthly Breakdown — ${label}` : 'Monthly Breakdown'}
        </h2>
        <button className="btn-toggle-table" onClick={() => setVisible((v) => !v)}>
          {visible ? 'Hide Table' : 'Show Table'}
        </button>
      </div>

      {visible && (
        <div className="table-wrapper">
          <table className="breakdown-table">
            <thead>
              <tr>
                <th>Month</th>
                <th>Monthly Revenue</th>
                <th>Monthly Costs</th>
                <th>Net Profit</th>
                <th>Cumulative Cash Flow</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => (
                <tr
                  key={row.month}
                  className={[
                    i % 2 === 1 ? 'row-stripe' : '',
                    isBreakEven(row.month) ? 'row-breakeven' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  <td>{row.month}</td>
                  <td>{formatCurrency(monthlyRevenue)}</td>
                  <td>{formatCurrency(monthlyCosts)}</td>
                  <td className={netProfit >= 0 ? 'cell-pos' : 'cell-neg'}>
                    {formatCurrency(netProfit)}
                  </td>
                  <td className={row.cumulativeCashFlow >= 0 ? 'cell-pos' : 'cell-neg'}>
                    {formatCurrency(row.cumulativeCashFlow)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
