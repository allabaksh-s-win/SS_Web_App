-- School Shaik project delivery migration (timeline/milestones, payments, contract & SOW).
-- Idempotent: safe to run more than once. The app also applies this automatically
-- server-side on first project query (lib/crm.ts ensureDeliverySchema), so running
-- it manually in Neon SQL Editor is optional.

ALTER TABLE projects ADD COLUMN IF NOT EXISTS contract_status TEXT NOT NULL DEFAULT 'not_started'
  CHECK (contract_status IN ('not_started','draft','sent','signed'));
ALTER TABLE projects ADD COLUMN IF NOT EXISTS sow_status TEXT NOT NULL DEFAULT 'not_started'
  CHECK (sow_status IN ('not_started','draft','sent','signed'));
ALTER TABLE projects ADD COLUMN IF NOT EXISTS agreed_scope TEXT;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS deliverables TEXT;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS payment_terms TEXT;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS contract_url TEXT;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS sow_url TEXT;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS contract_signed_date DATE;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS sow_agreed_date DATE;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS total_amount NUMERIC(14,2);
ALTER TABLE projects ADD COLUMN IF NOT EXISTS currency TEXT NOT NULL DEFAULT 'USD';
ALTER TABLE projects ADD COLUMN IF NOT EXISTS progress_percent INT NOT NULL DEFAULT 0
  CHECK (progress_percent >= 0 AND progress_percent <= 100);

CREATE TABLE IF NOT EXISTS project_milestones (
  id           BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  project_id   BIGINT NOT NULL REFERENCES projects (id) ON DELETE CASCADE,
  title        TEXT NOT NULL,
  description  TEXT,
  due_date     DATE,
  status       TEXT NOT NULL DEFAULT 'pending'
               CHECK (status IN ('pending','in_progress','done','blocked')),
  sort_order   INT NOT NULL DEFAULT 0,
  completed_at TIMESTAMPTZ,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS project_milestones_project_idx
  ON project_milestones (project_id, sort_order, due_date);

CREATE TABLE IF NOT EXISTS project_payments (
  id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  project_id  BIGINT NOT NULL REFERENCES projects (id) ON DELETE CASCADE,
  label       TEXT NOT NULL,
  amount      NUMERIC(14,2) NOT NULL DEFAULT 0,
  currency    TEXT NOT NULL DEFAULT 'USD',
  due_date    DATE,
  status      TEXT NOT NULL DEFAULT 'pending'
              CHECK (status IN ('pending','invoiced','paid','overdue','cancelled')),
  paid_date   DATE,
  invoice_ref TEXT,
  notes       TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS project_payments_project_idx
  ON project_payments (project_id, due_date);
