import { supabase } from '../lib/supabase.js'

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'GET only' })
  }

  const { amount, service, phone, ts } = req.query

  if (!amount || !service) {
    return res.status(400).json({ error: 'amount and service required' })
  }

  const cents = Math.round(parseFloat(amount) * 100)

  const { data, error } = await supabase
    .from('transactions')
    .insert([
      {
        amount_cents: cents,
        amount_rupees: parseFloat(amount),
        service,
        phone: phone || null,
        timestamp: ts
          ? new Date(parseInt(ts) * 1000).toISOString()
          : new Date().toISOString(),
      },
    ])
    .select()

  if (error) {
    console.error('Supabase insert error:', error)
    return res.status(500).json({ error: error.message })
  }

  res.status(200).json({ ok: true, id: data?.[0]?.id })
}
