import { CAMPAIGN_ROWS } from '../../data/campaigns.js';

export default function CampaignsTable() {
  return (
    <div className="camp-table">
      <div className="camp-row header">
        <span>Campaign</span>
        <span>Channel</span>
        <span>Responses</span>
        <span>Status</span>
      </div>
      {CAMPAIGN_ROWS.map((c) => (
        <div key={c.name} className="camp-row">
          <span className="camp-name">{c.name}</span>
          <span className="camp-cell">{c.channel}</span>
          <span className="camp-cell">{c.responses}</span>
          <span>
            <span className={`camp-badge ${c.status.toLowerCase()}`}>{c.status}</span>
          </span>
        </div>
      ))}
    </div>
  );
}
