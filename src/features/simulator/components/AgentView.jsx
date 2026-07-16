import { useEffect, useRef } from 'react';
import ChatBubble from './ChatBubble.jsx';
import TypingIndicator from './TypingIndicator.jsx';
import {
  KebabDots, CheckCircle, XCircle, UsersIcon, SendPlane,
} from '../../../components/icons.jsx';

export default function AgentView({ state, agentName, customerName, agentInitials, actions }) {
  const scrollRef = useRef(null);
  const { messages, typingSpeaker, status, outcome, outcomeMenuOpen } = state;

  const isEmpty = messages.length === 0 && !typingSpeaker && status !== 'generating';

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, typingSpeaker]);

  return (
    <div className="agent-col">
      <div className="agent-head">
        <div className="avatar">{agentInitials}</div>
        <div className="who">
          <div className="name">{agentName}</div>
          <div className="role">Support agent · Handling contact</div>
        </div>

        {outcome && (
          <span
            className={`outcome-badge ${outcome}`}
            onClick={actions.openSummary}
          >
            {outcome === 'resolved' ? 'Resolved' : 'Closed'}
          </span>
        )}

        <span className="agent-tag">Agent view</span>

        <div style={{ position: 'relative' }}>
          <div className="kebab" onClick={actions.toggleOutcomeMenu} title="Set outcome">
            <KebabDots />
          </div>
          {outcomeMenuOpen && (
            <div className="outcome-menu">
              <div className="menu-title">Set outcome</div>
              <div className="switcher-item" onClick={actions.setResolved}>
                <CheckCircle className="ico" style={{ color: 'var(--color-fg-success)' }} />
                Resolved
              </div>
              <div className="switcher-item" onClick={actions.setClosed}>
                <XCircle className="ico" style={{ color: 'var(--color-fg-secondary)' }} />
                Closed
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="chat-scroll" ref={scrollRef} style={{ padding: '18px 16px' }}>
        {isEmpty && (
          <div className="chat-empty" style={{ maxWidth: 240 }}>
            <UsersIcon />
            <p>Your agent workspace. The same conversation, mirrored from your side.</p>
          </div>
        )}

        {messages.map((m, i) => (
          <ChatBubble key={i} text={m.text} mine={m.speaker === 'agent'} />
        ))}

        {typingSpeaker && <TypingIndicator mine={typingSpeaker === 'agent'} />}
      </div>

      <div className="agent-input">
        <div className="field">Reply to {customerName}…</div>
        <div className="send">
          <SendPlane />
        </div>
      </div>
    </div>
  );
}
