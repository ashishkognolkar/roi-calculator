import React, { useState } from 'react';

export default function EmbedDialog({ currentValues, onClose }) {
  const [baseUrl, setBaseUrl] = useState('https://your-site.com/roi-calculator');
  const [width, setWidth]   = useState('100%');
  const [height, setHeight] = useState('700');
  const [copied, setCopied] = useState(false);

  const { initialInvestment, monthlyRevenue, monthlyCosts, period } = currentValues;

  const cleanUrl = baseUrl.replace(/\/$/, '') || 'https://your-site.com/roi-calculator';
  const src = `${cleanUrl}?investment=${initialInvestment}&revenue=${monthlyRevenue}&costs=${monthlyCosts}&period=${period}`;
  const heightAttr = /^\d+$/.test(String(height).trim()) ? `${height}px` : height;

  const code =
    `<iframe\n` +
    `  src="${src}"\n` +
    `  width="${width}"\n` +
    `  height="${heightAttr}"\n` +
    `  frameborder="0"\n` +
    `  style="border: none; border-radius: 12px;"\n` +
    `  title="ROI Calculator"\n` +
    `></iframe>`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable — silent fail
    }
  };

  return (
    <div className="dialog-overlay" onClick={onClose}>
      <div className="dialog embed-dialog" onClick={(e) => e.stopPropagation()}>
        <h2 className="dialog-title">Embed Widget</h2>
        <p className="dialog-subtitle">
          Paste your deployed URL, set the dimensions, then copy the code into
          any webpage. The current form values are pre-loaded in the widget.
        </p>

        <div className="field">
          <label>Your deployed URL</label>
          <input
            type="url"
            value={baseUrl}
            onChange={(e) => setBaseUrl(e.target.value)}
            placeholder="https://your-site.com/roi-calculator"
          />
        </div>

        <div className="embed-dimensions">
          <div className="field">
            <label>Width</label>
            <input
              type="text"
              value={width}
              onChange={(e) => setWidth(e.target.value)}
              placeholder="100%"
            />
          </div>
          <div className="field">
            <label>Height</label>
            <input
              type="text"
              value={height}
              onChange={(e) => setHeight(e.target.value)}
              placeholder="700"
            />
          </div>
        </div>

        <div className="embed-code-block">
          <pre>{code}</pre>
        </div>

        <div className="dialog-actions">
          <button className="btn-dialog-cancel" onClick={onClose}>
            Close
          </button>
          <button
            className={`btn-copy${copied ? ' btn-copy--done' : ''}`}
            onClick={handleCopy}
          >
            {copied ? '✓ Copied!' : 'Copy Code'}
          </button>
        </div>
      </div>
    </div>
  );
}
