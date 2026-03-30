export function calculateROI({ initialInvestment, monthlyRevenue, monthlyCosts, period }) {
  const monthlyNetProfit = monthlyRevenue - monthlyCosts;
  const totalNetProfit = monthlyNetProfit * period - initialInvestment;
  const roi = initialInvestment > 0 ? (totalNetProfit / initialInvestment) * 100 : 0;

  let paybackPeriod;
  if (monthlyNetProfit <= 0) {
    paybackPeriod = null; // "Never"
  } else {
    paybackPeriod = Math.ceil(initialInvestment / monthlyNetProfit);
  }

  const cashFlowData = Array.from({ length: period }, (_, i) => ({
    month: i + 1,
    cashFlow: monthlyNetProfit * (i + 1) - initialInvestment,
  }));

  return { roi, paybackPeriod, totalNetProfit, cashFlowData, monthlyNetProfit };
}

export function validateInputs({ initialInvestment, monthlyRevenue, monthlyCosts }) {
  const errors = {};

  if (!initialInvestment || isNaN(initialInvestment) || initialInvestment <= 0) {
    errors.initialInvestment = 'Initial investment must be a positive number.';
  } else if (initialInvestment < 1000) {
    errors.initialInvestment = 'Initial investment must be at least $1,000.';
  }

  if (!monthlyRevenue || isNaN(monthlyRevenue) || monthlyRevenue <= 0) {
    errors.monthlyRevenue = 'Monthly revenue must be greater than $0.';
  }

  if (isNaN(monthlyCosts) || monthlyCosts < 0) {
    errors.monthlyCosts = 'Monthly costs cannot be negative.';
  }

  return errors;
}

export function formatCurrency(value) {
  return '$' + Math.round(value).toLocaleString('en-US');
}

export function formatPercent(value) {
  return value.toFixed(1) + '%';
}
