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
