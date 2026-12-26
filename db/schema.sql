-- School Shaik CRM schema for Neon Postgres.
-- Run once in Neon Console > SQL Editor (or: psql "$DATABASE_URL" -f db/schema.sql).

CREATE TABLE IF NOT EXISTS leads (
  id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name        TEXT NOT NULL,
  company     TEXT,
  email       TEXT NOT NULL,
  whatsapp    TEXT,
  country     TEXT,
  service     TEXT,
  budget      TEXT,
  timeline    TEXT,
  message     TEXT,
  source      TEXT NOT NULL DEFAULT 'website'
              CHECK (source IN ('website', 'whatsapp', 'referral', 'other')),
  status      TEXT NOT NULL DEFAULT 'new'
              CHECK (status IN ('new', 'contacted', 'discovery', 'proposal', 'negotiation', 'won', 'lost')),
  owner       TEXT,
  next_follow_up DATE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS leads_status_idx ON leads (status);
CREATE INDEX IF NOT EXISTS leads_created_at_idx ON leads (created_at DESC);
CREATE INDEX IF NOT EXISTS leads_email_idx ON leads (email);

CREATE TABLE IF NOT EXISTS clients (
  id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name        TEXT NOT NULL,
  company     TEXT,
  email       TEXT,
  whatsapp    TEXT,
  country     TEXT,
  status      TEXT NOT NULL DEFAULT 'active'
              CHECK (status IN ('active', 'inactive')),
  notes       TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS contacts (
  id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  client_id   BIGINT REFERENCES clients (id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  role        TEXT,
  email       TEXT,
  whatsapp    TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS contacts_client_idx ON contacts (client_id);

CREATE TABLE IF NOT EXISTS projects (
  id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  client_id   BIGINT REFERENCES clients (id) ON DELETE SET NULL,
  lead_id     BIGINT REFERENCES leads (id) ON DELETE SET NULL,
  name        TEXT NOT NULL,
  service     TEXT,
  status      TEXT NOT NULL DEFAULT 'discovery'
              CHECK (status IN ('discovery', 'proposal', 'in_progress', 'review', 'delivered', 'support', 'cancelled')),
  budget      TEXT,
  start_date  DATE,
  target_date DATE,
  notes       TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS projects_status_idx ON projects (status);
CREATE INDEX IF NOT EXISTS projects_client_idx ON projects (client_id);

CREATE TABLE IF NOT EXISTS products (
  id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name        TEXT NOT NULL,
  tagline     TEXT,
  description TEXT,
  sector      TEXT,
  url         TEXT,
  published   BOOLEAN NOT NULL DEFAULT false,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS activities (
  id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  lead_id     BIGINT REFERENCES leads (id) ON DELETE CASCADE,
  client_id   BIGINT REFERENCES clients (id) ON DELETE CASCADE,
  project_id  BIGINT REFERENCES projects (id) ON DELETE CASCADE,
  type        TEXT NOT NULL DEFAULT 'note'
              CHECK (type IN ('note', 'call', 'email', 'whatsapp', 'meeting', 'proposal', 'follow_up')),
  summary     TEXT NOT NULL,
  due_date    DATE,
  done        BOOLEAN NOT NULL DEFAULT false,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS activities_lead_idx ON activities (lead_id);
CREATE INDEX IF NOT EXISTS activities_due_idx ON activities (due_date) WHERE NOT done;

-- Project delivery: contract/SOW, milestones, payments (see db/migration-project-delivery.sql)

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

-- Invoices: sent/paid invoice records with optional uploaded file (base64).
-- Created automatically server-side on first invoices query (ensureInvoiceSchema).
CREATE TABLE IF NOT EXISTS project_invoices (
  id             BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  client_id      BIGINT REFERENCES clients (id) ON DELETE SET NULL,
  project_id     BIGINT REFERENCES projects (id) ON DELETE SET NULL,
  invoice_number TEXT,
  title          TEXT NOT NULL,
  amount         NUMERIC(14,2) NOT NULL DEFAULT 0,
  currency       TEXT NOT NULL DEFAULT 'AED',
  status         TEXT NOT NULL DEFAULT 'draft'
                 CHECK (status IN ('draft','sent','paid','overdue','cancelled')),
  issued_date    DATE,
  due_date       DATE,
  paid_date      DATE,
  notes          TEXT,
  file_name      TEXT,
  file_type      TEXT,
  file_data      TEXT,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS project_invoices_status_idx ON project_invoices (status);
CREATE INDEX IF NOT EXISTS project_invoices_project_idx ON project_invoices (project_id);
CREATE INDEX IF NOT EXISTS project_invoices_client_idx ON project_invoices (client_id);
