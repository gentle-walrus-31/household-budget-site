// data.js — example household data for the Alvarez family, November 2026.
// Every figure here is fictional demo data in US dollars. Totals are never
// stored here as constants: views compute them from the lists below, so a
// total can never disagree with its parts.
// Classic script: the data lives on window.NestData for the other scripts.

window.NestData = {
  household: 'The Alvarez family',
  monthLabel: 'November 2026',
  // "Today" inside the fiction, used by the Bills view.
  todayISO: '2026-11-28',

  income: {
    total: 4850,
    sources: [
      { label: 'Salaries', amount: 3600 },
      { label: 'Freelance work', amount: 1250 }
    ]
  },

  // The monthly plan: ten categories the family assigns money to.
  plan: [
    { id: 'housing',   label: 'Housing loan',              planned: 1180, color: '#1E4D3B' },
    { id: 'groceries', label: 'Groceries & meals',         planned: 640,  color: '#4C7A5B' },
    { id: 'childcare', label: 'Childcare, milk & diapers', planned: 295,  color: '#7A9B6D' },
    { id: 'transport', label: 'Transport',                 planned: 330,  color: '#A8B98A' },
    { id: 'phone',     label: 'Phone & internet',          planned: 95,   color: '#D9A441' },
    { id: 'utilities', label: 'Utilities',                 planned: 205,  color: '#C98A3D' },
    { id: 'savings',   label: 'Savings & emergency',       planned: 540,  color: '#E07856' },
    { id: 'fun',       label: 'Fun & eating out',          planned: 175,  color: '#D95D43' },
    { id: 'health',    label: 'Health & surprises',        planned: 130,  color: '#8C5A3C' },
    { id: 'giving',    label: 'Giving',                    planned: 110,  color: '#B08968' }
  ],

  // Every November expense. Category totals computed from this list:
  // groceries 512, housing 1180, childcare 268, transport 244, phone 95,
  // utilities 172, savings 540, fun 198, health 86, giving 110 — $3,405 total.
  expenses: [
    { id: 'e01', date: '2026-11-01', category: 'housing',   note: 'Mortgage payment',       amount: 1180 },
    { id: 'e02', date: '2026-11-01', category: 'phone',     note: 'Internet',               amount: 62 },
    { id: 'e03', date: '2026-11-01', category: 'phone',     note: 'Mobile',                 amount: 33 },
    { id: 'e04', date: '2026-11-01', category: 'transport', note: 'Bus pass',               amount: 48 },
    { id: 'e05', date: '2026-11-01', category: 'savings',   note: 'Emergency fund transfer', amount: 540 },
    { id: 'e06', date: '2026-11-01', category: 'fun',       note: 'Streaming',              amount: 15 },
    { id: 'e07', date: '2026-11-02', category: 'groceries', note: 'Weekly shop',            amount: 148 },
    { id: 'e08', date: '2026-11-03', category: 'childcare', note: 'Daycare',                amount: 210 },
    { id: 'e09', date: '2026-11-04', category: 'transport', note: 'Fuel',                   amount: 52 },
    { id: 'e10', date: '2026-11-05', category: 'groceries', note: 'Farmers market',         amount: 42 },
    { id: 'e11', date: '2026-11-05', category: 'giving',    note: 'Charity',                amount: 60 },
    { id: 'e12', date: '2026-11-06', category: 'utilities', note: 'Electricity',            amount: 96 },
    { id: 'e13', date: '2026-11-07', category: 'fun',       note: 'Movie night',            amount: 46 },
    { id: 'e14', date: '2026-11-08', category: 'utilities', note: 'Water',                  amount: 41 },
    { id: 'e15', date: '2026-11-09', category: 'groceries', note: 'Weekly shop',            amount: 132 },
    { id: 'e16', date: '2026-11-09', category: 'health',    note: 'Pharmacy',               amount: 34 },
    { id: 'e17', date: '2026-11-10', category: 'childcare', note: 'Diapers & milk',         amount: 58 },
    { id: 'e18', date: '2026-11-11', category: 'transport', note: 'Fuel',                   amount: 46 },
    { id: 'e19', date: '2026-11-12', category: 'transport', note: 'Parking',                amount: 18 },
    { id: 'e20', date: '2026-11-12', category: 'utilities', note: 'Gas',                    amount: 35 },
    { id: 'e21', date: '2026-11-13', category: 'fun',       note: 'Takeaway',               amount: 38 },
    { id: 'e22', date: '2026-11-14', category: 'groceries', note: 'Pantry top-up',          amount: 68 },
    { id: 'e23', date: '2026-11-15', category: 'transport', note: 'Ride share',             amount: 26 },
    { id: 'e24', date: '2026-11-15', category: 'giving',    note: 'Community fund',         amount: 50 },
    { id: 'e25', date: '2026-11-16', category: 'groceries', note: 'Weekly shop',            amount: 122 },
    { id: 'e26', date: '2026-11-17', category: 'fun',       note: 'Birthday gift',          amount: 64 },
    { id: 'e27', date: '2026-11-18', category: 'transport', note: 'Fuel',                   amount: 54 },
    { id: 'e28', date: '2026-11-19', category: 'health',    note: 'Dentist',                amount: 52 },
    { id: 'e29', date: '2026-11-20', category: 'fun',       note: 'Board game café',        amount: 35 }
  ],

  // Recurring bills. paid flags match the expenses above for November;
  // the December ones are still upcoming.
  bills: [
    { id: 'b01', label: 'Mortgage payment',   amount: 1180, due: '2026-11-01', paid: true },
    { id: 'b02', label: 'Internet',           amount: 62,   due: '2026-11-01', paid: true },
    { id: 'b03', label: 'Mobile',             amount: 33,   due: '2026-11-01', paid: true },
    { id: 'b04', label: 'Bus pass',           amount: 48,   due: '2026-11-01', paid: true },
    { id: 'b05', label: 'Daycare',            amount: 210,  due: '2026-11-03', paid: true },
    { id: 'b06', label: 'Electricity',        amount: 96,   due: '2026-11-06', paid: true },
    { id: 'b07', label: 'Water',              amount: 41,   due: '2026-11-08', paid: true },
    { id: 'b08', label: 'Gas',                amount: 35,   due: '2026-11-12', paid: true },
    { id: 'b09', label: 'Streaming',          amount: 15,   due: '2026-11-15', paid: true },
    { id: 'b10', label: 'Home insurance',     amount: 86,   due: '2026-11-28', paid: false },
    { id: 'b11', label: 'Internet',           amount: 62,   due: '2026-12-01', paid: false },
    { id: 'b12', label: 'Mobile',             amount: 33,   due: '2026-12-01', paid: false },
    { id: 'b13', label: 'Mortgage payment',   amount: 1180, due: '2026-12-01', paid: false },
    { id: 'b14', label: 'Streaming',          amount: 15,   due: '2026-12-15', paid: false }
  ],

  goals: [
    { id: 'g1', name: 'Emergency fund',  saved: 3150, target: 5000, note: 'Six months of essentials, for the unexpected.' },
    { id: 'g2', name: 'Family holiday',  saved: 720,  target: 1800, note: 'A week by the coast next summer.' },
    { id: 'g3', name: 'New fridge',      saved: 410,  target: 950,  note: 'The old one hums louder every month.' }
  ],

  // Six months of spending for the Reports view. December is the plan,
  // not money already spent, so it is marked actual: false.
  months: [
    { label: 'Jul', income: 4850, spent: 3520, actual: true },
    { label: 'Aug', income: 4850, spent: 3810, actual: true },
    { label: 'Sep', income: 4850, spent: 3640, actual: true },
    { label: 'Oct', income: 4850, spent: 3955, actual: true },
    { label: 'Nov', income: 4850, spent: 3405, actual: true },
    { label: 'Dec', income: 4850, spent: 3700, actual: false }
  ]
};
