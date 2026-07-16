import { NavLink } from 'react-router-dom';
import { OverviewIcon, SimulatorIcon, DashboardIcon, CampaignsIcon } from '../components/icons.jsx';

const NAV_ITEMS = [
  { to: '/overview', label: 'Overview', Icon: OverviewIcon },
  { to: '/simulator', label: 'Interaction Simulator', Icon: SimulatorIcon },
  { to: '/dashboard', label: 'Dashboard', Icon: DashboardIcon },
  { to: '/campaigns', label: 'Survey Campaigns', Icon: CampaignsIcon, badge: '4' },
];

export default function SideNav() {
  return (
    <nav className="nav">
      {NAV_ITEMS.map(({ to, label, Icon, badge }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
        >
          <span className="nav-ico">
            <Icon />
          </span>
          <span className="nav-label">{label}</span>
          {badge && <span className="nav-badge">{badge}</span>}
        </NavLink>
      ))}
    </nav>
  );
}
