-- RememberIt: accounts, categories, events and custom fields.
--
-- Every row carries the user_id of its owner, and Row Level Security lets
-- people reach only their own rows. Links between tables include user_id, so
-- an event can never point at somebody else's category.

-- Internal functions live here. The public API cannot call this schema.
create schema if not exists private;
revoke all on schema private from public;

create function private.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;


-- One row per account --------------------------------------------------------

create table public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  display_name text check (char_length(display_name) between 1 and 80),
  birth_date date check (birth_date >= date '1900-01-01' and isfinite(birth_date)),
  birthplace text check (char_length(birthplace) between 1 and 200),
  current_location text check (char_length(current_location) between 1 and 200),
  -- An IANA name such as Asia/Kolkata. It decides which day "today" is.
  time_zone text not null default 'UTC' check (char_length(time_zone) between 1 and 64),
  theme text not null default 'system' check (theme in ('system', 'light', 'dark')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);


-- Categories -----------------------------------------------------------------

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 60),
  -- Used inside sentences: "your first recorded trek".
  singular text not null check (char_length(btrim(singular)) between 1 and 60),
  description text check (char_length(description) <= 500),
  family text not null default 'custom' check (family in (
    'travel', 'education', 'health', 'relationships', 'entertainment',
    'lifestyle', 'achievements', 'milestones', 'hobbies', 'everyday', 'custom'
  )),
  icon text not null default 'shapes' check (char_length(icon) between 1 and 40),
  color text not null default 'gold' check (color in (
    'gold', 'rose', 'sage', 'lavender', 'clay', 'slate'
  )),
  is_pinned boolean not null default false,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id)
);

create unique index categories_one_name_per_person
  on public.categories (user_id, lower(btrim(name)));


-- Events ---------------------------------------------------------------------

create table public.events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  category_id uuid not null,
  title text not null check (char_length(btrim(title)) between 1 and 200),
  description text check (char_length(description) <= 5000),
  location text check (char_length(location) between 1 and 200),
  tags text[] not null default '{}' check (
    cardinality(tags) <= 20 and array_position(tags, null) is null
  ),
  interest smallint check (interest between 1 and 5),

  -- Calendar dates with no clock time, so they cannot shift between time zones.
  date_kind text not null check (date_kind in ('single', 'range', 'ongoing')),
  start_date date not null check (isfinite(start_date)),
  start_precision text not null default 'day'
    check (start_precision in ('day', 'month', 'year')),
  end_date date check (isfinite(end_date)),
  end_precision text check (end_precision in ('day', 'month', 'year')),

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  unique (id, user_id),

  -- A category that still has events cannot be deleted. The check waits until
  -- the end of the transaction so that deleting an account can remove both.
  constraint events_category_belongs_to_owner
    foreign key (category_id, user_id) references public.categories (id, user_id)
    deferrable initially deferred,

  -- Only a range has an end, and it always has one.
  constraint events_end_matches_kind check (
    (date_kind = 'range') = (end_date is not null)
    and (end_date is null) = (end_precision is null)
  ),
  constraint events_end_not_before_start check (end_date >= start_date),

  -- "March 2019" is stored from its first day, and as an end, to its last day.
  constraint events_start_is_first_day check (
    start_precision = 'day'
    or (start_precision = 'month' and extract(day from start_date) = 1)
    or (start_precision = 'year' and extract(doy from start_date) = 1)
  ),
  constraint events_end_is_last_day check (
    end_precision = 'day'
    or (end_precision = 'month' and extract(day from end_date + 1) = 1)
    or (end_precision = 'year' and extract(doy from end_date + 1) = 1)
  )
);

create index events_by_date on public.events (user_id, start_date);
create index events_by_category on public.events (category_id, user_id);


-- Custom fields --------------------------------------------------------------

create table public.field_definitions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  category_id uuid not null,
  label text not null check (char_length(btrim(label)) between 1 and 60),
  data_type text not null check (data_type in ('text', 'number', 'date', 'choice', 'checkbox')),
  unit text check (char_length(unit) between 1 and 20),
  -- The answers a dropdown offers. Other field types have none.
  options text[] not null default '{}',
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id, data_type),
  foreign key (category_id, user_id)
    references public.categories (id, user_id) on delete cascade,
  constraint field_options_only_for_choice check (
    case when data_type = 'choice'
      then cardinality(options) between 1 and 100 and array_position(options, null) is null
      else cardinality(options) = 0
    end
  )
);

create unique index field_definitions_one_label_per_category
  on public.field_definitions (category_id, lower(btrim(label)));
create index field_definitions_by_owner on public.field_definitions (user_id);

create table public.field_values (
  event_id uuid not null,
  field_id uuid not null,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  -- Repeated from the definition so the database can check the answer's type.
  data_type text not null,
  value_text text check (char_length(value_text) between 1 and 1000),
  value_number numeric check (value_number not in ('NaN', 'Infinity', '-Infinity')),
  value_date date check (isfinite(value_date)),
  value_boolean boolean,
  primary key (event_id, field_id),
  foreign key (event_id, user_id)
    references public.events (id, user_id) on delete cascade,
  foreign key (field_id, user_id, data_type)
    references public.field_definitions (id, user_id, data_type) on delete cascade,
  constraint field_values_match_type check (
    num_nonnulls(value_text, value_number, value_date, value_boolean) = 1
    and case data_type
      when 'number' then value_number is not null
      when 'date' then value_date is not null
      when 'checkbox' then value_boolean is not null
      else value_text is not null
    end
  )
);

create index field_values_by_field on public.field_values (field_id, user_id, data_type);
create index field_values_by_owner on public.field_values (user_id);


-- Keep updated_at honest -----------------------------------------------------

create trigger touch before update on public.profiles
  for each row execute function private.touch_updated_at();
create trigger touch before update on public.categories
  for each row execute function private.touch_updated_at();
create trigger touch before update on public.events
  for each row execute function private.touch_updated_at();
create trigger touch before update on public.field_definitions
  for each row execute function private.touch_updated_at();


-- Privacy --------------------------------------------------------------------
-- Two locks. Grants decide which tables the app may touch at all, and Row Level
-- Security decides which rows. Signed-out visitors (anon) get neither.

revoke all on
  public.profiles, public.categories, public.events,
  public.field_definitions, public.field_values
from anon, authenticated;

-- Profiles are created and removed together with the account.
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on
  public.categories, public.events, public.field_definitions, public.field_values
to authenticated;

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.events enable row level security;
alter table public.field_definitions enable row level security;
alter table public.field_values enable row level security;

create policy "Only the owner" on public.profiles for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Only the owner" on public.categories for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Only the owner" on public.events for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Only the owner" on public.field_definitions for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Only the owner" on public.field_values for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);


-- New accounts ---------------------------------------------------------------

create function private.set_up_new_account() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (user_id) values (new.id);

  insert into public.categories (user_id, name, singular, family, icon, color) values
    (new.id, 'Flights', 'flight', 'travel', 'plane', 'slate'),
    (new.id, 'Trips', 'trip', 'travel', 'map', 'rose'),
    (new.id, 'Treks', 'trek', 'travel', 'mountain', 'sage'),
    (new.id, 'Exams', 'exam', 'education', 'pencil', 'clay'),
    (new.id, 'Birthdays', 'birthday', 'relationships', 'cake', 'rose'),
    (new.id, 'Concerts', 'concert', 'entertainment', 'music', 'lavender'),
    (new.id, 'Books', 'book', 'entertainment', 'book', 'gold'),
    (new.id, 'Achievements', 'achievement', 'achievements', 'trophy', 'gold'),
    (new.id, 'Milestones', 'milestone', 'milestones', 'flag', 'clay'),
    (new.id, 'Hobbies', 'hobby', 'hobbies', 'sparkles', 'lavender');

  return new;
end;
$$;

revoke all on function private.set_up_new_account() from public;
revoke all on function private.touch_updated_at() from public;

create trigger set_up_new_account after insert on auth.users
  for each row execute function private.set_up_new_account();
