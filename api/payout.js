import { supabase } from '../lib/supabase.js'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'POST only' })
  }

  const { amount, note, date } = req.body || {}

  if (!amount || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
    return res.status(400).json({ error: 'valid amount required' })
  }

  const { data, error } = await supabase
    .from('payouts')
    .insert([{
      amount_rupees: parseFloat(amount),
      note: note || '',
      payout_date: date ? new Date(date).toISOString() : new Date().toISOString(),
    }])
    .select()

  if (error) {
    console.error('Supabase insert error:', error)
    return res.status(500).json({ error: error.message })
  }

  res.status(200).json({ ok: true, id: data?.[0]?.id })
}
