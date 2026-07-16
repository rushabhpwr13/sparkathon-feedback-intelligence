const GRID_ROWS = [0, 1, 2, 3];
const X_LABELS = ['0%', '25%', '50%', '75%', '100%'];

/** Derive a padded CSAT domain from the data, snapped to 0.5 and clamped to [1, 5]. */
function csatDomain(campaigns) {
  const values = campaigns.map((c) => c.csat).filter((v) => Number.isFinite(v));
  if (values.length === 0) return { min: 3, max: 5 };
  let min = Math.max(1, Math.floor((Math.min(...values) - 0.25) * 2) / 2);
  let max = Math.min(5, Math.ceil((Math.max(...values) + 0.25) * 2) / 2);
  if (max - min < 0.5) {
    // Ensure a visible span even when all values are equal.
    min = Math.max(1, min - 0.5);
    max = Math.min(5, Math.max(max, min + 1));
  }
  return { min, max };
}

export default function BubbleChart({ campaigns, selectedIndex, onSelect }) {
  const { min: yMin, max: yMax } = csatDomain(campaigns);
  const span = yMax - yMin;
  const yLabels = [0, 1, 2, 3, 4].map((i) => (yMax - (span * i) / 4).toFixed(1));

  return (
    <div className="chart-wrap">
      <div className="chart-inner">
        <div className="chart-yaxis">
          {yLabels.map((l, i) => (
            <span key={i}>{l}</span>
          ))}
        </div>
        <div style={{ flex: 1 }}>
          <div className="chart-plot">
            {GRID_ROWS.map((i) => (
              <div key={i} className="chart-gridline" style={{ top: `${i * 25}%` }} />
            ))}
            {campaigns.map((c, i) => {
              const selected = selectedIndex === i;
              const size = selected ? 34 : 28;
              return (
                <div
                  key={c.name}
                  className="chart-bubble"
                  style={{ left: `${c.rate}%`, bottom: `${((c.csat - yMin) / span) * 100}%` }}
                  onClick={() => onSelect(i)}
                >
                  <span
                    className="chart-dot"
                    style={{
                      width: size,
                      height: size,
                      background: c.color,
                      boxShadow: selected ? '0 0 0 4px rgba(0,0,0,0.06), var(--elev-2)' : 'var(--elev-1)',
                    }}
                  >
                    {c.short}
                  </span>
                </div>
              );
            })}
          </div>
          <div className="chart-xaxis">
            {X_LABELS.map((l) => (
              <span key={l}>{l}</span>
            ))}
          </div>
          <div className="chart-xlabel">Response rate</div>
        </div>
      </div>
    </div>
  );
}
