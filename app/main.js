// main.js — hash router and control wiring. The site has six views, each
// reached by a hash link (#/dashboard, #/planner, …). After a view renders,
// wireView attaches that view's controls; every control changes the store
// and re-renders, so what you see is always what is saved.

const ROUTES = {
  '': viewDashboard,
  'dashboard': viewDashboard,
  'planner': viewPlanner,
  'tracker': viewTracker,
  'goals': viewGoals,
  'bills': viewBills,
  'reports': viewReports
};

let trackerFilter = 'all';

function currentRoute() {
  const hash = location.hash.replace(/^#\/?/, '');
  const parts = hash.split('/');
  return { name: parts[0] || 'dashboard', arg: parts[1] || '' };
}

function render() {
  const route = currentRoute();
  const view = ROUTES[route.name] || viewDashboard;
  const mount = document.getElementById('view');
  mount.innerHTML = route.name === 'tracker' ? view(trackerFilter) : view();
  document.querySelectorAll('.nav-link').forEach((link) => {
    const target = link.getAttribute('href').replace(/^#\/?/, '') || 'dashboard';
    link.classList.toggle('active', target === route.name);
  });
  document.title = 'Nest — ' + route.name.charAt(0).toUpperCase() + route.name.slice(1) + ' | Household Budget';
  wireView(route.name);
  window.scrollTo(0, 0);
}

function rerender() {
  render();
}

function newId(prefix) {
  return prefix + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36);
}

function wireView(route) {
  if (route === 'planner') wirePlanner();
  if (route === 'tracker') wireTracker();
  if (route === 'goals') wireGoals();
  if (route === 'bills') wireBills();
}

// --- Planner controls ---------------------------------------------------
function wirePlanner() {
  const updateSummary = () => {
    const plan = getPlan();
    const plannedTotal = totalPlanned(plan);
    const ready = NestData.income.total - plannedTotal;
    document.getElementById('planned-total').textContent = money(plannedTotal);
    const readyEl = document.getElementById('ready-assign');
    readyEl.textContent = money(ready);
    const note = readyEl.parentElement.querySelector('.plan-figure-note');
    if (note) note.textContent = ready >= 0 ? 'Left over after the plan' : 'Over income — trim a category';
    document.querySelectorAll('.plan-row').forEach((row) => {
      const cat = plan.find((c) => c.id === row.dataset.cat);
      if (cat) {
        const share = row.querySelector('.plan-share');
        if (share) share.textContent = pct(cat.planned, plannedTotal) + '% of plan';
      }
    });
  };

  document.querySelectorAll('.plan-row input[type="range"]').forEach((slider) => {
    slider.addEventListener('input', () => {
      const amount = Number(slider.value);
      setPlanAmount(slider.dataset.cat, amount);
      const numberInput = document.querySelector('.plan-input[data-cat="' + slider.dataset.cat + '"]');
      if (numberInput) numberInput.value = amount;
      updateSummary();
    });
    // On release, re-render so the donut follows the new plan too.
    slider.addEventListener('change', () => { rerender(); });
  });

  document.querySelectorAll('.plan-input').forEach((input) => {
    input.addEventListener('change', () => {
      const amount = Math.max(0, Number(input.value) || 0);
      input.value = amount;
      setPlanAmount(input.dataset.cat, amount);
      const slider = document.querySelector('input[type="range"][data-cat="' + input.dataset.cat + '"]');
      if (slider) slider.value = amount;
      rerender();
    });
  });

  const reset = document.getElementById('reset-plan');
  if (reset) {
    reset.addEventListener('click', () => {
      resetPlan();
      rerender();
    });
  }
}

// --- Tracker controls ---------------------------------------------------
function wireTracker() {
  const addForm = document.getElementById('add-expense');
  if (addForm) {
    addForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const form = new FormData(addForm);
      const amount = Number(form.get('amount'));
      if (!amount || amount <= 0) return;
      addExpense({
        id: newId('e'),
        date: String(form.get('date') || '2026-11-28'),
        category: String(form.get('category')),
        note: String(form.get('note') || '').trim() || 'Expense',
        amount: Math.round(amount * 100) / 100
      });
      const note = document.getElementById('add-expense-note');
      if (note) note.textContent = 'Added. The totals above already include it.';
      rerender();
    });
  }

  const filter = document.getElementById('category-filter');
  if (filter) {
    filter.addEventListener('change', () => {
      trackerFilter = filter.value;
      rerender();
    });
  }

  document.querySelectorAll('.edit-expense').forEach((button) => {
    button.addEventListener('click', () => {
      const expense = getExpenses().find((e) => e.id === button.dataset.id);
      if (!expense) return;
      const panel = document.getElementById('edit-panel');
      const form = document.getElementById('edit-expense');
      form.elements['id'].value = expense.id;
      form.elements['date'].value = expense.date;
      form.elements['category'].value = expense.category;
      form.elements['note'].value = expense.note;
      form.elements['amount'].value = expense.amount;
      panel.hidden = false;
      panel.scrollIntoView({ behavior: 'smooth', block: 'center' });
      form.elements['note'].focus();
    });
  });

  document.querySelectorAll('.delete-expense').forEach((button) => {
    button.addEventListener('click', () => {
      const expense = getExpenses().find((e) => e.id === button.dataset.id);
      if (!expense) return;
      if (window.confirm('Delete “' + expense.note + '” (' + money(expense.amount) + ')?')) {
        deleteExpense(expense.id);
        rerender();
      }
    });
  });

  const editForm = document.getElementById('edit-expense');
  if (editForm) {
    editForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const form = new FormData(editForm);
      const amount = Number(form.get('amount'));
      if (!amount || amount <= 0) return;
      updateExpense(String(form.get('id')), {
        date: String(form.get('date')),
        category: String(form.get('category')),
        note: String(form.get('note') || '').trim() || 'Expense',
        amount: Math.round(amount * 100) / 100
      });
      rerender();
    });
    const cancel = document.getElementById('cancel-edit');
    if (cancel) cancel.addEventListener('click', () => {
      document.getElementById('edit-panel').hidden = true;
    });
  }
}

// --- Goals controls -----------------------------------------------------
function wireGoals() {
  document.querySelectorAll('.add-funds').forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const amount = Number(new FormData(form).get('amount'));
      if (!amount || amount <= 0) return;
      addGoalFunds(form.dataset.goal, Math.round(amount));
      rerender();
    });
  });

  const addForm = document.getElementById('add-goal');
  if (addForm) {
    addForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const form = new FormData(addForm);
      const target = Number(form.get('target'));
      const saved = Math.max(0, Number(form.get('saved')) || 0);
      if (!target || target <= 0) return;
      addGoal({
        id: newId('g'),
        name: String(form.get('name') || '').trim() || 'New goal',
        saved: Math.min(saved, target),
        target: Math.round(target),
        note: String(form.get('note') || '').trim() || 'A new thing to save for.'
      });
      const note = document.getElementById('add-goal-note');
      if (note) note.textContent = 'Goal created — it is at the top of the list now.';
      rerender();
    });
  }
}

// --- Bills controls -----------------------------------------------------
function wireBills() {
  document.querySelectorAll('.toggle-bill').forEach((button) => {
    button.addEventListener('click', () => {
      toggleBillPaid(button.dataset.id);
      rerender();
    });
  });
}

window.addEventListener('hashchange', render);
document.addEventListener('DOMContentLoaded', render);

// Classic script: gather every part of the site under the single
// window.Nest global, so the whole API is reachable from one place.
// main.js loads last, so all the parts above already exist.
window.Nest = {
  data: window.NestData,
  format: window.NestFormat,
  charts: window.NestCharts,
  store: window.NestStore,
  views: window.NestViews,
  render: render
};
