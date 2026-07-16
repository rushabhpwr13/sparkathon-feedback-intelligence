import { useState } from 'react';

const PRIORITY_STYLE = {
  high: { label: 'High', color: '#D64C3E', bg: 'rgba(214,76,62,0.09)' },
  medium: { label: 'Medium', color: '#E08600', bg: 'rgba(224,134,0,0.10)' },
  low: { label: 'Low', color: '#1F8A5B', bg: 'var(--lyra-green-50)' },
};

function priorityStyle(priority) {
  return PRIORITY_STYLE[String(priority || '').toLowerCase()] || {
    label: priority || '—',
    color: '#8B98A5',
    bg: 'var(--lyra-slate-100)',
  };
}

/** "1.5" / "-2.5" → formatted, or null when the value is missing. */
function fmt(v) {
  return v == null || Number.isNaN(Number(v)) ? null : Number(v).toFixed(2);
}

function directionStyle(direction) {
  const d = String(direction || '').toLowerCase();
  if (d === 'over-predicted') return { color: '#D64C3E', bg: 'rgba(214,76,62,0.09)' };
  if (d === 'under-predicted') return { color: '#1F8A5B', bg: 'var(--lyra-green-50)' };
  return { color: '#8B98A5', bg: 'var(--lyra-slate-100)' };
}

const SEGMENT_DESC = {
  respondents:
    'Customers who submitted a survey, so we have their real CSAT. Comparing predicted vs actual scores shows where the model over- or under-estimated and which topics dragged satisfaction down.',
  nonRespondents:
    'Customers who never left feedback, so no actual CSAT exists. Predicted CSAT is used to surface likely dissatisfaction that would otherwise go unheard.',
};

function SegmentView({ segment }) {
  const actions = Array.isArray(segment?.actions) ? segment.actions : [];
  const avgActual = fmt(segment?.avgActualCsat);

  return (
    <>
      <div className="insight-kpis">
        <div className="insight-kpi">
          <div className="value">{fmt(segment?.avgPredictedCsat) ?? '—'}</div>
          <div className="label">Avg predicted CSAT</div>
        </div>
        <div className="insight-kpi">
          <div className="value">{avgActual ?? '—'}</div>
          <div className="label">Avg actual CSAT</div>
        </div>
        <div className="insight-kpi">
          <div className="value">{segment?.totalInteractions ?? 0}</div>
          <div className="label">Interactions</div>
        </div>
      </div>

      {actions.length === 0 ? (
        <div className="card-sub" style={{ marginBottom: 0 }}>No recommended actions available.</div>
      ) : (
        <div className="insight-actions">
          {actions.map((a) => {
            const p = priorityStyle(a.priority);
            const predicted = fmt(a.predictedCsat);
            const actual = fmt(a.actualCsat);
            const residual = fmt(a.residual);
            const dir = directionStyle(a.direction);
            return (
              <div key={a.rank ?? a.topic} className="insight-action" style={{ borderLeft: `3px solid ${p.color}` }}>
                <div className="insight-action-head">
                  <span className="insight-rank">#{a.rank}</span>
                  <span className="insight-topic">{a.topic}</span>
                  <span className="insight-priority" style={{ color: p.color, background: p.bg }}>
                    {p.label}
                  </span>
                </div>

                <div className="insight-metrics">
                  {predicted != null && (
                    <span className="insight-metric">
                      <strong>{predicted}</strong> predicted
                    </span>
                  )}
                  {actual != null && (
                    <span className="insight-metric">
                      <strong>{actual}</strong> actual
                    </span>
                  )}
                  <span className="insight-metric">
                    <strong>{a.chats ?? 0}</strong> chats
                  </span>
                  {residual != null && a.direction && (
                    <span className="insight-tag" style={{ color: dir.color, background: dir.bg }}>
                      {residual} · {a.direction}
                    </span>
                  )}
                </div>

                <div className="insight-what">{a.what}</div>
                <div className="insight-why">{a.why}</div>
                {a.reason && (
                  <div className="insight-gap">
                    <span className="insight-gap-label">Reason</span> {a.reason}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}

export default function ActionsSummary({ insights, status }) {
  const [segmentKey, setSegmentKey] = useState('respondents');

  if (status === 'loading') {
    return (
      <div className="dash-card">
        <div className="card-title">Prediction Summary and Recommendations</div>
        <div className="card-sub">Loading insights…</div>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="dash-card">
        <div className="card-title">Prediction Summary and Recommendations</div>
        <div className="card-sub">Could not load insights.</div>
      </div>
    );
  }

  const respondents = insights?.respondents ?? null;
  const nonRespondents = insights?.nonRespondents ?? null;
  const active = segmentKey === 'respondents' ? respondents : nonRespondents;

  return (
    <div className="dash-card">
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
        <div className="card-title" style={{ flex: 1, marginBottom: 0 }}>
          Prediction Summary and Recommendations
        </div>
        <span style={{ font: '400 11px/14px var(--font-sans)', color: 'var(--color-fg-secondary)' }}>
          {insights?.totalInteractions ?? 0} interactions
        </span>
      </div>
      <div className="card-sub">
        Recommended actions to lift CSAT, split by whether the customer left feedback — so predictions
        can be checked against real ratings where they exist, and risk surfaced where they don't.
      </div>

      <div className="insight-tabs">
        <button
          className={`insight-tab${segmentKey === 'respondents' ? ' active' : ''}`}
          onClick={() => setSegmentKey('respondents')}
        >
          Respondents
          <span className="insight-tab-count">{respondents?.totalInteractions ?? 0}</span>
        </button>
        <button
          className={`insight-tab${segmentKey === 'nonRespondents' ? ' active' : ''}`}
          onClick={() => setSegmentKey('nonRespondents')}
        >
          Non-respondents
          <span className="insight-tab-count">{nonRespondents?.totalInteractions ?? 0}</span>
        </button>
      </div>

      {active ? (
        <>
          <div className="insight-segment-desc">{SEGMENT_DESC[segmentKey]}</div>
          <SegmentView segment={active} />
        </>
      ) : (
        <div className="card-sub" style={{ marginBottom: 0 }}>No data for this segment.</div>
      )}
    </div>
  );
}
