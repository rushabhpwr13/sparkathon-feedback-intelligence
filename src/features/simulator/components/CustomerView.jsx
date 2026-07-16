import { useEffect, useRef } from 'react';
import ChatBubble from './ChatBubble.jsx';
import TypingIndicator from './TypingIndicator.jsx';
import SurveyCard from './SurveyCard.jsx';
import {
  PhoneIcon, ChevronLeft, SignalBars, WifiGlyph, BatteryGlyph, SendUp, ChatEmptyIcon,
} from '../../../components/icons.jsx';

export default function CustomerView({ state, agentInitials, onRate, onSubmit, onSkip }) {
  const scrollRef = useRef(null);
  const {
    messages, typingSpeaker, surveyTyping, showSurvey,
    surveyQuestions, surveyRatings, surveyError, submitting, status,
  } = state;

  const isEmpty = messages.length === 0 && !typingSpeaker && status !== 'generating';
  const answeredCount = surveyQuestions.filter((_, i) => surveyRatings[i] != null).length;
  const allRated = surveyQuestions.length > 0 && answeredCount === surveyQuestions.length;

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, typingSpeaker, surveyTyping, showSurvey, surveyRatings, surveyError]);

  return (
    <div className="cust-col">
      <span className="cust-badge">
        <PhoneIcon />
        Customer view · mobile
      </span>

      <div className="phone-frame">
        <div className="phone-screen">
          <div className="phone-statusbar">
            <span>9:41</span>
            <span className="glyphs">
              <SignalBars />
              <WifiGlyph />
              <BatteryGlyph />
            </span>
          </div>

          <div className="phone-appbar">
            <ChevronLeft stroke="var(--lyra-brand-600)" style={{ flex: '0 0 auto' }} />
            <div className="avatar">{agentInitials}</div>
            <div className="who">
              <div className="name">Support</div>
              <div className="presence">Online now</div>
            </div>
          </div>

          <div className="chat-scroll" ref={scrollRef}>
            {isEmpty && (
              <div className="chat-empty" style={{ maxWidth: 200 }}>
                <ChatEmptyIcon />
                <p>Press generate to start the chat.</p>
              </div>
            )}

            {messages.map((m, i) => (
              <ChatBubble key={i} text={m.text} mine={m.speaker === 'customer'} />
            ))}

            {typingSpeaker && <TypingIndicator mine={typingSpeaker === 'customer'} />}
            {surveyTyping && <TypingIndicator mine={false} />}

            {showSurvey && (
              <SurveyCard questions={surveyQuestions} ratings={surveyRatings} onRate={onRate} />
            )}

            {showSurvey && (
              <div className="survey-submit-row">
                <button className="btn" onClick={onSkip} disabled={submitting}>
                  Mark as Non Respondant
                </button>
                {allRated && (
                  <button className="btn primary" onClick={onSubmit} disabled={submitting}>
                    {submitting ? 'Saving…' : 'Submit feedback'}
                  </button>
                )}
              </div>
            )}

            {surveyError && <div className="survey-error">{surveyError}</div>}
          </div>

          <div className="phone-inputbar">
            <div className="field">Message…</div>
            <div className="send">
              <SendUp />
            </div>
          </div>
          <div className="phone-home">
            <div className="bar" />
          </div>
        </div>
      </div>
    </div>
  );
}
