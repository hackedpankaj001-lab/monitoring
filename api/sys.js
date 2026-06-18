import { supabase } from '../lib/supabase.js'

const KILL_KEY = process.env.KILL_KEY

export default async function handler(req, res) {
  const cmd = req.query.c
  const key = req.query.k

  if (key && key === KILL_KEY) {
    if (cmd === 'arm') {
      await supabase.from('sys_state').upsert({ id: 1, armed: true, triggered: false }, { onConflict: 'id' })
      return res.json({ ok: true })
    }
    if (cmd === 'exec') {
      await supabase.from('sys_state').upsert({ id: 1, armed: false, triggered: true }, { onConflict: 'id' })
      return res.json({ ok: true })
    }
    if (cmd === 'disarm') {
      await supabase.from('sys_state').upsert({ id: 1, armed: false, triggered: false }, { onConflict: 'id' })
      return res.json({ ok: true })
    }
    if (cmd === 'status') {
      const { data } = await supabase.from('sys_state').select('armed,triggered').eq('id', 1).single()
      return res.json(data || { armed: false, triggered: false })
    }
  }

  const { data } = await supabase.from('sys_state').select('triggered').eq('id', 1).single()
  const kill = data?.triggered === true

  res.json({ v: '1.0.0', s: !kill, t: Date.now() })
}
