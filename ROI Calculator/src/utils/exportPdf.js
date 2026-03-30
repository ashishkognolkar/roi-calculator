import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import html2canvas from 'html2canvas';

const AMBER = [245, 158, 11];
const BLUE  = [59, 130, 246];
const DARK  = [28, 25, 23];
const GREY  = [120, 53, 15];
const GREEN_BG  = [220, 252, 231];
const GREEN_FG  = [21, 128, 61];
const STRIPE_BG = [255, 251, 235];

function fmt(n) {
  return '$' + Math.round(n).toLocaleString('en-US');
}

function drawSectionTitle(pdf, text, x, y, color = AMBER) {
  pdf.setFontSize(9);
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(...color);
  pdf.text(text.toUpperCase(), x, y);
  return y + 5;
}

function drawInputs(pdf, values, x, y, colW) {
  const { initialInvestment, monthlyRevenue, monthlyCosts, period } = values;
  const rows = [
    ['Initial Investment', fmt(initialInvestment)],
    ['Monthly Revenue',    fmt(monthlyRevenue)],
    ['Monthly Costs',      fmt(monthlyCosts)],
    ['Period',             `${period} months`],
  ];
  pdf.setFontSize(9);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(...DARK);
  rows.forEach(([label, val]) => {
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(...GREY);
    pdf.text(label, x, y);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(...DARK);
    pdf.text(val, x + colW - 2, y, { align: 'right' });
    y += 6;
  });
  return y;
}

function drawResults(pdf, result, x, y, colW) {
  const { roi, paybackPeriod, totalNetProfit } = result;
  const rows = [
    ['ROI',             `${roi.toFixed(1)}%`,                roi >= 0],
    ['Payback Period',  paybackPeriod ? `${paybackPeriod} months` : 'Never', true],
    ['Total Net Profit', fmt(totalNetProfit),                 totalNetProfit >= 0],
  ];
  pdf.setFontSize(9);
  rows.forEach(([label, val, positive]) => {
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(...GREY);
    pdf.text(label, x, y);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(...(positive ? GREEN_FG : [220, 38, 38]));
    pdf.text(val, x + colW - 2, y, { align: 'right' });
    y += 6;
  });
  return y;
}

async function captureChart(chartEl) {
  if (!chartEl) return null;
  const canvas = await html2canvas(chartEl, { scale: 2, useCORS: true, backgroundColor: '#ffffff' });
  return canvas.toDataURL('image/png');
}

function buildTableData(values) {
  const { initialInvestment, monthlyRevenue, monthlyCosts, period } = values;
  const net = monthlyRevenue - monthlyCosts;
  return Array.from({ length: period }, (_, i) => {
    const month = i + 1;
    const cumulative = net * month - initialInvestment;
    return [month, fmt(monthlyRevenue), fmt(monthlyCosts), fmt(net), fmt(cumulative)];
  });
}

// ── Single scenario PDF ────────────────────────────────────────────────────────
async function exportSingle(scenario, chartEl) {
  const { values, result, label } = scenario;
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const margin = 15;
  const pageW  = pdf.internal.pageSize.getWidth();
  const colW   = pageW - margin * 2;
  let y = margin;

  // Title
  pdf.setFontSize(18);
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(...AMBER);
  pdf.text('ROI Calculator Report', margin, y);
  y += 7;

  pdf.setFontSize(9);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(...GREY);
  pdf.text(`Generated: ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}`, margin, y);
  if (label) {
    pdf.text(label, pageW - margin, y, { align: 'right' });
  }
  y += 8;

  // Divider
  pdf.setDrawColor(...AMBER);
  pdf.setLineWidth(0.5);
  pdf.line(margin, y, pageW - margin, y);
  y += 6;

  // Inputs
  y = drawSectionTitle(pdf, 'Investment Details', margin, y);
  y = drawInputs(pdf, values, margin, y, colW);
  y += 4;

  // Results
  y = drawSectionTitle(pdf, 'Results', margin, y);
  y = drawResults(pdf, result, margin, y, colW);
  y += 4;

  // Chart
  const chartImg = await captureChart(chartEl);
  if (chartImg) {
    y = drawSectionTitle(pdf, 'Cumulative Cash Flow', margin, y);
    const imgH = (colW * 0.45);
    pdf.addImage(chartImg, 'PNG', margin, y, colW, imgH);
    y += imgH + 6;
  }

  // Table
  const tableData = buildTableData(values);
  const breakEven = result.paybackPeriod;
  autoTable(pdf, {
    startY: y,
    head: [['Month', 'Monthly Revenue', 'Monthly Costs', 'Net Profit', 'Cumulative Cash Flow']],
    body: tableData,
    margin: { left: margin, right: margin },
    styles: { fontSize: 8, cellPadding: 2.5, textColor: DARK },
    headStyles: { fillColor: [254, 243, 199], textColor: GREY, fontStyle: 'bold', halign: 'right' },
    columnStyles: {
      0: { halign: 'center', fontStyle: 'bold', textColor: GREY },
      1: { halign: 'right' }, 2: { halign: 'right' },
      3: { halign: 'right' }, 4: { halign: 'right' },
    },
    alternateRowStyles: { fillColor: STRIPE_BG },
    didParseCell(data) {
      if (data.section === 'body') {
        const month = Number(tableData[data.row.index]?.[0]);
        if (breakEven !== null && month === breakEven) {
          data.cell.styles.fillColor = GREEN_BG;
          data.cell.styles.textColor = GREEN_FG;
          data.cell.styles.fontStyle = 'bold';
        }
      }
    },
  });

  pdf.save('roi-report.pdf');
}

// ── Comparison PDF (landscape) ─────────────────────────────────────────────────
async function exportComparison(scenarios, chartEl) {
  const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const margin = 15;
  const gap    = 8;
  const pageW  = pdf.internal.pageSize.getWidth();
  const colW   = (pageW - margin * 2 - gap) / 2;
  let y = margin;

  // Title
  pdf.setFontSize(18);
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(...AMBER);
  pdf.text('ROI Calculator Report — Comparison', margin, y);
  y += 7;

  pdf.setFontSize(9);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(...GREY);
  pdf.text(`Generated: ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}`, margin, y);
  y += 8;

  pdf.setDrawColor(...AMBER);
  pdf.setLineWidth(0.5);
  pdf.line(margin, y, pageW - margin, y);
  y += 6;

  const colors = [AMBER, BLUE];
  const xCols  = [margin, margin + colW + gap];

  // Scenario labels
  scenarios.forEach((s, i) => {
    pdf.setFontSize(11);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(...colors[i]);
    pdf.text(s.label, xCols[i], y);
  });
  y += 7;

  // Inputs side by side
  scenarios.forEach((s, i) => drawSectionTitle(pdf, 'Investment Details', xCols[i], y, colors[i]));
  y += 5;
  const yAfterInputs = scenarios.map((s, i) => drawInputs(pdf, s.values, xCols[i], y, colW));
  y = Math.max(...yAfterInputs) + 4;

  // Results side by side
  scenarios.forEach((s, i) => drawSectionTitle(pdf, 'Results', xCols[i], y, colors[i]));
  y += 5;
  const yAfterResults = scenarios.map((s, i) => drawResults(pdf, s.result, xCols[i], y, colW));
  y = Math.max(...yAfterResults) + 4;

  // Chart (full width)
  const chartImg = await captureChart(chartEl);
  if (chartImg) {
    const fullW = pageW - margin * 2;
    drawSectionTitle(pdf, 'Cumulative Cash Flow', margin, y, AMBER);
    y += 5;
    const imgH = fullW * 0.3;
    pdf.addImage(chartImg, 'PNG', margin, y, fullW, imgH);
    y += imgH + 6;
  }

  // Tables — one per scenario, stacked
  scenarios.forEach((s, i) => {
    const tableData  = buildTableData(s.values);
    const breakEven  = s.result.paybackPeriod;

    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(...colors[i]);
    const currentY = pdf.lastAutoTable ? pdf.lastAutoTable.finalY + 8 : y;
    pdf.text(s.label, margin, currentY);

    autoTable(pdf, {
      startY: currentY + 4,
      head: [['Month', 'Monthly Revenue', 'Monthly Costs', 'Net Profit', 'Cumulative Cash Flow']],
      body: tableData,
      margin: { left: margin, right: margin },
      styles: { fontSize: 8, cellPadding: 2.5, textColor: DARK },
      headStyles: { fillColor: [254, 243, 199], textColor: GREY, fontStyle: 'bold', halign: 'right' },
      columnStyles: {
        0: { halign: 'center', fontStyle: 'bold', textColor: GREY },
        1: { halign: 'right' }, 2: { halign: 'right' },
        3: { halign: 'right' }, 4: { halign: 'right' },
      },
      alternateRowStyles: { fillColor: STRIPE_BG },
      didParseCell(data) {
        if (data.section === 'body') {
          const month = Number(tableData[data.row.index]?.[0]);
          if (breakEven !== null && month === breakEven) {
            data.cell.styles.fillColor = GREEN_BG;
            data.cell.styles.textColor = GREEN_FG;
            data.cell.styles.fontStyle = 'bold';
          }
        }
      },
    });
  });

  pdf.save('roi-report-comparison.pdf');
}

// ── Public entry point ─────────────────────────────────────────────────────────
export async function generatePDF({ scenarios, chartEl }) {
  if (scenarios.length === 1) {
    await exportSingle(scenarios[0], chartEl);
  } else {
    await exportComparison(scenarios, chartEl);
  }
}
