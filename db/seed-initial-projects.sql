-- Initial School Shaik clients/projects (names, status and progress only).
-- PRIVACY: no financial amounts or payment records live in this public
-- codebase. Enter amounts/payments privately in the admin CRM afterwards.
-- EASIER: after deploying, sign in at /admin and click "Import initial projects"
-- on the dashboard once. That does exactly this, idempotently.
-- This SQL is the manual equivalent (Neon Console > SQL Editor). It is
-- idempotent-ish: clients/projects are matched by name (case-insensitive),
-- so re-running does not create duplicates. Requires db/schema.sql first
-- (including the project-delivery columns/tables).

-- Clients ---------------------------------------------------------------
INSERT INTO clients (name, company, status, notes)
SELECT v.name, v.name, 'active', v.notes
FROM (VALUES
  ('SkoolSy', 'Own product of School Shaik Private Limited.'),
  ('Taqaddum Assessments', 'Arabic assessment platform client. On support.'),
  ('Book Any Boat', 'Project delivered.'),
  ('EngineersHive', 'Core part built and delivered.'),
  ('AES App', 'In progress.'),
  ('GBS', 'Content development delivered.')
) AS v(name, notes)
WHERE NOT EXISTS (
  SELECT 1 FROM clients c
  WHERE lower(c.name) = lower(v.name) OR lower(c.company) = lower(v.name)
);

-- Projects (total_amount left NULL; set privately in the admin CRM) -----
INSERT INTO projects (client_id, name, service, status, budget, notes,
                      total_amount, currency, progress_percent, payment_terms)
SELECT c.id, v.project, v.service, v.status, NULL::text, v.notes,
       NULL::numeric, 'AED', v.progress, NULL::text
FROM (VALUES
  ('SkoolSy', 'SkoolSy', 'Own product', 'in_progress',
   'Our own product. 75% completed, in progress.', 75),
  ('Taqaddum Assessments', 'Taqaddum Assessments', 'Assessment platform', 'support',
   '100% completed. Now on support — supporting the client with any requests.', 100),
  ('Book Any Boat', 'Book Any Boat', 'Web / SaaS', 'delivered',
   'Project delivered.', 100),
  ('EngineersHive', 'EngineersHive', 'Web / SaaS', 'delivered',
   'Core part built and delivered.', 100),
  ('AES App', 'AES App', 'Mobile app', 'in_progress',
   '60% completed, in progress.', 60),
  ('GBS', 'GBS Content Development', 'Content development', 'delivered',
   'Content development delivered.', 100)
) AS v(client, project, service, status, notes, progress)
JOIN clients c ON lower(c.name) = lower(v.client) OR lower(c.company) = lower(v.client)
WHERE NOT EXISTS (
  SELECT 1 FROM projects p WHERE lower(p.name) = lower(v.project)
);
