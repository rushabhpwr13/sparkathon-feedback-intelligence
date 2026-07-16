export default function TypingIndicator({ mine }) {
  return (
    <div className={`chat-row ${mine ? 'mine' : 'theirs'}`}>
      <div className={`typing-bubble ${mine ? 'mine' : 'theirs'}`}>
        <span className="typing-dot" />
        <span className="typing-dot" />
        <span className="typing-dot" />
      </div>
    </div>
  );
}
