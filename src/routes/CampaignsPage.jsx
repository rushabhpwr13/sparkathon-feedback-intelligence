import CampaignsTable from '../features/campaigns/CampaignsTable.jsx';
import '../features/campaigns/campaigns.css';

export default function CampaignsPage() {
  return (
    <>
      <div className="camp-head">
        <h1>Survey Campaigns</h1>
        <button className="btn primary" style={{ padding: '8px 16px' }}>
          New campaign
        </button>
      </div>
      <div className="camp-body">
        <CampaignsTable />
      </div>
    </>
  );
}
