import { Outlet } from 'react-router-dom';
import TopBar from './TopBar.jsx';
import SideNav from './SideNav.jsx';
import '../styles/shell.css';

/** Suite shell: top bar + left rail + routed content. */
export default function AppShell() {
  return (
    <div className="shell">
      <TopBar />
      <div className="shell-body">
        <SideNav />
        <div className="shell-main">
          <div className="pane">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
}
