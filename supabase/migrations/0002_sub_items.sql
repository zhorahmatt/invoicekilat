-- Sub-items: a line item can nest priced sub-items scoped under it.
-- parent_id null = top-level line; non-null = sub-item of that line.
-- Both levels carry qty/rate and count toward the subtotal (independent pricing).

alter table invoice_items
  add column if not exists parent_id uuid references invoice_items(id) on delete cascade;

create index if not exists idx_items_parent on invoice_items(parent_id);
