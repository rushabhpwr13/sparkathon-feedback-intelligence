export default function ChatBubble({ text, mine }) {
  return (
    <div className={`chat-row ${mine ? 'mine' : 'theirs'}`}>
      <div className={`bubble ${mine ? 'mine' : 'theirs'}`}>{text}</div>
    </div>
  );
}
