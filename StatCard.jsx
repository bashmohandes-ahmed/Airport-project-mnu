

import {
  Plane,
  Users,
  PlaneTakeoff,
  Activity,
  BriefcaseBusiness,
  ArrowUpRight,
} from 'lucide-react';

const icons = {
  Plane,
  Users,
  PlaneTakeoff,
  Activity,
  BriefcaseBusiness,
};

export default function StatCard({ stat }) {
  const Icon = icons[stat.icon] || Activity;

  return (
    <div className="stat-card">
      <div className="stat-top">
        <span>{stat.label}</span>
        <div className="stat-icon">
          <Icon size={19} />
        </div>
      </div>

      <div className="stat-value">{stat.value}</div>

      <div className={`stat-change ${stat.tone}`}>
        <ArrowUpRight size={14} />
        <span>{stat.change}</span>
      </div>
    </div>
  );
}
