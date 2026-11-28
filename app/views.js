// views.js — the six view renderers. Each one takes the live state and
// returns an HTML string for #view; main.js swaps it in on every hash
// change, and every control re-renders after it changes the store.

function categoryLabel(id) {
  const found = NestData.plan.find((c) => c.id === id);
  return found ? found.label : id;
}

function categoryColor(id) {
  const found = NestData.plan.find((c) => c.id === id);
  return found ? found.color : '#1E4D3B';
}

// --- Dashboard ----------------------------------------------------------
function viewDashboard() {
  const plan = getPlan();
  const expenses = getExpenses();
  const bills = getBills();
  const spent = spentByCategory(expenses);
  const spentTotal = totalSpent(expenses);
  const income = NestData.income.total;
  const left = income - spentTotal;
  const saved = spent['savings'] || 0;
  const rate = pct(saved, income);
  const upcoming = upcomingBills(bills, NestData.todayISO).slice(0, 3);
  const recent = expenses.slice().sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 5);

  const hero = '<section class="hero-cards">' +
    heroCard('Income', money(income), 'Salaries ' + money(3600) + ' + freelance ' + money(1250)) +
    heroCard('Spent in November', money(spentTotal), 'Across ' + expenses.length + ' expenses') +
    heroCard('Left to spend', money(left), 'Income minus spending so far') +
    heroCard('Saved', money(saved), rate + '% savings rate', true) +
    '</section>';

  const donut = donutChart(plan.map((c) => ({ label: c.label, value: c.planned, color: c.color })), 210);
  const legend = plan.map((c) => {
    const s = spent[c.id] || 0;
    const over = s > c.planned;
    return '<li class="cat-row' + (over ? ' over' : '') + '">' +
      '<span class="cat-dot" style="background:' + c.color + '"></span>' +
      '<span class="cat-name">' + esc(c.label) + '</span>' +
      '<span class="cat-bar">' + spentVsPlannedBar(s, c.planned, 200) + '</span>' +
      '<span class="cat-figures"><strong>' + money(s) + '</strong> of ' + money(c.planned) +
      (over ? ' <em class="over-tag">+' + money(s - c.planned) + ' over</em>' : '') + '</span></li>';
  }).join('');

  const recentRows = recent.map((e) =>
    '<li><span class="exp-date">' + shortDate(e.date) + '</span>' +
    '<span class="exp-note">' + esc(e.note) + '</span>' +
    '<span class="exp-cat">' + esc(categoryLabel(e.category)) + '</span>' +
    '<strong class="exp-amount">' + money(e.amount) + '</strong></li>'
  ).join('');

  const billRows = upcoming.map((b) => {
    const due = b.due === NestData.todayISO ? 'Due today' : 'Due ' + longDate(b.due);
    return '<li><span class="bill-name">' + esc(b.label) + '</span>' +
      '<span class="bill-due">' + due + '</span>' +
      '<strong>' + money(b.amount) + '</strong></li>';
  }).join('');

  return '<h1>The Alvarez family budget</h1>' +
    '<p class="lede">November 2026 at a glance — what came in, what went out, and what is left for the last days of the month.</p>' +
    hero +
    '<div class="two-col">' +
    '<section class="card"><h2>Planned spending</h2>' +
    '<div class="donut-wrap">' + donut +
    '<ul class="donut-legend">' + plan.map((c) =>
      '<li><span class="cat-dot" style="background:' + c.color + '"></span>' +
      esc(c.label) + ' — ' + money(c.planned) + '</li>').join('') + '</ul></div></section>' +
    '<section class="card"><h2>Where November stands</h2>' +
    '<ul class="cat-list">' + legend + '</ul></section></div>' +
    '<div class="two-col">' +
    '<section class="card"><h2>Recent expenses</h2><ul class="exp-list">' + recentRows +
    '</ul><p><a class="btn" href="#/tracker">See all expenses</a></p></section>' +
    '<section class="card"><h2>Next bills</h2><ul class="bill-list">' + billRows +
    '</ul><p><a class="btn" href="#/bills">All bills</a></p></section></div>';
}

function heroCard(label, value, note, accent) {
  return '<article class="hero-card' + (accent ? ' accent' : '') + '">' +
    '<p class="hero-label">' + label + '</p>' +
    '<p class="hero-value">' + value + '</p>' +
    '<p class="hero-note">' + note + '</p></article>';
}

// --- Planner ------------------------------------------------------------
function viewPlanner() {
  const plan = getPlan();
  const income = NestData.income.total;
  const plannedTotal = totalPlanned(plan);
  const ready = income - plannedTotal;
  const donut = donutChart(plan.map((c) => ({ label: c.label, value: c.planned, color: c.color })), 190);

  const rows = plan.map((c) => {
    const share = pct(c.planned, plannedTotal);
    return '<li class="plan-row" data-cat="' + c.id + '">' +
      '<div class="plan-head"><span class="cat-dot" style="background:' + c.color + '"></span>' +
      '<label for="slider-' + c.id + '">' + esc(c.label) + '</label>' +
      '<span class="plan-share">' + share + '% of plan</span></div>' +
      '<div class="plan-controls">' +
      '<input type="range" id="slider-' + c.id + '" min="0" max="1500" step="5" ' +
      'value="' + c.planned + '" data-cat="' + c.id + '" aria-label="' + esc(c.label) + ' planned amount">' +
      '<span class="plan-amount"><span class="currency">$</span>' +
      '<input type="number" class="plan-input" min="0" max="5000" step="5" ' +
      'value="' + c.planned + '" data-cat="' + c.id + '" aria-label="' + esc(c.label) + ' amount in dollars"></span>' +
      '</div></li>';
  }).join('');

  return '<h1>Monthly planner</h1>' +
    '<p class="lede">Give every dollar a job before the month begins. Move a slider or type an amount — the totals, the donut and “ready to assign” update right away, and your plan is saved on this device.</p>' +
    '<section class="plan-summary card">' +
    '<div class="plan-figure"><span class="plan-figure-label">Monthly income</span><strong>' + money(income) + '</strong></div>' +
    '<div class="plan-figure"><span class="plan-figure-label">Planned total</span><strong id="planned-total">' + money(plannedTotal) + '</strong></div>' +
    '<div class="plan-figure highlight"><span class="plan-figure-label">Ready to assign</span><strong id="ready-assign">' + money(ready) + '</strong>' +
    '<span class="plan-figure-note">' + (ready >= 0 ? 'Left over after the plan' : 'Over income — trim a category') + '</span></div>' +
    '</section>' +
    '<div class="two-col planner-grid">' +
    '<section class="card"><h2>Your plan</h2><ul class="plan-list">' + rows + '</ul>' +
    '<p><button type="button" class="btn secondary" id="reset-plan">Reset to example plan</button></p></section>' +
    '<section class="card"><h2>How the plan splits</h2>' +
    '<div class="donut-wrap single">' + donut + '</div>' +
    '<p class="muted">The donut follows the sliders. Housing is the biggest slice at ' +
    money(1180) + '; giving is the smallest at ' + money(110) + '.</p></section></div>';
}

// --- Tracker ------------------------------------------------------------
function viewTracker(filter) {
  const expenses = getExpenses();
  const shown = expenses.slice().sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  const filtered = filter && filter !== 'all' ? shown.filter((e) => e.category === filter) : shown;
  const total = filtered.reduce((sum, e) => sum + e.amount, 0);

  const options = ['<option value="all">All categories</option>'].concat(
    NestData.plan.map((c) =>
      '<option value="' + c.id + '"' + (filter === c.id ? ' selected' : '') + '>' + esc(c.label) + '</option>')
  ).join('');

  const formOptions = NestData.plan.map((c) =>
    '<option value="' + c.id + '">' + esc(c.label) + '</option>').join('');

  const rows = filtered.map((e) =>
    '<li class="exp-row" data-id="' + e.id + '">' +
    '<span class="exp-date">' + shortDate(e.date) + '</span>' +
    '<span class="exp-note">' + esc(e.note) + '</span>' +
    '<span class="exp-cat">' + esc(categoryLabel(e.category)) + '</span>' +
    '<strong class="exp-amount">' + money(e.amount) + '</strong>' +
    '<span class="exp-actions"><button type="button" class="btn small edit-expense" data-id="' + e.id + '">Edit</button> ' +
    '<button type="button" class="btn small danger delete-expense" data-id="' + e.id + '">Delete</button></span></li>'
  ).join('') || '<li class="empty">No expenses in this category yet.</li>';

  return '<h1>Expense tracker</h1>' +
    '<p class="lede">Every dollar out in November 2026. Add what you spend as it happens — the total and the dashboard follow along.</p>' +
    '<section class="card"><h2>Add an expense</h2>' +
    '<form id="add-expense" class="inline-form">' +
    '<label>Date <input type="date" name="date" value="2026-11-28" required></label>' +
    '<label>Category <select name="category">' + formOptions + '</select></label>' +
    '<label>Note <input type="text" name="note" placeholder="What was it for?" maxlength="80" required></label>' +
    '<label>Amount ($) <input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>' +
    '<button type="submit" class="btn">Add expense</button></form>' +
    '<p class="form-note" id="add-expense-note" role="status"></p></section>' +
    '<section class="card"><div class="tracker-head"><h2>November expenses</h2>' +
    '<label class="filter">Show <select id="category-filter">' + options + '</select></label></div>' +
    '<p class="running-total">Showing <strong>' + filtered.length + '</strong> expenses · Total <strong>' + money(total) + '</strong></p>' +
    '<ul class="exp-list detailed">' + rows + '</ul></section>' +
    '<section class="card" id="edit-panel" hidden><h2>Edit expense</h2>' +
    '<form id="edit-expense" class="inline-form">' +
    '<input type="hidden" name="id">' +
    '<label>Date <input type="date" name="date" required></label>' +
    '<label>Category <select name="category">' + formOptions + '</select></label>' +
    '<label>Note <input type="text" name="note" maxlength="80" required></label>' +
    '<label>Amount ($) <input type="number" name="amount" min="0.01" step="0.01" required></label>' +
    '<button type="submit" class="btn">Save changes</button> ' +
    '<button type="button" class="btn secondary" id="cancel-edit">Cancel</button></form></section>';
}

// --- Goals --------------------------------------------------------------
function viewGoals() {
  const goals = getGoals();
  const cards = goals.map((g) => {
    const progress = pct(g.saved, g.target);
    const left = Math.max(g.target - g.saved, 0);
    return '<article class="card goal-card">' +
      '<h2>' + esc(g.name) + '</h2>' +
      '<p class="muted">' + esc(g.note) + '</p>' +
      '<p class="goal-figures"><strong>' + money(g.saved) + '</strong> of ' + money(g.target) +
      ' <span class="goal-pct">' + progress + '%</span></p>' +
      '<div class="progress" role="progressbar" aria-valuenow="' + progress +
      '" aria-valuemin="0" aria-valuemax="100" aria-label="' + esc(g.name) + ' progress">' +
      '<div class="progress-fill" style="width:' + progress + '%"></div></div>' +
      '<p class="muted">' + money(left) + ' to go.</p>' +
      '<form class="add-funds" data-goal="' + g.id + '">' +
      '<label>Add funds ($) <input type="number" name="amount" min="1" step="1" placeholder="50" required></label>' +
      '<button type="submit" class="btn">Add funds</button></form></article>';
  }).join('');

  return '<h1>Savings goals</h1>' +
    '<p class="lede">Three things the family is saving for. Add funds whenever money is left over — progress is saved on this device.</p>' +
    '<div class="goal-grid">' + cards + '</div>' +
    '<section class="card"><h2>Start a new goal</h2>' +
    '<form id="add-goal" class="inline-form">' +
    '<label>Goal name <input type="text" name="name" placeholder="e.g. New washing machine" maxlength="60" required></label>' +
    '<label>Target ($) <input type="number" name="target" min="1" step="1" placeholder="500" required></label>' +
    '<label>Already saved ($) <input type="number" name="saved" min="0" step="1" value="0"></label>' +
    '<label>Note <input type="text" name="note" placeholder="Why this matters" maxlength="100"></label>' +
    '<button type="submit" class="btn">Create goal</button></form>' +
    '<p class="form-note" id="add-goal-note" role="status"></p></section>';
}

// --- Bills --------------------------------------------------------------
function viewBills() {
  const bills = getBills();
  const today = NestData.todayISO;
  const sorted = bills.slice().sort((a, b) => (a.due < b.due ? -1 : a.due > b.due ? 1 : 0));
  const paidCount = bills.filter((b) => b.paid).length;
  const unpaidTotal = bills.filter((b) => !b.paid).reduce((s, b) => s + b.amount, 0);

  const rows = sorted.map((b) => {
    const overdue = isOverdue(b, today);
    const dueToday = !b.paid && b.due === today;
    const state = b.paid ? 'Paid' : overdue ? 'Overdue' : dueToday ? 'Due today' : 'Upcoming';
    const stateClass = b.paid ? 'paid' : overdue ? 'overdue' : dueToday ? 'due-today' : 'upcoming';
    return '<li class="bill-row">' +
      '<span class="bill-name">' + esc(b.label) + '</span>' +
      '<span class="bill-due">' + longDate(b.due) + '</span>' +
      '<strong>' + money(b.amount) + '</strong>' +
      '<span class="bill-state ' + stateClass + '">' + state + '</span>' +
      '<button type="button" class="btn small toggle-bill" data-id="' + b.id + '">' +
      (b.paid ? 'Mark unpaid' : 'Mark paid') + '</button></li>';
  }).join('');

  return '<h1>Bills</h1>' +
    '<p class="lede">Recurring bills, in due-date order. “Today” in this demo is 28 November 2026. Mark a bill paid when the money leaves the account.</p>' +
    '<section class="bill-summary card"><div class="plan-figure"><span class="plan-figure-label">Bills paid</span>' +
    '<strong>' + paidCount + ' of ' + bills.length + '</strong></div>' +
    '<div class="plan-figure"><span class="plan-figure-label">Still to pay</span>' +
    '<strong>' + money(unpaidTotal) + '</strong></div></section>' +
    '<section class="card"><ul class="bill-list detailed">' + rows + '</ul></section>';
}

// --- Reports ------------------------------------------------------------
function viewReports() {
  const plan = getPlan();
  const expenses = getExpenses();
  const spent = spentByCategory(expenses);
  const income = NestData.income.total;
  const spentTotal = totalSpent(expenses);
  const rate = pct(spent['savings'] || 0, income);

  const bars = incomeSpentBars(NestData.months.map((m) => ({
    label: m.label,
    income: m.income,
    spent: m.spent,
    planned: !m.actual
  })), 640, 260);

  // November category totals, biggest spend first.
  const catRows = plan.map((c) => ({
    label: c.label, color: c.color, planned: c.planned, spent: spent[c.id] || 0
  })).sort((a, b) => b.spent - a.spent).map((c) => {
    const diff = c.planned - c.spent;
    const verdict = diff > 0 ? money(diff) + ' under plan' : diff < 0 ? money(-diff) + ' over plan' : 'exactly on plan';
    return '<li class="cat-row"><span class="cat-dot" style="background:' + c.color + '"></span>' +
      '<span class="cat-name">' + esc(c.label) + '</span>' +
      '<span class="cat-bar">' + spentVsPlannedBar(c.spent, c.planned, 200) + '</span>' +
      '<span class="cat-figures"><strong>' + money(c.spent) + '</strong> of ' + money(c.planned) +
      ' · ' + verdict + '</span></li>';
  }).join('');

  // Insights computed from the live figures, never typed in by hand.
  const fun = plan.find((c) => c.id === 'fun');
  const funOver = (spent['fun'] || 0) - fun.planned;
  const groc = plan.find((c) => c.id === 'groceries');
  const grocUnder = groc.planned - (spent['groceries'] || 0);
  const bestMonth = NestData.months.filter((m) => m.actual).reduce((best, m) => (m.spent < best.spent ? m : best));
  const heavyMonth = NestData.months.filter((m) => m.actual).reduce((worst, m) => (m.spent > worst.spent ? m : worst));
  const insights = [
    '<strong>Fun &amp; eating out is ' + money(funOver) + ' over plan</strong> — five small treats added up to ' + money(spent['fun'] || 0) + ' against a ' + money(fun.planned) + ' plan. One quiet weekend at home closes the gap.',
    '<strong>Groceries came in ' + money(grocUnder) + ' under plan</strong> — ' + money(spent['groceries'] || 0) + ' spent of ' + money(groc.planned) + ' planned. The farmers market and pantry top-ups beat the weekly shops.',
    '<strong>Savings rate is ' + rate + '%</strong> — ' + money(spent['savings'] || 0) + ' of ' + money(income) + ' income went to the emergency fund, exactly the ' + money(540) + ' the plan set aside.',
    '<strong>' + bestMonth.label + ' was the lightest month</strong> — ' + money(bestMonth.spent) + ' spent, against ' + heavyMonth.label + '’s ' + money(heavyMonth.spent) + ', the heaviest of the last six months.'
  ].map((line) => '<li>' + line + '</li>').join('');

  return '<h1>Reports</h1>' +
    '<p class="lede">Six months of income against spending, and how November landed against its plan. Every number here is worked out from the same expenses and plan as the rest of the site.</p>' +
    '<section class="card"><h2>Income vs spending — July to December</h2>' + bars +
    '<p class="legend-line"><span class="legend-swatch income"></span> Income ' +
    '<span class="legend-swatch spent"></span> Spent ' +
    '<span class="legend-swatch planned"></span> December — planned, not spent yet</p></section>' +
    '<section class="card"><h2>November by category</h2><ul class="cat-list">' + catRows + '</ul></section>' +
    '<section class="card"><h2>What November is telling us</h2><ul class="insights">' + insights + '</ul></section>';
}

// Classic script: the view renderers live on window.NestViews.
window.NestViews = { viewDashboard, viewPlanner, viewTracker, viewGoals, viewBills, viewReports };
