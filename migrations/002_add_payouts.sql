-- Run this in Supabase SQL Editor after 001

CREATE TABLE payouts (
  id BIGSERIAL PRIMARY KEY,
  amount_rupees NUMERIC(10,2) NOT NULL,
  note TEXT DEFAULT '',
  payout_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_payouts_date ON payouts (payout_date DESC);

ALTER TABLE payouts ENABLE ROW LEVEL SECURITY;
