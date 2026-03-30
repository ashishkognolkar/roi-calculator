import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  Legend,
  ResponsiveContainer,
} from 'recharts';

function formatYAxis(value) {
  if (Math.abs(value) >= 1000) {
    return '$' + (value / 1000).toFixed(0) + 'k';
  }
  return '$' + value;
}

function mergeData(scenarios) {
  const maxLen = Math.max(...scenarios.map((s) => s.data.length));
  return Array.from({ length: maxLen }, (_, i) => {
    const point = { month: i + 1 };
    scenarios.forEach((s, si) => {
      point[`s${si}`] = s.data[i]?.cashFlow ?? null;
    });
    return point;
  });
}

function CustomTooltip({ active, payload, label, scenarios }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tooltip">
      <p className="tooltip-month">Month {label}</p>
      {payload.map((entry, i) => (
        <p
          key={i}
          className={`tooltip-value ${entry.value >= 0 ? 'positive' : 'negative'}`}
          style={{ color: entry.stroke }}
        >
          {scenarios[i] ? `${scenarios[i].label}: ` : ''}
          {'$' + Math.round(entry.value).toLocaleString('en-US')}
        </p>
      ))}
    </div>
  );
}

const CashFlowChart = React.forwardRef(function CashFlowChart({ scenarios, isDark }, ref) {
  const data = mergeData(scenarios);
  const isComparison = scenarios.length > 1;

  const gridColor  = isDark ? '#334155' : '#e5d9b6';
  const axisColor  = isDark ? '#94a3b8' : '#92400e';
  const refColor   = isDark ? '#64748b' : '#9ca3af';

  return (
    <div ref={ref} className="card chart-card">
      <div className="chart-header">
        <h2 className="card-title" style={{ marginBottom: 0, borderBottom: 'none', paddingBottom: 0 }}>
          Cumulative Cash Flow
        </h2>
        {isComparison && (
          <div className="chart-legend">
            {scenarios.map((s, i) => (
              <span key={i} className="legend-item">
                <span className="legend-dot" style={{ background: s.color }} />
                {s.label}
              </span>
            ))}
          </div>
        )}
      </div>

      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data} margin={{ top: 16, right: 20, left: 10, bottom: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
          <XAxis
            dataKey="month"
            label={{ value: 'Month', position: 'insideBottom', offset: -8, fill: axisColor }}
            tick={{ fill: axisColor, fontSize: 12 }}
          />
          <YAxis
            tickFormatter={formatYAxis}
            tick={{ fill: axisColor, fontSize: 12 }}
            width={60}
          />
          <Tooltip content={<CustomTooltip scenarios={scenarios} />} />
          <ReferenceLine y={0} stroke={refColor} strokeDasharray="6 3" strokeWidth={2} />
          {scenarios.map((s, i) => (
            <Line
              key={i}
              type="monotone"
              dataKey={`s${i}`}
              stroke={s.color}
              strokeWidth={2.5}
              dot={false}
              activeDot={{ r: 5, fill: s.color }}
              connectNulls={false}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
});

export default CashFlowChart;
