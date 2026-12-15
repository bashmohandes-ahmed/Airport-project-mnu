-- Mansoura Airport Management System - PostgreSQL / Supabase
-- Run this on a NEW/EMPTY project, or compare carefully before applying to an existing DB.
create extension if not exists pgcrypto;

create table if not exists public.airports (
  airport_id uuid primary key default gen_random_uuid(),
  name text not null, iata_code text not null unique check (char_length(iata_code)=3),
  city text not null, country text not null, created_at timestamptz not null default now()
);
create table if not exists public.terminals (
  terminal_id uuid primary key default gen_random_uuid(),
  airport_id uuid not null references public.airports(airport_id) on delete cascade,
  terminal_name text not null, terminal_code text not null unique, created_at timestamptz not null default now()
);
create table if not exists public.gates (
  gate_id uuid primary key default gen_random_uuid(),
  terminal_id uuid not null references public.terminals(terminal_id) on delete cascade,
  gate_number text not null unique, gate_type text not null check (gate_type in ('Domestic','International','Remote')),
  status text not null default 'Available' check (status in ('Available','Occupied','Maintenance')),
  created_at timestamptz not null default now()
);
create table if not exists public.airlines (
  airline_id uuid primary key default gen_random_uuid(),
  name text not null unique, iata_code text not null unique, created_at timestamptz not null default now()
);
create table if not exists public.aircraft_models (
  aircraft_model_id uuid primary key default gen_random_uuid(),
  manufacturer text not null, model_name text not null, capacity integer not null check (capacity > 0),
  created_at timestamptz not null default now(), unique(manufacturer, model_name)
);
create table if not exists public.aircraft (
  aircraft_id uuid primary key default gen_random_uuid(),
  registration_number text not null unique,
  airline_id uuid not null references public.airlines(airline_id),
  aircraft_model_id uuid not null references public.aircraft_models(aircraft_model_id),
  status text not null default 'Available' check (status in ('Available','In Service','Maintenance','Retired')),
  created_at timestamptz not null default now()
);
create table if not exists public.routes (
  route_id uuid primary key default gen_random_uuid(),
  route_code text not null unique,
  origin_airport_id uuid not null references public.airports(airport_id),
  destination_airport_id uuid not null references public.airports(airport_id),
  distance_km numeric(9,2) check (distance_km > 0),
  created_at timestamptz not null default now(),
  check (origin_airport_id <> destination_airport_id)
);
create table if not exists public.flights (
  flight_id uuid primary key default gen_random_uuid(),
  flight_number text not null unique,
  route_id uuid not null references public.routes(route_id),
  aircraft_id uuid not null references public.aircraft(aircraft_id),
  gate_id uuid not null references public.gates(gate_id),
  departure_time timestamptz not null, arrival_time timestamptz not null,
  status text not null default 'Scheduled' check (status in ('Scheduled','Boarding','Departed','Arrived','Delayed','Cancelled')),
  created_at timestamptz not null default now(), check (arrival_time > departure_time)
);
create table if not exists public.passengers (
  passenger_id uuid primary key default gen_random_uuid(),
  full_name text not null, passport_number text not null unique,
  nationality text not null, email text, phone text, created_at timestamptz not null default now()
);
create table if not exists public.bookings (
  booking_id uuid primary key default gen_random_uuid(),
  booking_reference text not null unique,
  passenger_id uuid not null references public.passengers(passenger_id),
  booking_date date not null default current_date,
  status text not null default 'Pending' check (status in ('Pending','Confirmed','Cancelled')),
  created_at timestamptz not null default now()
);
create table if not exists public.tickets (
  ticket_id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(booking_id) on delete cascade,
  flight_id uuid not null references public.flights(flight_id),
  seat_number text not null, travel_class text not null check (travel_class in ('Economy','Premium Economy','Business','First')),
  price numeric(10,2) not null check (price >= 0), created_at timestamptz not null default now(),
  unique(flight_id, seat_number)
);
create table if not exists public.baggage (
  baggage_id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references public.tickets(ticket_id) on delete cascade,
  weight_kg numeric(6,2) not null check (weight_kg > 0),
  status text not null default 'Checked In' check (status in ('Checked In','Loaded','In Transit','Delivered','Delayed','Lost')),
  created_at timestamptz not null default now()
);
create table if not exists public.payments (
  payment_id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(booking_id),
  amount numeric(10,2) not null check (amount >= 0),
  payment_method text not null check (payment_method in ('Cash','Credit Card','Debit Card','Bank Transfer','Digital Wallet')),
  payment_date timestamptz default now(),
  payment_status text not null default 'Pending' check (payment_status in ('Pending','Paid','Failed','Refunded')),
  created_at timestamptz not null default now()
);
create table if not exists public.employees (
  employee_id uuid primary key default gen_random_uuid(),
  airport_id uuid not null references public.airports(airport_id),
  full_name text not null, job_title text not null, hire_date date not null,
  salary numeric(10,2) not null check (salary >= 0), email text unique,
  created_at timestamptz not null default now()
);
create table if not exists public.crew_assignments (
  crew_assignment_id uuid primary key default gen_random_uuid(),
  flight_id uuid not null references public.flights(flight_id) on delete cascade,
  employee_id uuid not null references public.employees(employee_id),
  crew_role text not null, created_at timestamptz not null default now(),
  unique(flight_id, employee_id)
);

create index if not exists idx_terminals_airport on public.terminals(airport_id);
create index if not exists idx_gates_terminal on public.gates(terminal_id);
create index if not exists idx_aircraft_airline on public.aircraft(airline_id);
create index if not exists idx_routes_origin on public.routes(origin_airport_id);
create index if not exists idx_routes_destination on public.routes(destination_airport_id);
create index if not exists idx_flights_departure on public.flights(departure_time);
create index if not exists idx_bookings_passenger on public.bookings(passenger_id);
create index if not exists idx_tickets_flight on public.tickets(flight_id);

-- Only authenticated staff accounts can read/write operational and passenger records.
do $$
declare t text;
begin
  foreach t in array array['airports','terminals','gates','airlines','aircraft_models','aircraft','routes','flights','passengers','bookings','tickets','baggage','payments','employees','crew_assignments']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "Authenticated staff full access" on public.%I', t);
    execute format('create policy "Authenticated staff full access" on public.%I for all to authenticated using (true) with check (true)', t);
  end loop;
end $$;
