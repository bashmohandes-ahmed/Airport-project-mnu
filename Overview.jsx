

import { useEffect, useMemo, useState } from 'react';

import {
  Activity,
  ArrowUpRight,
  CalendarDays,
  Download,
  Plane,
  PlaneLanding,
  PlaneTakeoff,
  Users,
  UserRound,
  Wallet,
} from 'lucide-react';

import {
  demoFlights,
  demoPassengers,
  demoEmployees,
} from '../lib/data';

import {
  supabase,
  isSupabaseConfigured,
} from '../lib/supabase';

import StatCard from '../components/StatCard';
import DataTable from '../components/DataTable';

const statusClass = (status) =>
  `status-pill ${
    (status || 'Scheduled').toLowerCase().replaceAll(' ', '-')
  }`;

const formatTime = (value) =>
  value
    ? new Date(value).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      })
    : '—';

export default function Overview({ onNavigate, user }) {
  const [flights, setFlights] = useState(demoFlights);

  const [stats, setStats] = useState([
    {
      label: 'Total Flights',
      value: '05',
      change: 'Sample schedule',
      tone: 'neutral',
      icon: 'Plane',
    },
    {
      label: 'Passengers',
      value: String(demoPassengers.length).padStart(2, '0'),
      change: 'Sample records',
      tone: 'neutral',
      icon: 'Users',
    },
    {
      label: 'Aircraft',
      value: '03',
      change: 'Sample records',
      tone: 'neutral',
      icon: 'PlaneTakeoff',
    },
    {
      label: 'Employees',
      value: String(demoEmployees.length).padStart(2, '0'),
      change: 'Sample records',
      tone: 'neutral',
      icon: 'BriefcaseBusiness',
    },
  ]);

  const [counts, setCounts] = useState({
    departures: 0,
    arrivals: 0,
    tickets: 0,
  });

  const [loading, setLoading] = useState(false);

  const live = Boolean(isSupabaseConfigured && user);

  useEffect(() => {
    if (!live) return undefined;

    let mounted = true;

    async function loadDashboard() {
      setLoading(true);

      const [
        flightResult,
        passengerResult,
        aircraftResult,
        employeeResult,
        ticketResult,
        routeResult,
        airportResult,
        airlineResult,
        gateResult,
      ] = await Promise.all([
        supabase
          .from('flights')
          .select('*', { count: 'exact' })
          .order('departure_time', { ascending: true })
          .limit(300),

        supabase
          .from('passengers')
          .select('*', { count: 'exact', head: true }),

        supabase
          .from('aircraft')
          .select('*', { count: 'exact', head: true }),

        supabase
          .from('employees')
          .select('*', { count: 'exact', head: true }),

        supabase
          .from('tickets')
          .select('*', { count: 'exact', head: true }),

        supabase
          .from('routes')
          .select(
            'route_id, route_code, origin_airport_id, destination_airport_id'
          ),

        supabase
          .from('airports')
          .select('airport_id, name, iata_code, city'),

        supabase
          .from('airlines')
          .select('airline_id, name'),

        supabase
          .from('gates')
          .select('gate_id, gate_number'),
      ]);

      if (!mounted) return;

      const anyError = [
        flightResult,
        passengerResult,
        aircraftResult,
        employeeResult,
        ticketResult,
        routeResult,
        airportResult,
        airlineResult,
        gateResult,
      ].find((result) => result.error);

      if (anyError) {
        setLoading(false);
        return;
      }

      const routes = new Map(
        (routeResult.data || []).map((item) => [
          item.route_id,
          item,
        ])
      );

      const airports = new Map(
        (airportResult.data || []).map((item) => [
          item.airport_id,
          item,
        ])
      );

      const airlines = new Map(
        (airlineResult.data || []).map((item) => [
          item.airline_id,
          item.name,
        ])
      );

      const gates = new Map(
        (gateResult.data || []).map((item) => [
          item.gate_id,
          item.gate_number,
        ])
      );

      const aircraftIds = [
        ...new Set(
          (flightResult.data || [])
            .map((item) => item.aircraft_id)
            .filter(Boolean)
        ),
      ];

      const aircraftResultDetails = aircraftIds.length
        ? await supabase
            .from('aircraft')
            .select('aircraft_id, airline_id')
            .in('aircraft_id', aircraftIds)
        : { data: [], error: null };

      if (!mounted) return;

      if (aircraftResultDetails.error) {
        setLoading(false);
        return;
      }

      const aircraft = new Map(
        (aircraftResultDetails.data || []).map((item) => [
          item.aircraft_id,
          item,
        ])
      );

      const mappedFlights = (flightResult.data || []).map(
        (item) => {
          const route = routes.get(item.route_id);

          const destination = route
            ? airports.get(route.destination_airport_id)
            : null;

          const plane = aircraft.get(item.aircraft_id);

          return {
            id: item.flight_id,
            flight_number: item.flight_number,
            airline: airlines.get(plane?.airline_id) || '—',

            destination: destination
              ? `${destination.city || destination.name} (${destination.iata_code})`
              : '—',

            departure_time: formatTime(item.departure_time),
            arrival_time: formatTime(item.arrival_time),
            gate: gates.get(item.gate_id) || '—',
            status: item.status,
          };
        }
      );

      setFlights(mappedFlights);

      setStats([
        {
          label: 'Total Flights',
          value: String(
            flightResult.count ??
            (flightResult.data || []).length
          ),
          change: 'Current schedule',
          tone: 'neutral',
          icon: 'Plane',
        },
        {
          label: 'Passengers',
          value: String(passengerResult.count ?? 0),
          change: 'Registered profiles',
          tone: 'neutral',
          icon: 'Users',
        },
        {
          label: 'Aircraft',
          value: String(aircraftResult.count ?? 0),
          change: 'Registered fleet',
          tone: 'neutral',
          icon: 'PlaneTakeoff',
        },
        {
          label: 'Employees',
          value: String(employeeResult.count ?? 0),
          change: 'Airport workforce',
          tone: 'neutral',
          icon: 'BriefcaseBusiness',
        },
      ]);

      setCounts({
        departures: (flightResult.data || []).filter(
          (item) =>
            ['Departed', 'Delayed'].includes(item.status)
        ).length,

        arrivals: (flightResult.data || []).filter(
          (item) => item.status === 'Arrived'
        ).length,

        tickets: ticketResult.count ?? 0,
      });

      setLoading(false);
    }

    loadDashboard();

    return () => {
      mounted = false;
    };
  }, [live]);

  const columns = useMemo(
    () => [
      { key: 'flight_number', label: 'Flight' },
      { key: 'airline', label: 'Airline' },
      { key: 'destination', label: 'Destination' },
      { key: 'departure_time', label: 'Departure' },
      { key: 'arrival_time', label: 'Arrival' },
      { key: 'gate', label: 'Gate' },
      {
        key: 'status',
        label: 'Status',
        render: (value) => (
          <span className={statusClass(value)}>
            {value}
          </span>
        ),
      },
    ],
    []
  );

  function exportReport() {
    const headings = [
      'Flight Number',
      'Airline',
      'Destination',
      'Departure',
      'Arrival',
      'Gate',
      'Status',
    ];

    const lines = [
      headings,
      ...flights.map((flight) =>
        headings.map((heading) => {
          const key = {
            'Flight Number': 'flight_number',
            Airline: 'airline',
            Destination: 'destination',
            Departure: 'departure_time',
            Arrival: 'arrival_time',
            Gate: 'gate',
            Status: 'status',
          }[heading];

          return String(flight[key] ?? '').replaceAll('"', '""');
        })
      ),
    ].map((line) =>
      line.map((value) => `"${value}"`).join(',')
    );

    const blob = new Blob(
      [lines.join('\n')],
      { type: 'text/csv;charset=utf-8;' }
    );

    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');

    anchor.href = url;
    anchor.download = 'mansoura-airport-flight-report.csv';
    anchor.click();

    URL.revokeObjectURL(url);
  }

  return (
    <div className="page-content">
      <div className="welcome-row">
        <div>
          <p className="eyebrow">AIRPORT PERFORMANCE</p>

          <h2>
            Airport Overview
            <span className="heading-spark"> ✦</span>
          </h2>

          <p className="muted">
            Monitor flight activity, passenger records and
            airport resources.
          </p>
        </div>

        <button
          className="outline-button"
          onClick={exportReport}
        >
          <Download size={16} />
          Export flight report
        </button>
      </div>

      {!live && (
        <div className="info-banner">
          <span>Preview data</span>
          The figures below are sample records for layout
          preview, not live airport operations.
        </div>
      )}

      <div className="stats-grid">
        {stats.map((stat) => (
          <StatCard key={stat.label} stat={stat} />
        ))}
      </div>

      <div className="overview-grid">
        <section className="panel operations-panel">
          <div className="panel-heading">
            <div>
              <h3>Operations Snapshot</h3>
              <p>
                {live
                  ? 'Based on records in your Supabase database'
                  : 'Sample operational indicators'}
              </p>
            </div>

            <span className={`live-indicator ${
              live ? 'is-live' : ''
            }`}>
              <i />
              {live ? 'DATABASE' : 'PREVIEW'}
            </span>
          </div>

          <div className="operation-cards">
            <div className="operation-item">
              <div className="operation-icon departure">
                <PlaneTakeoff size={19} />
              </div>
              <div>
                <strong>
                  {live ? counts.departures : '02'}
                </strong>
                <span>Departures</span>
              </div>
            </div>

            <div className="operation-item">
              <div className="operation-icon arrival">
                <PlaneLanding size={19} />
              </div>
              <div>
                <strong>
                  {live ? counts.arrivals : '01'}
                </strong>
                <span>Arrivals</span>
              </div>
            </div>

            <div className="operation-item">
              <div className="operation-icon people">
                <Users size={19} />
              </div>
              <div>
                <strong>
                  {live ? counts.tickets : '12'}
                </strong>
                <span>Tickets issued</span>
              </div>
            </div>
          </div>

          <div className="insight-note">
            <Activity size={17} />
            <span>
              Use the management sections to maintain
              operational records and relationships.
            </span>
          </div>
        </section>

        <section className="panel quick-panel">
          <div className="panel-heading">
            <div>
              <h3>Quick Actions</h3>
              <p>Go directly to a workspace</p>
            </div>

            <span className="quick-panel-icon">
              <ArrowUpRight size={18} />
            </span>
          </div>

          <div className="quick-actions">
            <button onClick={() => onNavigate('Flights')}>
              <span className="quick-icon">
                <Plane size={17} />
              </span>
              <span>
                <strong>Flight Operations</strong>
                <small>
                  Schedules and gate assignments
                </small>
              </span>
              <ArrowUpRight size={15} />
            </button>

            <button onClick={() => onNavigate('Passengers')}>
              <span className="quick-icon">
                <UserRound size={17} />
              </span>
              <span>
                <strong>Passenger Directory</strong>
                <small>
                  Personal and passport details
                </small>
              </span>
              <ArrowUpRight size={15} />
            </button>

            <button onClick={() => onNavigate('Payments')}>
              <span className="quick-icon">
                <Wallet size={17} />
              </span>
              <span>
                <strong>Payment Records</strong>
                <small>
                  Booking payment history
                </small>
              </span>
              <ArrowUpRight size={15} />
            </button>
          </div>
        </section>
      </div>

      <section className="panel table-panel dashboard-table">
        <div className="panel-heading">
          <div>
            <h3>Flight Schedule</h3>
            <p>
              Recent and upcoming flights stored in the system
            </p>
          </div>

          <button
            className="text-action"
            onClick={() => onNavigate('Flights')}
          >
            View all flights
            <ArrowUpRight size={14} />
          </button>
        </div>

        <DataTable
          columns={columns}
          rows={flights.slice(0, 6)}
          emptyMessage="No flights have been added yet. Create a flight from Flight Operations."
        />
      </section>

      <div className="bottom-note">
        <CalendarDays size={15} />
        {loading
          ? 'Synchronizing dashboard...'
          : live
            ? 'Dashboard connected to Supabase.'
            : 'Preview mode is active. Configure Supabase to display live database records.'}
      </div>
    </div>
  );
}
