const names = ['Cash', 'DANA', 'E-Wallet'];
const key = 'hematin_v1';
const initial = () => ({wallets: {Cash: 0, DANA: 0, 'E-Wallet': 0}, transactions: []});
let data;
try { data = JSON.parse(localStorage.getItem(key)) || initial(); } catch { data = initial(); }
const rupiah = n => 'Rp ' + n.toLocaleString('id-ID');
const el = id => document.getElementById(id);
function save() { localStorage.setItem(key, JSON.stringify(data)); render(); }
function render() {
  el('total').textContent = rupiah(names.reduce((s,n) => s + data.wallets[n], 0));
  for (const type of ['income','expense']) {
    el(type).textContent = rupiah(data.transactions.filter(t => t.type === type).reduce((s,t) => s+t.amount,0));
  }
  el('wallets').replaceChildren();
  names.forEach(n => { const card = document.createElement('article'); card.textContent = n; const value = document.createElement('strong'); value.textContent = rupiah(data.wallets[n]); card.append(value); el('wallets').append(card); });
  el('history').replaceChildren();
  [...data.transactions].reverse().forEach(t => { const p = document.createElement('p'); p.textContent = `${t.date} | ${t.type === 'income' ? 'Pemasukan' : t.type === 'expense' ? 'Pengeluaran' : 'Transfer'} | ${t.note} | ${rupiah(t.amount)}`; el('history').append(p); });
  if (!data.transactions.length) el('history').textContent = 'Belum ada transaksi.';
}
document.querySelectorAll('.wallet').forEach(select => names.forEach(n => select.add(new Option(n,n))));
function message(text) { el('message').textContent = text; }
function record(type, amount, note) { data.transactions.push({type, amount, note, date: new Date().toLocaleString('id-ID')}); save(); }
function bind(id, action) {
  el(id).addEventListener('submit', e => {
    e.preventDefault(); const form = e.currentTarget; const f = Object.fromEntries(new FormData(form)); const amount = Number(f.amount);
    if (!Number.isSafeInteger(amount) || amount <= 0) return message('Nominal harus bilangan bulat positif.');
    const error = action(f, amount); if (error) return message(error);
    form.reset(); message('Transaksi berhasil disimpan.');
  });
}
bind('incomeForm', (f,a) => { data.wallets[f.wallet] += a; record('income',a,`${f.note} (${f.wallet})`); });
bind('expenseForm', (f,a) => { if (data.wallets[f.wallet] < a) return 'Saldo tidak mencukupi.'; data.wallets[f.wallet] -= a; record('expense',a,`${f.category}: ${f.note} (${f.wallet})`); });
bind('transferForm', (f,a) => { if (f.from === f.to) return 'Pilih dompet yang berbeda.'; if (data.wallets[f.from] < a) return 'Saldo tidak mencukupi.'; data.wallets[f.from] -= a; data.wallets[f.to] += a; record('transfer',a,`${f.from} → ${f.to}`); });
render();
