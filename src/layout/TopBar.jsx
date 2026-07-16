import { NiceLogo, ChevronDown, HelpIcon, BellIcon } from '../components/icons.jsx';

export default function TopBar() {
  return (
    <div className="topbar">
      <div className="brand">
        <span className="brand-mark">
          <NiceLogo size={24} />
        </span>
        <div className="app-title">
          <span>Feedback Intelligence</span>
          <ChevronDown className="chev" />
        </div>
      </div>
      <div className="grow" />
      <div className="hdr-icon" title="Help">
        <HelpIcon />
      </div>
      <div className="hdr-icon" title="Notifications">
        <BellIcon />
        <span className="dot-badge">3</span>
      </div>
      <div className="hdr-avatar">
        <div className="ava">AM</div>
        <ChevronDown className="chev" />
      </div>
    </div>
  );
}
