import { TOPIC_OPTIONS, TEMPERAMENT_OPTIONS } from '../../../data/interactions.js';
import { Spinner } from '../../../components/icons.jsx';

function primaryLabel(status) {
  if (status === 'generating' || status === 'playing') return 'Stop';
  if (status === 'done' || status === 'error') return 'Regenerate';
  return 'Generate & play';
}

function statusInfo(state) {
  switch (state.status) {
    case 'generating':
      return { text: 'Generating transcript…', color: 'var(--color-fg-secondary)' };
    case 'playing':
      return {
        text: `Live · ${state.messages.length} turn${state.messages.length === 1 ? '' : 's'}`,
        color: 'var(--color-fg-secondary)',
      };
    case 'done':
      return { text: `Interaction complete · ${state.messages.length} turns`, color: 'var(--color-fg-success)' };
    case 'error':
      return { text: state.errorMsg, color: 'var(--color-fg-destructive)' };
    default:
      return { text: '', color: 'var(--color-fg-secondary)' };
  }
}

export default function SimulatorControls({ state, busy, onPrimary, setInteractionType, setTemperament }) {
  const status = statusInfo(state);

  return (
    <div className="sim-controls">
      <div className="sim-field">
        <label htmlFor="interaction-type">Interaction type</label>
        <select
          id="interaction-type"
          className="sim-select"
          value={state.interactionType}
          disabled={busy}
          onChange={(e) => setInteractionType(e.target.value)}
        >
          {TOPIC_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>

      <div className="sim-field">
        <label>Customer temperament</label>
        <div className="sim-seg-group">
          {TEMPERAMENT_OPTIONS.map((t) => (
            <div
              key={t.value}
              className={`sim-seg${state.temperament === t.value ? ' active' : ''}`}
              onClick={() => setTemperament(t.value)}
            >
              {t.label}
            </div>
          ))}
        </div>
      </div>

      <button className="btn primary" onClick={onPrimary} style={{ padding: '8px 16px' }}>
        <span>{primaryLabel(state.status)}</span>
      </button>

      <div className="sim-status-wrap">
        {state.status === 'generating' && <Spinner />}
        <span className="sim-status" style={{ color: status.color }}>
          {status.text}
        </span>
      </div>
    </div>
  );
}
