import { TOPIC_NAMES } from '../../../data/interactions.js';
import { CheckSmall, CloseIcon } from '../../../components/icons.jsx';

export default function SummaryModal({ state, agentName, customerName, onClose, onDone }) {
  const { messages, interactionType } = state;
  const meta = `${TOPIC_NAMES[interactionType] || 'Support interaction'} · ${messages.length} turns · ${customerName}`;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <h2>Interaction summary</h2>
              <span className="modal-resolved-tag">
                <CheckSmall />
                Resolved
              </span>
            </div>
            <div className="modal-meta">{meta}</div>
          </div>
          <div className="kebab" onClick={onClose} title="Close" style={{ width: 32, height: 32 }}>
            <CloseIcon />
          </div>
        </div>

        <div className="modal-body">
          {messages.map((m, i) => {
            const isAgent = m.speaker === 'agent';
            return (
              <div key={i} className={`chat-row ${isAgent ? 'mine' : 'theirs'}`}>
                <div className="modal-msg-col">
                  <span className="modal-who" style={{ textAlign: isAgent ? 'right' : 'left' }}>
                    {isAgent ? agentName : customerName}
                  </span>
                  <div className={`bubble ${isAgent ? 'mine' : 'theirs'}`}>{m.text}</div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="modal-foot">
          <button className="btn" onClick={onClose}>
            Close
          </button>
          <button className="btn primary" onClick={onDone}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
