

import {
  Activity,
  Armchair,
  Banknote,
  BriefcaseBusiness,
  Building2,
  ClipboardList,
  LayoutDashboard,
  Luggage,
  Plane,
  PlaneTakeoff,
  RadioTower,
  Route,
  Settings,
  Ticket,
  Users,
  X,
} from 'lucide-react';

const groups = [
  {
    title: 'WORKSPACE',
    items: [
      { id: 'Overview', label: 'Overview', icon: LayoutDashboard },
      { id: 'Flights', label: 'Flight Operations', icon: Plane },
      { id: 'Bookings', label: 'Bookings', icon: ClipboardList },
      { id: 'Tickets', label: 'Tickets', icon: Ticket },
      { id: 'Passengers', label: 'Passengers', icon: Users },
    ],
  },
  {
    title: 'AIRPORT INFRASTRUCTURE',
    items: [
      { id: 'Airports', label: 'Airports', icon: Building2 },
      { id: 'Terminals', label: 'Terminals', icon: Building2 },
      { id: 'Gates', label: 'Gates', icon: Armchair },
      { id: 'Routes', label: 'Routes', icon: Route },
    ],
  },
  {
    title: 'FLEET & PARTNERS',
    items: [
      { id: 'Airlines', label: 'Airlines', icon: RadioTower },
      {
        id: 'Aircraft Models',
        label: 'Aircraft Models',
        icon: PlaneTakeoff,
      },
      {
        id: 'Aircraft',
        label: 'Aircraft',
        icon: PlaneTakeoff,
      },
    ],
  },
  {
    title: 'PEOPLE & FINANCE',
    items: [
      {
        id: 'Employees',
        label: 'Employees',
        icon: BriefcaseBusiness,
      },
      {
        id: 'Crew Assignments',
        label: 'Crew Assignments',
        icon: Users,
      },
      { id: 'Baggage', label: 'Baggage', icon: Luggage },
      { id: 'Payments', label: 'Payments', icon: Banknote },
    ],
  },
];

export default function Sidebar({
  active,
  onNavigate,
  onClose,
}) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark">
          <PlaneTakeoff size={22} />
        </div>

        <div className="brand-name">
          <strong>MANSOURA</strong>
          <span>AIRPORT MANAGEMENT</span>
        </div>

        {onClose && (
          <button
            className="sidebar-close"
            onClick={onClose}
            aria-label="Close menu"
          >
            <X size={18} />
          </button>
        )}
      </div>

      <div className="workspace-tag">
        <span className="workspace-pulse" />
        OPERATIONS WORKSPACE
      </div>

      <nav className="sidebar-nav">
        {groups.map((group) => (
          <div className="nav-group" key={group.title}>
            <p>{group.title}</p>

            {group.items.map((item) => {
              const Icon = item.icon;

              return (
                <button
                  key={item.id}
                  className={`nav-link ${
                    active === item.id ? 'active' : ''
                  }`}
                  onClick={() => onNavigate(item.id)}
                >
                  <Icon size={17} strokeWidth={1.8} />
                  <span>{item.label}</span>

                  {active === item.id && (
                    <i className="active-indicator" />
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <button
          className={`nav-link settings-link ${
            active === 'Settings' ? 'active' : ''
          }`}
          onClick={() => onNavigate('Settings')}
        >
          <Settings size={17} />
          <span>Settings & Setup</span>
        </button>

        <div className="support-card">
          <div className="support-card-top">
            <Activity size={16} />
            <span>PLATFORM STATUS</span>
          </div>
          <strong>Operations Center</strong>
          <div className="support-status">
            <i /> System ready
          </div>
        </div>

        <div className="sidebar-footer">
          <span className="footer-logo">MA</span>
          <div>
            <strong>Mansoura Airport</strong>
            <span>Management Portal</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
