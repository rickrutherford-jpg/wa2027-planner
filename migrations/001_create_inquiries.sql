create table if not exists inquiries (
  id uuid primary key,
  created_at timestamptz not null default now(),
  name text not null,
  email text not null,
  phone text,
  company text,
  household_income numeric not null,
  wa_source_share numeric not null,
  filing_status text not null,
  wa_source_income numeric not null,
  deduction numeric not null,
  taxable_income numeric not null,
  annual_tax numeric not null,
  five_year_tax numeric not null,
  checklist_ids text[] not null default '{}',
  summary text not null
);

create index if not exists inquiries_created_at_idx on inquiries (created_at desc);
