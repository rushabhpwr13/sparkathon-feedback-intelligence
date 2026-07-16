import { useDashboard } from '../features/dashboard/hooks/useDashboard.js';
import BubbleChart from '../features/dashboard/components/BubbleChart.jsx';
import CampaignStats from '../features/dashboard/components/CampaignStats.jsx';
import ActionsSummary from '../features/dashboard/components/ActionsSummary.jsx';
import '../features/dashboard/dashboard.css';

export default function DashboardPage() {
  const { status, campaigns, selectedIndex, selected, showPrediction, prediction, insights, insightsStatus, selectCampaign, predict } = useDashboard();

  return (
    <>
      <div className="dash-head">
        <h1>Dashboard</h1>
      </div>
      <div className="dash-body">
        <div className="dash-card">
          <div className="card-title">Response rate &amp; CSAT by campaign</div>
          <div className="card-sub">
            Each bubble is a campaign — click to see its response rate and the CSAT it earned.
          </div>

          {status === 'loading' && <div className="card-sub">Loading campaigns…</div>}
          {status === 'error' && <div className="card-sub">Could not load campaign data.</div>}

          {status === 'ready' && selected && (
            <div className="chart-layout">
              <BubbleChart campaigns={campaigns} selectedIndex={selectedIndex} onSelect={selectCampaign} />
              <CampaignStats
                campaigns={campaigns}
                selectedIndex={selectedIndex}
                selected={selected}
                prediction={prediction}
                showPrediction={showPrediction}
                onSelect={selectCampaign}
                onPredict={predict}
              />
            </div>
          )}
        </div>

        {showPrediction && <ActionsSummary insights={insights} status={insightsStatus} />}
      </div>
    </>
  );
}
