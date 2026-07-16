import { PredictIcon } from '../../../components/icons.jsx';

export default function PredictionCard({ onPredict }) {
  return (
    <div className="predict-section">
      <button
        className="btn primary"
        onClick={onPredict}
        style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, padding: '9px 12px' }}
      >
        <PredictIcon />
        <span>Predict CSAT for Campaign</span>
      </button>
    </div>
  );
}
