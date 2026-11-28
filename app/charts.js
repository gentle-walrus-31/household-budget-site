// charts.js — hand-rolled SVG charts. No library, no canvas: plain SVG
// strings the views drop into the page, so every chart is inspectable
// markup and scales cleanly on any screen.

// Donut of planned spending by category.
// slices: [{label, value, color}] — values are summed in here.
function donutChart(slices, size) {
  size = size || 220;
  const total = slices.reduce((sum, s) => sum + s.value, 0) || 1;
  const radius = 80;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;
  const arcs = slices.filter((s) => s.value > 0).map((s) => {
    const fraction = s.value / total;
    const len = Math.max(fraction * circumference - 2, 0.5);
    const dash = len + ' ' + (circumference - len);
    const dashOffset = -offset;
    offset += fraction * circumference;
    return '<circle cx="100" cy="100" r="' + radius + '" fill="none" stroke="' +
      s.color + '" stroke-width="34" stroke-dasharray="' + dash +
      '" stroke-dashoffset="' + dashOffset.toFixed(2) +
      '" transform="rotate(-90 100 100)"><title>' + esc(s.label) + ': ' +
      money(s.value) + '</title></circle>';
  }).join('');
  const center = '<text x="100" y="96" text-anchor="middle" class="donut-total">' +
    money(total) + '</text><text x="100" y="118" text-anchor="middle" ' +
    'class="donut-caption">planned</text>';
  return '<svg class="donut" viewBox="0 0 200 200" width="' + size + '" height="' +
    size + '" role="img" aria-label="Planned spending by category">' +
    '<circle cx="100" cy="100" r="' + radius + '" fill="none" stroke="#EDE4D3" ' +
    'stroke-width="34"/>' + arcs + center + '</svg>';
}

// Grouped bars: income vs spent for each month.
// rows: [{label, income, spent, planned}] — planned marks a forecast month.
function incomeSpentBars(rows, width, height) {
  width = width || 640;
  height = height || 260;
  const max = Math.max.apply(null, rows.map((r) => Math.max(r.income, r.spent))) || 1;
  const padLeft = 8;
  const padBottom = 26;
  const padTop = 14;
  const chartH = height - padTop - padBottom;
  const slot = (width - padLeft * 2) / rows.length;
  const barW = Math.min(26, slot / 3.4);
  const bars = rows.map((r, i) => {
    const x = padLeft + i * slot + slot / 2;
    const incomeH = (r.income / max) * chartH;
    const spentH = (r.spent / max) * chartH;
    const incomeY = padTop + chartH - incomeH;
    const spentY = padTop + chartH - spentH;
    const spentFill = r.planned ? '#E07856' : '#C98A3D';
    return '<g>' +
      '<rect x="' + (x - barW - 3).toFixed(1) + '" y="' + incomeY.toFixed(1) +
      '" width="' + barW + '" height="' + incomeH.toFixed(1) +
      '" rx="3" fill="#1E4D3B"><title>' + r.label + ' income: ' +
      money(r.income) + '</title></rect>' +
      '<rect x="' + (x + 3).toFixed(1) + '" y="' + spentY.toFixed(1) +
      '" width="' + barW + '" height="' + spentH.toFixed(1) +
      '" rx="3" fill="' + spentFill + '"' + (r.planned ? ' fill-opacity="0.45"' : '') +
      '><title>' + r.label + (r.planned ? ' planned spending: ' : ' spent: ') +
      money(r.spent) + '</title></rect>' +
      '<text x="' + x.toFixed(1) + '" y="' + (height - 8) + '" text-anchor="middle" ' +
      'class="bar-label">' + r.label + '</text>' +
      '</g>';
  }).join('');
  return '<svg class="bars" viewBox="0 0 ' + width + ' ' + height +
    '" role="img" aria-label="Income versus spending by month">' + bars + '</svg>';
}

// A single horizontal bar: spent against planned, with the planned mark.
// Returns an SVG row used by the dashboard category list.
function spentVsPlannedBar(spent, planned, width) {
  width = width || 220;
  const scale = Math.max(spent, planned, 1);
  const spentW = (spent / scale) * width;
  const plannedX = (planned / scale) * width;
  const over = spent > planned;
  return '<svg class="mini-bar" viewBox="0 0 ' + width + ' 22" width="' + width +
    '" height="22" role="img" aria-label="Spent ' + money(spent) + ' of ' +
    money(planned) + ' planned">' +
    '<rect x="0" y="6" width="' + width + '" height="10" rx="5" fill="#EDE4D3"/>' +
    '<rect x="0" y="6" width="' + spentW.toFixed(1) + '" height="10" rx="5" fill="' +
    (over ? '#E07856' : '#1E4D3B') + '"/>' +
    '<line x1="' + plannedX.toFixed(1) + '" y1="2" x2="' + plannedX.toFixed(1) +
    '" y2="20" stroke="#22302A" stroke-width="2"/>' +
    '</svg>';
}

// Classic script: the chart builders live on window.NestCharts.
window.NestCharts = { donutChart, incomeSpentBars, spentVsPlannedBar };
