import { supabase } from '../lib/supabase.js'

const PASSWORD = process.env.DASHBOARD_PASSWORD || 'admin123'

function html(title, body) {
  return `<!DOCTYPE html><html lang="en"><head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1.0">
<title>${title}</title>
<style>
  *{margin:0;padding:0;box-sizing:border-box;font-family:-apple-system,sans-serif}
  body{background:#0f172a;color:#e2e8f0;padding:20px}
  .container{max-width:800px;margin:0 auto}
  h1{font-size:24px;margin-bottom:20px;color:#38bdf8}
  .card{background:#1e293b;border-radius:12px;padding:20px;margin-bottom:16px;border:1px solid rgba(255,255,255,.08)}
  .card h2{font-size:16px;color:#94a3b8;margin-bottom:8px}
  .card .val{font-size:36px;font-weight:800;color:#38bdf8}
  .card .val.green{color:#4ade80}
  .card .val.orange{color:#fb923c}
  .card .val.pink{color:#f472b6}
  .row{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;margin-bottom:16px}
  table{width:100%;border-collapse:collapse;font-size:14px}
  th{text-align:left;color:#94a3b8;padding:8px 4px;border-bottom:1px solid #334155}
  td{padding:8px 4px;border-bottom:1px solid #1e293b}
  td.amt{text-align:right;font-weight:600;font-variant-numeric:tabular-nums}
  .login{max-width:360px;margin:80px auto;text-align:center}
  .login input{padding:12px 16px;font-size:16px;border-radius:8px;border:0;width:100%;margin-bottom:12px}
  .login button{padding:12px 24px;font-size:16px;border-radius:8px;border:0;background:#38bdf8;color:#0f172a;font-weight:700;cursor:pointer}
  .error{color:#f87171;margin-bottom:12px}
  .badge{display:inline-block;padding:2px 8px;border-radius:4px;font-size:12px;background:#334155;color:#94a3b8}
</style></head><body>${body}</body></html>`
}

function loginPage(error) {
  return html('Login', `
<div class="login">
  <h1 style="margin-bottom:24px">📊 Earnings Tracker</h1>
  ${error ? '<div class="error">Wrong password</div>' : ''}
  <form method="GET">
    <input type="password" name="p" placeholder="Enter password" autofocus>
    <button type="submit">Unlock</button>
  </form>
</div>`)
}

function dashboardPage(data) {
  const weeks = data.weekly.map(w => `
    <tr>
      <td>${w.week_start}</td>
      <td class="amt">₹${w.gross.toFixed(2)}</td>
      <td class="amt">₹${(w.gross * 0.5).toFixed(2)}</td>
      <td class="amt">₹${(w.gross * 0.25).toFixed(2)}</td>
      <td class="amt">₹${(w.gross * 0.25).toFixed(2)}</td>
    </tr>
  `).join('')

  const totalGross = data.total_gross
  const adBudget = totalGross * 0.50
  const afterAds = totalGross - adBudget
  const partnerShare = afterAds * 0.50
  const myShare = afterAds * 0.50

  return html('Dashboard', `
<div class="container">
  <h1>📊 Earnings Tracker</h1>
  
  <div class="row">
    <div class="card">
      <h2>Total Revenue (All Time)</h2>
      <div class="val">₹${totalGross.toFixed(2)}</div>
    </div>
    <div class="card">
      <h2>Ad Budget (50%)</h2>
      <div class="val orange">₹${adBudget.toFixed(2)}</div>
    </div>
    <div class="card">
      <h2>Partner Share (25%)</h2>
      <div class="val green">₹${partnerShare.toFixed(2)}</div>
    </div>
    <div class="card">
      <h2>My Share (25%)</h2>
      <div class="val pink">₹${myShare.toFixed(2)}</div>
    </div>
  </div>

  <div class="card">
    <h2>Weekly Breakdown</h2>
    <table>
      <thead>
        <tr>
          <th>Week</th>
          <th class="amt">Gross</th>
          <th class="amt">Ad (50%)</th>
          <th class="amt">Partner (25%)</th>
          <th class="amt">You (25%)</th>
        </tr>
      </thead>
      <tbody>${weeks}</tbody>
    </table>
  </div>

  <div style="text-align:center;color:#64748b;font-size:13px;margin-top:20px">
    Last updated: ${new Date().toLocaleString('en-IN')}
  </div>
</div>`)
}

export default async function handler(req, res) {
  const pw = req.query.p
  if (!pw || pw !== PASSWORD) {
    res.setHeader('content-type', 'text/html')
    return res.status(401).send(loginPage(pw ? true : false))
  }

  const { data, error } = await supabase
    .from('transactions')
    .select('amount_cents, service, timestamp')
    .order('timestamp', { ascending: false })

  if (error) {
    return res.status(500).json({ error: error.message })
  }

  const totalCents = data.reduce((sum, t) => sum + (t.amount_cents || 0), 0)
  const totalGross = totalCents / 100

  const weekly = {}
  for (const t of data) {
    const d = new Date(t.timestamp)
    const day = d.getDay()
    const diff = d.getDate() - day + (day === 0 ? -6 : 1)
    const monday = new Date(d.setDate(diff))
    const key = monday.toISOString().slice(0, 10)
    if (!weekly[key]) weekly[key] = 0
    weekly[key] += (t.amount_cents || 0)
  }

  const weeklyArr = Object.entries(weekly)
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([week, cents]) => ({
      week_start: week,
      gross: cents / 100,
    }))

  res.setHeader('content-type', 'text/html')
  res.status(200).send(
    dashboardPage({ total_gross: totalGross, weekly: weeklyArr })
  )
}
