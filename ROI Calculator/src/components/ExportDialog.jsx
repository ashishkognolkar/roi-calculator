import React, { useState } from 'react';

export default function ExportDialog({ scenarios, onExport, onClose, exporting }) {
  const [selected, setSelected] = useState(() => scenarios.map((_, i) => i));

  const toggle = (i) =>
    setSelected((prev) =>
      prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i].sort()
    );

  const handleExport = () => {
    const chosen = scenarios.filter((_, i) => selected.includes(i));
    onExport(chosen);
  };

  return (
    <div className="dialog-overlay" onClick={onClose}>
      <div className="dialog" onClick={(e) => e.stopPropagation()}>
        <h2 className="dialog-title">Export to PDF</h2>
        <p className="dialog-subtitle">Select which scenarios to include:</p>

        <div className="dialog-options">
          {scenarios.map((s, i) => (
            <label key={i} className="dialog-option">
              <input
                type="checkbox"
                checked={selected.includes(i)}
                onChange={() => toggle(i)}
              />
              <span
                className="dialog-option-dot"
                style={{ background: s.color }}
              />
              {s.label}
            </label>
          ))}
        </div>

        <div className="dialog-actions">
          <button className="btn-dialog-cancel" onClick={onClose} disabled={exporting}>
            Cancel
          </button>
          <button
            className="btn-dialog-export"
            onClick={handleExport}
            disabled={selected.length === 0 || exporting}
          >
            {exporting ? 'Generating…' : 'Export PDF'}
          </button>
        </div>
      </div>
    </div>
  );
}
