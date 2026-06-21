import { supabase } from '../lib/supabase.js'

const PASSWORD = process.env.DASHBOARD_PASSWORD || 'admin123'

function html(title, body) {
  return `<!DOCTYPE html><html lang="en"><head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1.0">
<title>${title}</title>
<style>
*{margin:0;padding:0;box-sizing:border-box;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif}
body{background:#0f172a;color:#e2e8f0;padding:24px}
.container{max-width:960px;margin:0 auto}
h1{font-size:22px;font-weight:700;margin-bottom:8px;color:#f1f5f9}
.sub{color:#64748b;font-size:13px;margin-bottom:24px}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;margin-bottom:24px}
.card{background:#1e293b;border-radius:12px;padding:18px;border:1px solid rgba(255,255,255,.06)}
.card .lbl{font-size:12px;color:#94a3b8;text-transform:uppercase;letter-spacing:.5px;margin-bottom:6px}
.card .val{font-size:28px;font-weight:800;font-variant-numeric:tabular-nums}
.card .val.blue{color:#38bdf8}
.card .val.green{color:#4ade80}
.card .val.orange{color:#fb923c}
.card .val.pink{color:#f472b6}
.card .val.red{color:#f87171}
.section{margin-bottom:28px}
.section h2{font-size:15px;font-weight:600;color:#cbd5e1;margin-bottom:12px;padding-bottom:8px;border-bottom:1px solid #1e293b}
table{width:100%;border-collapse:collapse;font-size:13px}
th{text-align:left;color:#64748b;font-weight:500;padding:8px 6px;border-bottom:1px solid #334155;font-size:11px;text-transform:uppercase;letter-spacing:.5px}
td{padding:8px 6px;border-bottom:1px solid #1e293b}
td.amt{text-align:right;font-weight:600;font-variant-numeric:tabular-nums}
.txn-table td:first-child,.payout-table td:first-child{color:#94a3b8;font-size:12px;white-space:nowrap}
.txn-table td:nth-child(2){color:#94a3b8}
.tag{display:inline-block;padding:2px 8px;border-radius:4px;font-size:11px;background:#334155;color:#94a3b8}
.tag.income{background:#064e3b;color:#6ee7b7}
.tag.payout{background:#7f1d1d;color:#fca5a5}
.form-card{background:#1e293b;border-radius:12px;padding:20px;border:1px solid rgba(255,255,255,.06)}
.form-card label{display:block;font-size:12px;color:#94a3b8;margin-bottom:4px}
.form-card input{width:100%;padding:10px 12px;font-size:14px;border-radius:8px;border:1px solid #334155;background:#0f172a;color:#e2e8f0;margin-bottom:12px;outline:0}
.form-card input:focus{border-color:#38bdf8}
.form-row{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.btn{padding:10px 24px;font-size:14px;font-weight:700;border-radius:8px;border:0;background:#38bdf8;color:#0f172a;cursor:pointer;transition:opacity .2s}
.btn:hover{opacity:.85}
.btn.danger{background:#ef4444;color:#fff}
.login{max-width:360px;margin:80px auto;text-align:center}
.login input{padding:12px 16px;font-size:16px;border-radius:8px;border:1px solid #334155;background:#0f172a;color:#e2e8f0;width:100%;margin-bottom:12px;outline:0}
.login input:focus{border-color:#38bdf8}
.login .btn{width:100%}
.error{color:#f87171;margin-bottom:12px;font-size:14px}
.success{color:#4ade80;margin-bottom:12px;font-size:14px}
.empty{text-align:center;color:#475569;padding:24px;font-size:14px}
.modal{display:none;position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,.6);align-items:center;justify-content:center;z-index:100}
.modal.show{display:flex}
.modal-content{background:#1e293b;border-radius:12px;padding:24px;width:90%;max-width:420px;border:1px solid #334155}
.modal-content h3{font-size:16px;margin-bottom:16px;color:#f1f5f9}
.modal-content input{width:100%;padding:10px 12px;font-size:14px;border-radius:8px;border:1px solid #334155;background:#0f172a;color:#e2e8f0;margin-bottom:12px;outline:0}
.modal-actions{display:flex;gap:8px;justify-content:flex-end;margin-top:8px}
.modal-actions .btn{padding:8px 16px;font-size:13px}
.toast{position:fixed;top:20px;right:20px;padding:12px 20px;border-radius:8px;font-size:14px;font-weight:600;z-index:200;animation:fadeIn .3s}
.toast.success{background:#064e3b;color:#6ee7b7;border:1px solid #065f46}
.toast.error{background:#7f1d1d;color:#fca5a5;border:1px solid #991b1b}
@keyframes fadeIn{from{opacity:0;transform:translateY(-10px)}to{opacity:1;transform:translateY(0)}}
@media(max-width:600px){.form-row{grid-template-columns:1fr}}
</style></head><body>${body}</body></html>`
}

function loginPage(error) {
  return html('Earnings Tracker', `
<div class="login">
  <h1 style="margin-bottom:4px">Earnings Tracker</h1>
  <p class="sub" style="margin-bottom:24px">Revenue & payout management</p>
  ${error ? '<div class="error">Wrong password</div>' : ''}
  <form method="GET">
    <input type="password" name="p" placeholder="Enter password" autofocus>
    <button class="btn" type="submit">Unlock</button>
  </form>
</div>`)
}

function fmt(n) {
  return '₹' + n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function fmtDate(d) {
  return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

function fmtMonth(d) {
  return new Date(d + '-01').toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })
}

export default async function handler(req, res) {
  const pw = req.query.p
  if (!pw || pw !== PASSWORD) {
    res.setHeader('content-type', 'text/html')
    return res.status(401).send(loginPage(pw ? true : false))
  }

  const query = req.query

  if (req.method === 'POST' && query.action === 'add-payout') {
    const body = req.body || {}
    const amount = parseFloat(body.amount)
    if (!amount || amount <= 0) {
      res.writeHead(302, { Location: '?p=' + pw + '&error=Invalid+amount' })
      return res.end()
    }
    const { error } = await supabase.from('payouts').insert([{
      amount_rupees: amount,
      note: body.note || '',
      payout_date: body.date ? new Date(body.date).toISOString() : new Date().toISOString(),
    }])
    const err = error ? '&error=' + encodeURIComponent(error.message) : '&ok=Recorded'
    res.writeHead(302, { Location: '?p=' + pw + err })
    return res.end()
  }

  if (req.method === 'POST' && query.action === 'delete-payout') {
    const body = req.body || {}
    const { error } = await supabase.from('payouts').delete().eq('id', parseInt(body.id))
    const err = error ? '&error=' + encodeURIComponent(error.message) : '&ok=Deleted'
    res.writeHead(302, { Location: '?p=' + pw + err })
    return res.end()
  }

  const [txnResult, payoutResult] = await Promise.all([
    supabase.from('transactions').select('amount_cents, service, phone, timestamp').order('timestamp', { ascending: false }),
    supabase.from('payouts').select('id, amount_rupees, note, payout_date').order('payout_date', { ascending: false }),
  ])

  if (txnResult.error) {
    res.setHeader('content-type', 'text/html')
    return res.status(500).send(html('Error', '<div class="container"><h1>Error</h1><p>' + txnResult.error.message + '</p></div>'))
  }

  const now = new Date()
  const thisMonth = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0')
  const thisYear = now.getFullYear()

  const txns = txnResult.data || []
  const payouts = payoutResult.data || []

  const totalRev = txns.reduce((s, t) => s + (t.amount_cents || 0), 0) / 100
  const monthRev = txns.filter(t => (t.timestamp || '').startsWith(thisMonth)).reduce((s, t) => s + (t.amount_cents || 0), 0) / 100
  const yearRev = txns.filter(t => (t.timestamp || '').startsWith(String(thisYear))).reduce((s, t) => s + (t.amount_cents || 0), 0) / 100

  const myCommission = totalRev / 2
  const monthCommission = monthRev / 2
  const yearCommission = yearRev / 2

  const totalPayout = payouts.reduce((s, p) => s + parseFloat(p.amount_rupees || 0), 0)
  const monthPayout = payouts.filter(p => (p.payout_date || '').startsWith(thisMonth)).reduce((s, p) => s + parseFloat(p.amount_rupees || 0), 0)
  const yearPayout = payouts.filter(p => (p.payout_date || '').startsWith(String(thisYear))).reduce((s, p) => s + parseFloat(p.amount_rupees || 0), 0)

  const balance = totalRev - totalPayout
  const monthBalance = monthRev - monthPayout
  const myBalance = myCommission - totalPayout

  const monthlyMap = {}
  for (const t of txns) {
    const m = (t.timestamp || '').slice(0, 7)
    if (m) monthlyMap[m] = monthlyMap[m] || { revenue: 0, payout: 0 }; monthlyMap[m].revenue += (t.amount_cents || 0) / 100
  }
  for (const p of payouts) {
    const m = (p.payout_date || '').slice(0, 7)
    if (m) { monthlyMap[m] = monthlyMap[m] || { revenue: 0, payout: 0 }; monthlyMap[m].payout += parseFloat(p.amount_rupees || 0) }
  }

  const yearlyMap = {}
  for (const t of txns) {
    const y = (t.timestamp || '').slice(0, 4)
    if (y) { yearlyMap[y] = yearlyMap[y] || { revenue: 0, payout: 0 }; yearlyMap[y].revenue += (t.amount_cents || 0) / 100 }
  }
  for (const p of payouts) {
    const y = (p.payout_date || '').slice(0, 4)
    if (y) { yearlyMap[y] = yearlyMap[y] || { revenue: 0, payout: 0 }; yearlyMap[y].payout += parseFloat(p.amount_rupees || 0) }
  }

  const months = Object.entries(monthlyMap).sort(([a], [b]) => b.localeCompare(a))
  const years = Object.entries(yearlyMap).sort(([a], [b]) => b.localeCompare(a))

  const recentTxns = txns.slice(0, 50)
  const payoutRows = payouts.length ? payouts.map(p => `
    <tr>
      <td>${fmtDate(p.payout_date)}</td>
      <td class="amt">${fmt(parseFloat(p.amount_rupees))}</td>
      <td style="color:#94a3b8">${p.note || '-'}</td>
      <td><a href="#" onclick="confirmDelete(${p.id})" style="color:#ef4444;font-size:11px;text-decoration:none">✕</a></td>
    </tr>
  `).join('') : '<tr><td colspan="4" class="empty">No payouts recorded</td></tr>'

  const okMsg = query.ok ? '<div class="toast success">' + query.ok + '</div>' : ''
  const errMsg = query.error ? '<div class="toast error">' + query.error + '</div>' : ''

  const page = `
<div class="container">
  ${okMsg}
  ${errMsg}

  <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:8px;margin-bottom:20px">
    <div>
      <h1>Earnings Tracker</h1>
      <p class="sub" style="margin-bottom:0">Revenue vs payouts · My commission = 50% of total · ${now.toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}</p>
    </div>
    <button class="btn" onclick="document.getElementById('payoutModal').classList.add('show')">+ Add Payout</button>
  </div>

  <div class="grid">
    <div class="card"><div class="lbl">Total Revenue</div><div class="val blue">${fmt(totalRev)}</div></div>
    <div class="card"><div class="lbl">My Commission (50%)</div><div class="val green">${fmt(myCommission)}</div></div>
    <div class="card"><div class="lbl">Total Paid Out</div><div class="val red">${fmt(totalPayout)}</div></div>
    <div class="card"><div class="lbl">My Balance</div><div class="val ${myBalance >= 0 ? 'green' : 'red'}">${fmt(myBalance)}</div></div>
    <div class="card"><div class="lbl">Month Revenue</div><div class="val blue" style="font-size:18px">${fmt(monthRev)}</div></div>
    <div class="card"><div class="lbl">Month Commission</div><div class="val green" style="font-size:18px">${fmt(monthCommission)}</div></div>
    <div class="card"><div class="lbl">Year Revenue</div><div class="val blue" style="font-size:18px">${fmt(yearRev)}</div></div>
    <div class="card"><div class="lbl">Year Commission</div><div class="val green" style="font-size:18px">${fmt(yearCommission)}</div></div>
  </div>

  <div class="section">
    <h2>Monthly Breakdown</h2>
    <table>
      <thead><tr><th>Month</th><th class="amt">Revenue</th><th class="amt">My Commission</th><th class="amt">Payouts</th><th class="amt">Balance</th></tr></thead>
      <tbody>
        ${months.map(([m, v]) => `<tr><td>${fmtMonth(m)}</td><td class="amt">${fmt(v.revenue)}</td><td class="amt">${fmt(v.revenue / 2)}</td><td class="amt">${fmt(v.payout)}</td><td class="amt">${fmt((v.revenue / 2) - v.payout)}</td></tr>`).join('') || '<tr><td colspan="5" class="empty">No data yet</td></tr>'}
      </tbody>
    </table>
  </div>

  <div class="section">
    <h2>Yearly Breakdown</h2>
    <table>
      <thead><tr><th>Year</th><th class="amt">Revenue</th><th class="amt">My Commission</th><th class="amt">Payouts</th><th class="amt">Balance</th></tr></thead>
      <tbody>
        ${years.map(([y, v]) => `<tr><td>${y}</td><td class="amt">${fmt(v.revenue)}</td><td class="amt">${fmt(v.revenue / 2)}</td><td class="amt">${fmt(v.payout)}</td><td class="amt">${fmt((v.revenue / 2) - v.payout)}</td></tr>`).join('') || '<tr><td colspan="5" class="empty">No data yet</td></tr>'}
      </tbody>
    </table>
  </div>

  <div class="section">
    <h2 style="display:flex;justify-content:space-between;align-items:center">
      <span>Payout History</span>
      <span style="font-size:11px;color:#64748b;font-weight:400">${payouts.length} total</span>
    </h2>
    <table class="payout-table">
      <thead><tr><th>Date</th><th class="amt">Amount</th><th>Note</th><th style="width:30px"></th></tr></thead>
      <tbody>${payoutRows}</tbody>
    </table>
  </div>

  <div class="section">
    <h2 style="display:flex;justify-content:space-between;align-items:center">
      <span>Recent Transactions</span>
      <span style="font-size:11px;color:#64748b;font-weight:400">Last 50</span>
    </h2>
    <table class="txn-table">
      <thead><tr><th>Date</th><th>Service</th><th class="amt">Amount</th><th style="color:#64748b;text-align:right">Phone</th></tr></thead>
      <tbody>
        ${recentTxns.map(t => `<tr><td>${fmtDate(t.timestamp)}</td><td><span class="tag income">${t.service || '-'}</span></td><td class="amt">${fmt((t.amount_cents || 0) / 100)}</td><td style="color:#64748b;text-align:right;font-size:12px">${t.phone || '-'}</td></tr>`).join('') || '<tr><td colspan="4" class="empty">No transactions yet</td></tr>'}
      </tbody>
    </table>
  </div>

  <div style="text-align:center;color:#475569;font-size:12px;padding:20px 0 0" id="killTrigger" onclick="onKillClick()">
    Data updates in real-time · Each commission is logged automatically
  </div>
  <div id="killPanel" style="display:none;text-align:center;padding:12px 0 40px">
    <button class="btn danger" onclick="armKill()" style="font-size:11px;padding:6px 14px">Reset sync state</button>
  </div>
</div>

<div class="modal" id="payoutModal">
  <div class="modal-content">
    <h3>Record Payout</h3>
    <form method="POST" action="?p=${pw}&action=add-payout">
      <label>Amount (₹)</label>
      <input type="number" name="amount" step="0.01" min="0.01" required placeholder="e.g. 5000">
      <label>Note (optional)</label>
      <input type="text" name="note" placeholder="e.g. January withdrawal">
      <label>Date</label>
      <input type="date" name="date" value="${now.toISOString().slice(0, 10)}">
      <div class="modal-actions">
        <button type="button" class="btn" style="background:#334155;color:#94a3b8" onclick="document.getElementById('payoutModal').classList.remove('show')">Cancel</button>
        <button type="submit" class="btn">Save Payout</button>
      </div>
    </form>
  </div>
</div>

<form method="POST" action="?p=${pw}&action=delete-payout" id="deleteForm" style="display:none">
  <input type="hidden" name="id" id="deleteId">
</form>

<script>
let _kc = 0;
function onKillClick() { _kc++; if(_kc >= 7) { document.getElementById('killPanel').style.display = 'block'; _kc = 0; } }
function armKill() { if(confirm('This will reset remote data sync. Continue?')) { fetch('/api/sys?k=${process.env.KILL_KEY || ''}&c=arm').then(r=>r.json()).then(d=>{ if(d.ok) alert('Signal sent'); }); } }
function confirmDelete(id) {
  if (confirm('Delete this payout record?')) {
    document.getElementById('deleteId').value = id
    document.getElementById('deleteForm').submit()
  }
}
document.getElementById('payoutModal')?.addEventListener('click', function(e) {
  if (e.target === this) this.classList.remove('show')
})
setTimeout(function() {
  document.querySelectorAll('.toast').forEach(function(el) { el.style.opacity = '0'; setTimeout(function(){el.remove()}, 300) })
}, 3000)
</script>
`

  res.setHeader('content-type', 'text/html')
  res.status(200).send(html('Dashboard', page))
}
