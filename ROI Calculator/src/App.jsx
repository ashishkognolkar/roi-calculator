import React, { useState, useRef } from 'react';
import InputForm from './components/InputForm';
import Results from './components/Results';
import CashFlowChart from './components/CashFlowChart';
import BreakdownTable from './components/BreakdownTable';
import ExportDialog from './components/ExportDialog';
import EmbedDialog from './components/EmbedDialog';
import { calculateROI, validateInputs } from './utils/calculations';
import { generatePDF } from './utils/exportPdf';
import { useTheme } from './hooks/useTheme';

const VALID_PERIODS = [12, 24, 36];

const DEFAULT_VALUES_A = {
  initialInvestment: 100000,
  monthlyRevenue: 15000,
  monthlyCosts: 5000,
  period: 12,
};

function readUrlParams() {
  const p = new URLSearchParams(window.location.search);
  const period = Number(p.get('period'));
  return {
    initialInvestment: p.has('investment') ? Number(p.get('investment')) : DEFAULT_VALUES_A.initialInvestment,
    monthlyRevenue:    p.has('revenue')    ? Number(p.get('revenue'))    : DEFAULT_VALUES_A.monthlyRevenue,
    monthlyCosts:      p.has('costs')      ? Number(p.get('costs'))      : DEFAULT_VALUES_A.monthlyCosts,
    period:            VALID_PERIODS.includes(period) ? period          : DEFAULT_VALUES_A.period,
  };
}

const DEFAULT_VALUES_B = {
  initialInvestment: 150000,
  monthlyRevenue: 22000,
  monthlyCosts: 8000,
  period: 12,
};

function ResultsPlaceholder({ accentColor }) {
  return (
    <div
      className="card results-placeholder"
      style={accentColor ? { borderTop: `3px solid ${accentColor}` } : {}}
    >
      <p>Fix the errors in the form to see results.</p>
    </div>
  );
}

export default function App() {
  const { isDark, toggleTheme } = useTheme();
  const [comparing, setComparing] = useState(false);
  const [valuesA, setValuesA] = useState(readUrlParams);
  const [embedDialogOpen, setEmbedDialogOpen] = useState(false);
  const [valuesB, setValuesB] = useState(DEFAULT_VALUES_B);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [exporting, setExporting] = useState(false);
  const chartRef = useRef(null);

  const errorsA = validateInputs(valuesA);
  const errorsB = validateInputs(valuesB);
  const isValidA = Object.keys(errorsA).length === 0;
  const isValidB = Object.keys(errorsB).length === 0;

  const resultA = isValidA ? calculateROI(valuesA) : null;
  const resultB = isValidB ? calculateROI(valuesB) : null;

  const validChartScenarios = [
    isValidA && { data: resultA.cashFlowData, color: '#f59e0b', label: comparing ? 'Scenario A' : 'Scenario' },
    comparing && isValidB && { data: resultB.cashFlowData, color: '#3b82f6', label: 'Scenario B' },
  ].filter(Boolean);

  // All exportable scenarios (only valid ones)
  const exportableScenarios = [
    isValidA && { label: comparing ? 'Scenario A' : 'Scenario', color: '#f59e0b', values: valuesA, result: resultA },
    comparing && isValidB && { label: 'Scenario B', color: '#3b82f6', values: valuesB, result: resultB },
  ].filter(Boolean);

  const hasAnythingToExport = exportableScenarios.length > 0;

  const handleExport = async (chosen) => {
    setExporting(true);
    try {
      await generatePDF({ scenarios: chosen, chartEl: chartRef.current });
    } finally {
      setExporting(false);
      setDialogOpen(false);
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>ROI Calculator</h1>
        <p>Calculate your return on investment and visualize your cash flow</p>
      </header>

      <div className="toolbar">
        {!comparing ? (
          <button className="btn-compare" onClick={() => setComparing(true)}>
            + Add Scenario
          </button>
        ) : (
          <button className="btn-remove" onClick={() => setComparing(false)}>
            ✕ Remove Scenario
          </button>
        )}
        <div className="toolbar-right">
          <button
            className="btn-export"
            onClick={() => setDialogOpen(true)}
            disabled={!hasAnythingToExport || exporting}
          >
            ↓ Export to PDF
          </button>
          <button
            className="btn-embed"
            onClick={() => setEmbedDialogOpen(true)}
          >
            {'</>'}  Embed
          </button>
          <button className="btn-theme" onClick={toggleTheme} title="Toggle dark/light mode">
            {isDark ? '☀️' : '🌙'}
            <span className="btn-theme-label">{isDark ? 'Light' : 'Dark'}</span>
          </button>
        </div>
      </div>

      {!comparing ? (
        <main className="app-layout">
          <div className="col-left">
            <InputForm values={valuesA} onChange={setValuesA} id="a" errors={errorsA} />
          </div>
          <div className="col-right">
            {isValidA ? (
              <>
                <Results {...resultA} />
                <CashFlowChart ref={chartRef} scenarios={validChartScenarios} isDark={isDark} />
                <BreakdownTable values={valuesA} paybackPeriod={resultA.paybackPeriod} />
              </>
            ) : (
              <ResultsPlaceholder />
            )}
          </div>
        </main>
      ) : (
        <main className="comparison-layout">
          <div className="comparison-forms">
            <InputForm
              values={valuesA}
              onChange={setValuesA}
              id="a"
              title="Scenario A"
              accentColor="#f59e0b"
              errors={errorsA}
            />
            <InputForm
              values={valuesB}
              onChange={setValuesB}
              id="b"
              title="Scenario B"
              accentColor="#3b82f6"
              errors={errorsB}
            />
          </div>

          <div className="comparison-results">
            {isValidA ? (
              <Results {...resultA} label="Scenario A" accentColor="#f59e0b" />
            ) : (
              <ResultsPlaceholder accentColor="#f59e0b" />
            )}
            {isValidB ? (
              <Results {...resultB} label="Scenario B" accentColor="#3b82f6" />
            ) : (
              <ResultsPlaceholder accentColor="#3b82f6" />
            )}
          </div>

          {validChartScenarios.length > 0 ? (
            <CashFlowChart ref={chartRef} scenarios={validChartScenarios} isDark={isDark} />
          ) : (
            <div className="card results-placeholder">
              <p>Fix the errors above to see the chart.</p>
            </div>
          )}

          {isValidA && (
            <BreakdownTable
              values={valuesA}
              paybackPeriod={resultA.paybackPeriod}
              label="Scenario A"
              accentColor="#f59e0b"
            />
          )}
          {isValidB && (
            <BreakdownTable
              values={valuesB}
              paybackPeriod={resultB.paybackPeriod}
              label="Scenario B"
              accentColor="#3b82f6"
            />
          )}
        </main>
      )}

      {embedDialogOpen && (
        <EmbedDialog
          currentValues={valuesA}
          onClose={() => setEmbedDialogOpen(false)}
        />
      )}

      {dialogOpen && (
        <ExportDialog
          scenarios={exportableScenarios}
          onExport={handleExport}
          onClose={() => !exporting && setDialogOpen(false)}
          exporting={exporting}
        />
      )}
    </div>
  );
}
