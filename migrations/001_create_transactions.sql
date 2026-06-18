-- Run this in Supabase SQL Editor

CREATE TABLE transactions (
  id BIGSERIAL PRIMARY KEY,
  amount_cents INTEGER NOT NULL,
  amount_rupees NUMERIC(10,2) NOT NULL,
  service TEXT NOT NULL,
  phone TEXT,
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for faster queries
CREATE INDEX idx_transactions_timestamp ON transactions (timestamp DESC);

-- Row-level security (optional)
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
