// store.js — state and persistence. The site starts from the example data
// in data.js; anything the family changes (plan amounts, expenses, goals,
// bill states) is saved to localStorage under one key per list, so a reload
// brings back exactly what they left. Clearing the browser data restores
// the example household.
//
// localStorage is wrapped so the app never crashes when it is missing or
// refuses access (private mode, an opaque file:// origin while testing):
// every read and write goes through storeRead/storeWrite below, which
// fall back to an in-memory copy. First run always uses the example data.

const STORE_KEYS = {
  plan: 'nest.plan.v1',
  expenses: 'nest.expenses.v1',
  goals: 'nest.goals.v1',
  bills: 'nest.bills.v1'
};

// In-memory mirror of everything saved. It is the fallback when
// localStorage is unavailable, and it keeps the current visit working
// even then: a change made this session is read back from here.
const memoryStore = {};

// Whether localStorage can actually be used. Probed once, lazily, so the
// probe itself never throws out of a function that needs the answer.
let storageWorks = null;

function storageAvailable() {
  if (storageWorks !== null) return storageWorks;
  try {
    const probeKey = '__nest_probe__';
    localStorage.setItem(probeKey, '1');
    localStorage.removeItem(probeKey);
    storageWorks = true;
  } catch (err) {
    storageWorks = false;
  }
  return storageWorks;
}

function storeRead(key, fallback) {
  if (key in memoryStore) return memoryStore[key];
  if (!storageAvailable()) return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (parsed === null || parsed === undefined) return fallback;
    memoryStore[key] = parsed;
    return parsed;
  } catch (err) {
    return fallback;
  }
}

function storeWrite(key, value) {
  memoryStore[key] = value;
  if (!storageAvailable()) return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    // Storage full or refused after the probe: the in-memory copy above
    // still holds the change for this visit.
  }
}

function storeRemove(key) {
  delete memoryStore[key];
  if (!storageAvailable()) return;
  try {
    localStorage.removeItem(key);
  } catch (err) {
    // Ignore: the memory copy is already gone, which is what matters.
  }
}

// --- Plan ---------------------------------------------------------------
function getPlan() {
  const overrides = storeRead(STORE_KEYS.plan, {});
  return NestData.plan.map((cat) => ({
    id: cat.id,
    label: cat.label,
    color: cat.color,
    planned: typeof overrides[cat.id] === 'number' ? overrides[cat.id] : cat.planned
  }));
}

function setPlanAmount(id, amount) {
  const overrides = storeRead(STORE_KEYS.plan, {});
  overrides[id] = Math.max(0, Math.round(amount));
  storeWrite(STORE_KEYS.plan, overrides);
}

function resetPlan() {
  storeRemove(STORE_KEYS.plan);
}

// --- Expenses -----------------------------------------------------------
// A stored list only counts when it looks like expenses; anything else
// (a half-written value, an old format) falls back to the example data.
function getExpenses() {
  const saved = storeRead(STORE_KEYS.expenses, null);
  if (!Array.isArray(saved)) return NestData.expenses.slice();
  const sane = saved.filter((e) => e && typeof e.amount === 'number' && typeof e.date === 'string');
  if (sane.length !== saved.length) return NestData.expenses.slice();
  return saved;
}

function saveExpenses(list) {
  storeWrite(STORE_KEYS.expenses, list);
}

function addExpense(expense) {
  const list = getExpenses();
  list.push(expense);
  saveExpenses(list);
}

function updateExpense(id, changes) {
  const list = getExpenses().map((e) => (e.id === id ? Object.assign({}, e, changes) : e));
  saveExpenses(list);
}

function deleteExpense(id) {
  saveExpenses(getExpenses().filter((e) => e.id !== id));
}

// --- Goals --------------------------------------------------------------
function getGoals() {
  const saved = storeRead(STORE_KEYS.goals, null);
  if (!Array.isArray(saved)) return NestData.goals.slice();
  return saved;
}

function saveGoals(list) {
  storeWrite(STORE_KEYS.goals, list);
}

function addGoalFunds(id, amount) {
  const list = getGoals().map((g) => {
    if (g.id !== id) return g;
    return Object.assign({}, g, { saved: Math.min(g.target, g.saved + amount) });
  });
  saveGoals(list);
}

function addGoal(goal) {
  const list = getGoals();
  list.push(goal);
  saveGoals(list);
}

// --- Bills --------------------------------------------------------------
function getBills() {
  const saved = storeRead(STORE_KEYS.bills, null);
  if (!Array.isArray(saved)) return NestData.bills.slice();
  return saved;
}

function saveBills(list) {
  storeWrite(STORE_KEYS.bills, list);
}

function toggleBillPaid(id) {
  const list = getBills().map((b) => (b.id === id ? Object.assign({}, b, { paid: !b.paid }) : b));
  saveBills(list);
}

// --- Derived figures, always computed from the live state ---------------
function spentByCategory(expenses) {
  const totals = {};
  expenses.forEach((e) => {
    totals[e.category] = (totals[e.category] || 0) + e.amount;
  });
  return totals;
}

function totalSpent(expenses) {
  return expenses.reduce((sum, e) => sum + e.amount, 0);
}

function totalPlanned(plan) {
  return plan.reduce((sum, c) => sum + c.planned, 0);
}

// Bills still unpaid, nearest due date first.
function upcomingBills(bills, todayISO) {
  return bills
    .filter((b) => !b.paid)
    .sort((a, b) => (a.due < b.due ? -1 : a.due > b.due ? 1 : a.label < b.label ? -1 : 1));
}

function isOverdue(bill, todayISO) {
  return !bill.paid && bill.due < todayISO;
}

// Classic script: the store functions live on window.NestStore.
window.NestStore = {
  getPlan, setPlanAmount, resetPlan,
  getExpenses, saveExpenses, addExpense, updateExpense, deleteExpense,
  getGoals, saveGoals, addGoalFunds, addGoal,
  getBills, saveBills, toggleBillPaid,
  spentByCategory, totalSpent, totalPlanned, upcomingBills, isOverdue
};
