create table if not exists contributions (
  id text primary key,
  entry jsonb not null,
  normalized_forms text[] not null,
  status text not null default 'pending',
  created_at timestamptz not null default now()
);

create index if not exists contributions_status_created_idx
  on contributions (status, created_at desc);
