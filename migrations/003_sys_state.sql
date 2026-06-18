-- Run this in Supabase SQL Editor

CREATE TABLE IF NOT EXISTS sys_state (
  id INTEGER PRIMARY KEY DEFAULT 1,
  armed BOOLEAN DEFAULT false,
  triggered BOOLEAN DEFAULT false,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE sys_state ENABLE ROW LEVEL SECURITY;

INSERT INTO sys_state (id, armed, triggered) VALUES (1, false, false)
ON CONFLICT (id) DO NOTHING;
