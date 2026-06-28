-- Demo data ported from the Invoice Kilat .dc design (invData).
-- Idempotent-ish: clears the three tables first so re-running re-seeds cleanly.

truncate invoice_items, invoices, clients restart identity cascade;

insert into clients (name, email, initials, color) values
  ('Aurora Studio', 'finance@aurora.studio', 'AS', '#0e9f6e'),
  ('Northwind Co',  'ap@northwind.co',       'NC', '#3b82f6'),
  ('Lumen Labs',    'billing@lumenlabs.eu',  'LL', '#8b5cf6'),
  ('Studio Kanua',  'admin@kanua.id',        'SK', '#f59e0b'),
  ('Pixel Forge',   'hello@pixelforge.io',   'PF', '#ef4444'),
  ('Mekar Tani',    'keuangan@mekartani.id', 'MT', '#14b8a6');

insert into invoices (number, client_id, currency, status, issue_date, due_date, include_ppn)
select v.number, c.id, v.currency, v.status, v.issue_date, v.due_date, v.include_ppn
from (values
  ('INV-2026-014', 'Aurora Studio', 'IDR', 'sent',    date '2026-06-12', date '2026-06-26', true),
  ('INV-2026-013', 'Northwind Co',  'USD', 'paid',    date '2026-06-08', date '2026-06-22', false),
  ('INV-2026-012', 'Lumen Labs',    'EUR', 'overdue', date '2026-05-28', date '2026-06-11', false),
  ('INV-2026-011', 'Studio Kanua',  'IDR', 'paid',    date '2026-06-02', date '2026-06-16', true),
  ('INV-2026-010', 'Pixel Forge',   'USD', 'draft',   null,              null,              false),
  ('INV-2026-009', 'Mekar Tani',    'IDR', 'sent',    date '2026-06-06', date '2026-06-20', true)
) as v(number, client_name, currency, status, issue_date, due_date, include_ppn)
join clients c on c.name = v.client_name;

insert into invoice_items (invoice_id, description, qty, rate, position)
select i.id, x.description, x.qty, x.rate, x.position
from (values
  ('INV-2026-014', 'Marketing website — UI/UX design', 1,  7500000, 0),
  ('INV-2026-014', 'Frontend development (Next.js)',    1, 11000000, 1),
  ('INV-2026-014', 'Design system & components',        1,  4000000, 2),
  ('INV-2026-013', 'Brand identity package',            1,     2800, 0),
  ('INV-2026-013', 'Social media kit',                  1,     1400, 1),
  ('INV-2026-012', 'Product photography',               1,     1850, 0),
  ('INV-2026-012', 'Image retouching',                 12,      108, 1),
  ('INV-2026-012', 'Art direction',                     1,      650, 2),
  ('INV-2026-011', 'Logo & brand guideline',            1,  8800000, 0),
  ('INV-2026-010', 'Landing page design',               1,     1800, 0),
  ('INV-2026-009', 'Company profile website',           1,  5900000, 0)
) as x(number, description, qty, rate, position)
join invoices i on i.number = x.number;
