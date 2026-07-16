import PredictionCard from './PredictionCard.jsx';

export default function CampaignStats({ campaigns, selectedIndex, selected, prediction, showPrediction, onSelect, onPredict }) {
  return (
    <div className="stats-panel">
      <div className="stats-selected" style={{ borderLeft: `3px solid ${selected.color}` }}>
        <span className="eyebrow">Selected campaign</span>
        <div className="name">{selected.name}</div>
      </div>

      <div className="stats-metrics">
        <div className="stats-metric rate">
          <div className="value">{selected.rate}%</div>
          <div className="label">Response rate</div>
        </div>
        <div className="stats-metric csat">
          <div className="value">{selected.csat.toFixed(1)}</div>
          <div className="label">CSAT</div>
        </div>
      </div>

      <div className="stats-counts">
        <div className="stats-count">
          <div className="value">{selected.total}</div>
          <div className="label">Total interactions</div>
        </div>
        <div className="stats-count">
          <div className="value">{selected.responses}</div>
          <div className="label">Responses collected</div>
        </div>
      </div>

      <PredictionCard selected={selected} prediction={prediction} show={showPrediction} onPredict={onPredict} />

      <div className="legend">
        {campaigns.map((c, i) => (
          <div
            key={c.name}
            className={`legend-item${selectedIndex === i ? ' active' : ''}`}
            onClick={() => onSelect(i)}
          >
            <span className="swatch" style={{ background: c.color }} />
            <span className="lname">{c.name}</span>
            <span className="lcsat">{c.csat.toFixed(1)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
