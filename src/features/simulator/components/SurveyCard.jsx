import { StarIcon } from '../../../components/icons.jsx';

export default function SurveyCard({ questions, ratings, onRate }) {
  return (
    <div className="chat-row theirs">
      <div className="survey-card">
        <div className="eyebrow">
          <StarIcon />
          Quick feedback
        </div>

        {questions.map((question, qi) => (
          <div key={qi} className="survey-item">
            <div className="question">{question}</div>
            <div className="survey-scale">
              {[1, 2, 3, 4, 5].map((n) => (
                <div
                  key={n}
                  className={`survey-btn${ratings[qi] === n ? ' active' : ''}`}
                  onClick={() => onRate(qi, n)}
                >
                  {n}
                </div>
              ))}
            </div>
            <div className="survey-hints">
              <span>Not satisfied</span>
              <span>Very satisfied</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
