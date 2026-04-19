const form = document.getElementById('calculator-form');
const dailyGainNode = document.getElementById('daily-gain');
const roiNode = document.getElementById('roi');
const breakEvenNode = document.getElementById('break-even');

function formatCurrency(value) {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 2,
  }).format(value);
}

function formatPercent(value) {
  return `${value.toFixed(2)} %`;
}

function computeDailyResult(values) {
  const {
    capital,
    trades,
    winratePct,
    avgWinPct,
    avgLossPct,
    fees,
  } = values;

  const winrate = winratePct / 100;
  const lossrate = 1 - winrate;

  const expectedTradeReturnPct = winrate * avgWinPct - lossrate * avgLossPct;
  const grossDailyGain = capital * (expectedTradeReturnPct / 100) * trades;
  const netDailyGain = grossDailyGain - fees;

  const dailyRoi = (netDailyGain / capital) * 100;
  const breakEvenWinrate = avgLossPct / (avgWinPct + avgLossPct);

  return {
    netDailyGain,
    dailyRoi,
    breakEvenWinrate: breakEvenWinrate * 100,
  };
}

function parseInput(id) {
  return Number(document.getElementById(id).value);
}

function updateResults() {
  const data = {
    capital: parseInput('capital'),
    trades: parseInput('trades'),
    winratePct: parseInput('winrate'),
    avgWinPct: parseInput('avg-win'),
    avgLossPct: parseInput('avg-loss'),
    fees: parseInput('fees'),
  };

  const hasInvalidValue = Object.values(data).some((value) => Number.isNaN(value) || value < 0);
  if (hasInvalidValue || data.trades < 1 || data.winratePct > 100) {
    dailyGainNode.textContent = 'Gain journalier attendu : données invalides';
    roiNode.textContent = 'ROI quotidien attendu : —';
    breakEvenNode.textContent = 'Winrate de break-even : —';
    dailyGainNode.className = '';
    return;
  }

  const result = computeDailyResult(data);

  dailyGainNode.textContent = `Gain journalier attendu : ${formatCurrency(result.netDailyGain)}`;
  roiNode.textContent = `ROI quotidien attendu : ${formatPercent(result.dailyRoi)}`;
  breakEvenNode.textContent = `Winrate de break-even : ${formatPercent(result.breakEvenWinrate)}`;
  dailyGainNode.className = result.netDailyGain >= 0 ? 'positive' : 'negative';
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  updateResults();
});

updateResults();
