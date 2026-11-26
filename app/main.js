/* DompetKita — main.js: router hash, pengikat form, dan penyimpanan.
   Rute: #/ (dasbor), #/transactions, #/budgets, #/goals, #/insights. */
'use strict';

let dkState = dkLoadState();
let dkFilter = { category: '', type: '', q: '' };

function dkToast(message) {
  const el = document.getElementById('toast');
  el.textContent = message;
  el.classList.add('show');
  window.clearTimeout(dkToast._t);
  dkToast._t = window.setTimeout(() => el.classList.remove('show'), 2600);
}

function dkSetActiveNav(route) {
  document.querySelectorAll('[data-nav]').forEach((a) => {
    a.classList.toggle('active', a.getAttribute('data-nav') === route);
  });
}

function dkRoute() {
  const hash = window.location.hash || '#/';
  const parts = hash.replace(/^#\/?/, '').split('/');
  const route = parts[0] || '';
  const view = document.getElementById('view');
  if (route === 'transactions') {
    view.innerHTML = dkRenderTransactions(dkState, dkFilter);
    dkSetActiveNav('transactions');
    dkBindTransactions();
  } else if (route === 'budgets') {
    view.innerHTML = dkRenderBudgets(dkState);
    dkSetActiveNav('budgets');
    dkBindBudgets();
  } else if (route === 'goals') {
    view.innerHTML = dkRenderGoals(dkState);
    dkSetActiveNav('goals');
    dkBindGoals();
  } else if (route === 'insights') {
    view.innerHTML = dkRenderInsights(dkState);
    dkSetActiveNav('insights');
  } else {
    view.innerHTML = dkRenderDashboard(dkState);
    dkSetActiveNav('dashboard');
  }
  window.scrollTo(0, 0);
}

function dkRerender() {
  dkSaveState(dkState);
  dkRoute();
}

/* ---------- transaksi ---------- */
function dkBindTransactions() {
  const form = document.getElementById('txForm');
  const cancel = document.getElementById('txCancel');
  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const id = document.getElementById('txId').value;
    const tx = {
      id: id || dkNewId('tx'),
      date: document.getElementById('txDate').value,
      desc: document.getElementById('txDesc').value.trim(),
      category: document.getElementById('txCategory').value,
      amount: Math.round(Number(document.getElementById('txAmount').value)),
      type: document.getElementById('txType').value,
    };
    if (!tx.date || !tx.desc || !(tx.amount > 0)) {
      dkToast('Lengkapi tanggal, keterangan, dan jumlah yang benar.');
      return;
    }
    if (id) {
      const i = dkState.transactions.findIndex((t) => t.id === id);
      if (i >= 0) dkState.transactions[i] = tx;
      dkToast('Transaksi diubah: ' + tx.desc);
    } else {
      dkState.transactions.push(tx);
      dkToast('Transaksi ditambahkan: ' + tx.desc);
    }
    dkRerender();
  });
  cancel.addEventListener('click', () => {
    form.reset();
    document.getElementById('txId').value = '';
    document.getElementById('formTitle').textContent = 'Tambah Transaksi';
    document.getElementById('txSubmit').textContent = 'Simpan Transaksi';
    cancel.hidden = true;
  });
  document.getElementById('fApply').addEventListener('click', () => {
    dkFilter = {
      category: document.getElementById('fCategory').value,
      type: document.getElementById('fType').value,
      q: document.getElementById('fSearch').value.trim(),
    };
    dkRoute();
  });
  document.getElementById('fSearch').addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter') { ev.preventDefault(); document.getElementById('fApply').click(); }
  });
}

/* ---------- anggaran ---------- */
function dkBindBudgets() {
  document.querySelectorAll('[data-budget-form]').forEach((form) => {
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const catId = form.getAttribute('data-budget-form');
      const value = Math.round(Number(form.target.value));
      if (Number.isNaN(value) || value < 0) { dkToast('Target harus angka 0 atau lebih.'); return; }
      dkState.budgets[catId] = value;
      dkToast('Target ' + dkCategory(catId).name + ' diubah menjadi ' + dkRupiah(value) + '.');
      dkRerender();
    });
  });
}

/* ---------- tabungan ---------- */
function dkBindGoals() {
  document.querySelectorAll('[data-goal-form]').forEach((form) => {
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const goalId = form.getAttribute('data-goal-form');
      const amount = Math.round(Number(form.amount.value));
      if (Number.isNaN(amount) || amount <= 0) { dkToast('Masukkan jumlah dana yang benar.'); return; }
      const goal = dkState.goals.find((g) => g.id === goalId);
      if (!goal) return;
      goal.saved += amount;
      dkToast(dkRupiah(amount) + ' ditambahkan ke ' + goal.name + '.');
      dkRerender();
    });
  });
}

/* ---------- aksi global (delegasi klik) ---------- */
document.addEventListener('click', (ev) => {
  const btn = ev.target.closest('[data-action]');
  if (!btn) return;
  const action = btn.getAttribute('data-action');
  const id = btn.getAttribute('data-id');
  if (action === 'delete-tx') {
    const tx = dkState.transactions.find((t) => t.id === id);
    if (!tx) return;
    if (!window.confirm('Hapus transaksi "' + tx.desc + '" (' + dkRupiah(tx.amount) + ')?')) return;
    dkState.transactions = dkState.transactions.filter((t) => t.id !== id);
    dkToast('Transaksi dihapus.');
    dkRerender();
  } else if (action === 'edit-tx') {
    const tx = dkState.transactions.find((t) => t.id === id);
    if (!tx) return;
    document.getElementById('txId').value = tx.id;
    document.getElementById('txDate').value = tx.date;
    document.getElementById('txDesc').value = tx.desc;
    document.getElementById('txCategory').value = tx.category;
    document.getElementById('txAmount').value = tx.amount;
    document.getElementById('txType').value = tx.type;
    document.getElementById('formTitle').textContent = 'Ubah Transaksi';
    document.getElementById('txSubmit').textContent = 'Simpan Perubahan';
    document.getElementById('txCancel').hidden = false;
    document.getElementById('txForm').scrollIntoView({ behavior: 'smooth', block: 'start' });
    document.getElementById('txDesc').focus();
  }
});

/* ---------- pemilih bulan, ekspor, reset ---------- */
function dkInitChrome() {
  const select = document.getElementById('monthSelect');
  select.innerHTML = DK_MONTHS.map((m) =>
    '<option value="' + m.id + '"' + (m.id === dkState.month ? ' selected' : '') + '>' + m.label + '</option>').join('');
  select.addEventListener('change', () => {
    dkState.month = select.value;
    dkFilter = { category: '', type: '', q: '' };
    dkRerender();
  });

  document.getElementById('exportBtn').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(dkState, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'dompetkita-data.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    dkToast('Data diunduh sebagai dompetkita-data.json.');
  });

  document.getElementById('resetBtn').addEventListener('click', () => {
    if (!window.confirm('Kembalikan semua data ke contoh awal Keluarga Hartono? Perubahan Anda akan hilang.')) return;
    dkState = dkResetState();
    dkFilter = { category: '', type: '', q: '' };
    document.getElementById('monthSelect').value = dkState.month;
    dkToast('Data contoh dikembalikan.');
    dkRerender();
  });
}

window.addEventListener('hashchange', dkRoute);
dkInitChrome();
dkRoute();
