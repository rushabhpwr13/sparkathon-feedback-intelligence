import { CheckCircle } from '../../../components/icons.jsx';

export default function CompletionModal({ onDone }) {
  return (
    <div className="modal-backdrop" onClick={onDone}>
      <div className="modal complete-modal" onClick={(e) => e.stopPropagation()}>
        <div className="complete-icon">
          <CheckCircle size={44} style={{ color: 'var(--color-fg-success)' }} />
        </div>
        <h2>Interaction &amp; feedback completed</h2>
        <p>The customer's response has been saved. You can start a new interaction whenever you're ready.</p>
        <button className="btn primary" onClick={onDone}>
          Start new interaction
        </button>
      </div>
    </div>
  );
}
