/* DompetKita — store.js: memuat, menyimpan, dan menghitung data anggaran.
   Semua perubahan tersimpan di localStorage kunci "dompetkita-v1" dan tidak
   pernah meninggalkan perangkat. */
'use strict';

const DK_STORAGE_KEY = 'dompetkita-v1';
const DK_DEFAULT_MONTH = '2026-11';

function dkClone(value) {
  return JSON.parse(JSON.stringify(value));
}

function dkSeedState() {
  return {
    month: DK_DEFAULT_MONTH,
    transactions: dkSampleTransactions(),
    budgets: dkClone(DK_BUDGETS),
    goals: dkClone(DK_GOALS),
  };
}

function dkLoadState() {
  try {
    const raw = localStorage.getItem(DK_STORAGE_KEY);
    if (!raw) return dkSeedState();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.transactions) || typeof parsed.budgets !== 'object' || !Array.isArray(parsed.goals)) {
      return dkSeedState();
    }
    return parsed;
  } catch {
    return dkSeedState();
  }
}

function dkSaveState(state) {
  localStorage.setItem(DK_STORAGE_KEY, JSON.stringify(state));
}

function dkResetState() {
  const fresh = dkSeedState();
  dkSaveState(fresh);
  return fresh;
}

function dkCategory(id) {
  return DK_CATEGORIES.find((c) => c.id === id) || { id, name: 'Lainnya', type: 'expense', color: '#94a3b8' };
}

function dkMonthLabel(monthId) {
  const found = DK_MONTHS.find((m) => m.id === monthId);
  return found ? found.label : monthId;
}

function dkMonthTransactions(state, monthId) {
  return state.transactions
    .filter((t) => t.date.slice(0, 7) === monthId)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

function dkMonthTotals(state, monthId) {
  let income = 0;
  let expense = 0;
  for (const t of state.transactions) {
    if (t.date.slice(0, 7) !== monthId) continue;
    if (t.type === 'income') income += t.amount;
    else expense += t.amount;
  }
  return { income, expense, saved: income - expense };
}

function dkCategorySpend(state, monthId) {
  const spend = {};
  for (const t of state.transactions) {
    if (t.date.slice(0, 7) !== monthId || t.type !== 'expense') continue;
    spend[t.category] = (spend[t.category] || 0) + t.amount;
  }
  return spend;
}

function dkBudgetStatus(spent, target) {
  if (!target || target <= 0) return { pct: 0, label: 'Tanpa target', cls: '' };
  const pct = Math.round((spent / target) * 100);
  if (pct > 100) return { pct, label: 'Melewati anggaran', cls: 'bad' };
  if (pct >= 85) return { pct, label: 'Hampir habis', cls: 'warn' };
  return { pct, label: 'Aman', cls: 'good' };
}

function dkGoalsTotal(state) {
  let saved = 0;
  let target = 0;
  for (const g of state.goals) { saved += g.saved; target += g.target; }
  return { saved, target };
}

/* Format rupiah tanpa desimal, mis. Rp12.500.000. */
function dkRupiah(amount) {
  const n = Math.round(amount);
  return 'Rp' + n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function dkShortRupiah(amount) {
  if (Math.abs(amount) >= 1000000) return 'Rp' + (amount / 1000000).toFixed(1).replace('.', ',') + ' jt';
  if (Math.abs(amount) >= 1000) return 'Rp' + Math.round(amount / 1000) + ' rb';
  return dkRupiah(amount);
}

function dkFormatDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const names = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  return d + ' ' + names[m - 1] + ' ' + y;
}

function dkNewId(prefix) {
  return prefix + '-' + Date.now().toString(36) + Math.floor(Math.random() * 1000).toString(36);
}
