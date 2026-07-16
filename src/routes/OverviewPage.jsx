import './overview.css';

const FLOW = [
  {
    step: '1',
    title: 'Configure the interaction',
    body: 'Pick an interaction type (billing, order, technical support, …) and a customer temperament (calm, frustrated, angry, anxious…). This seeds how the simulated conversation will play out.',
    where: 'Interaction Simulator',
  },
  {
    step: '2',
    title: 'Generate the interaction',
    body: 'The app calls POST /sparkathon/transcript/generate. A Bedrock LLM writes a realistic agent ↔ customer chat for the chosen topic and mood, and returns an interactionId plus the raw transcript stored in S3.',
    where: 'POST /transcript/generate → Bedrock + S3',
  },
  {
    step: '3',
    title: 'Play it back live',
    body: 'The transcript streams turn-by-turn — the customer view (mobile) and agent view (console) animate the conversation as if it were happening in real time.',
    where: 'Simulator stage',
  },
  {
    step: '4',
    title: 'Resolve the case → generate the survey',
    body: 'In the agent view (right side), open the ⋮ outcome menu at the top-right and choose “Resolved”. A summary popup opens; clicking “Done” resolves the case and calls POST /sparkathon/scale-questions with the interactionId, so Bedrock derives 1–5 scale survey questions tailored to that conversation.',
    where: 'Agent view ⋮ → Resolved → Done · POST /scale-questions',
  },
  {
    step: '5',
    title: 'Submit feedback or mark as non-respondent',
    body: 'The customer rates each question. On submit, POST /sparkathon/response saves the average score against the interactionId in DynamoDB. Choosing “Mark as Non Respondant” instead records the interaction as unanswered (non-respondent).',
    where: 'POST /response → DynamoDB',
  },
  {
    step: '6',
    title: 'Analyze & predict',
    body: 'Topic AI automatically groups interactions into topics, and the Dashboard predicts CSAT and surfaces recommended actions per topic. It reads /csat/response-rate for response rate and CSAT per campaign, and /insights for the predictions — split into respondents (checked against real ratings) and non-respondents (hidden risk).',
    where: 'GET /csat/response-rate · GET /insights',
  },
];

const SEGMENT_GUIDE = [
  {
    tag: 'Generate a respondent',
    body: 'Run a simulation, resolve the case, and on the survey click “Submit feedback”. The average score is saved against the interactionId in DynamoDB — this interaction now has a real CSAT and appears under the Respondents tab.',
  },
  {
    tag: 'Generate a non-respondent',
    body: 'Run a simulation and resolve the case, but click “Mark as Non Respondant” instead of submitting. The interaction is recorded as unanswered (no CSAT) and appears under the Non-respondents tab.',
  },
  {
    tag: 'View the data',
    body: 'Open the Dashboard, pick a campaign, and click “Predict CSAT for Campaign”. The Prediction Summary loads and you can toggle between the Respondents and Non-respondents tabs to compare predicted vs actual scores and the recommended actions for each segment.',
  },
];

const LAYERS = [
  {
    name: 'Web app (SPA)',
    tech: 'Vite + React 18',
    detail: 'Single-page app served as static assets from S3 behind CloudFront. Talks to the backend over same-origin /sparkathon/* paths.',
  },
  {
    name: 'Delivery',
    tech: 'Amazon S3 + CloudFront',
    detail: 'S3 hosts the built bundle; CloudFront serves it and proxies /sparkathon/* to the backend origin so the browser stays same-origin (no CORS).',
  },
  {
    name: 'API service',
    tech: 'Spring Boot on EC2',
    detail: 'The ms-cxfi-fp-sparkathon26 microservice exposes transcript, scale-questions, response, csat/response-rate and insights endpoints.',
  },
  {
    name: 'Intelligence',
    tech: 'Amazon Bedrock (LLM)',
    detail: 'Generates the conversation, derives survey questions, and computes predicted-CSAT insights and recommended actions.',
  },
  {
    name: 'Storage',
    tech: 'DynamoDB + S3',
    detail: 'DynamoDB stores customer responses (CSAT) keyed by transcript interactionId; S3 stores the generated transcript artifacts.',
  },
];

export default function OverviewPage() {
  return (
    <>
      <div className="dash-head">
        <h1>Overview</h1>
      </div>

      <div className="dash-body">
        <div className="dash-card">
          <div className="card-title">FeedbackPulse</div>
          <div className="card-sub" style={{ marginBottom: 0 }}>
            This tool simulates realistic contact-center chats, collects post-chat CSAT feedback, and then
            uses that data to <strong>predict satisfaction and recommend actions</strong> — including for the
            customers who never fill out a survey. Interactions are automatically grouped into topics by
            <strong> Topic AI</strong>, and CSAT predictions and recommendations are generated per topic. It
            lets us demonstrate the full loop from a raw interaction all the way to actionable CSAT insight,
            without needing live customer traffic.
          </div>
        </div>

        <div className="ov-two-col">
          <div className="dash-card">
            <div className="card-title">End-to-end flow</div>
            <div className="card-sub">From configuring a simulation to analyzing the feedback it produces.</div>

            <div className="ov-flow">
              {FLOW.map((f) => (
                <div key={f.step} className="ov-step">
                  <div className="ov-step-num">{f.step}</div>
                  <div className="ov-step-body">
                    <div className="ov-step-title">{f.title}</div>
                    <div className="ov-step-text">{f.body}</div>
                    <div className="ov-step-where">{f.where}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="dash-card">
            <div className="card-title">Respondents vs non-respondents on the Dashboard</div>
            <div className="card-sub">
              The insights split depends on whether a simulated customer submitted feedback. Here’s how to produce
              each kind of record and where to view them.
            </div>

            <div className="ov-guide">
              {SEGMENT_GUIDE.map((g) => (
                <div key={g.tag} className="ov-guide-item">
                  <span className="ov-guide-tag">{g.tag}</span>
                  <div className="ov-guide-text">{g.body}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="dash-card">
          <div className="card-title">Architecture</div>
          <div className="card-sub">
            A static React front end on CloudFront/S3, a Spring Boot service on EC2, and AWS AI + storage behind it.
          </div>

          <div className="ov-arch">
            {LAYERS.map((l, i) => (
              <div key={l.name} className="ov-layer-wrap">
                <div className="ov-layer">
                  <div className="ov-layer-head">
                    <span className="ov-layer-name">{l.name}</span>
                    <span className="ov-layer-tech">{l.tech}</span>
                  </div>
                  <div className="ov-layer-detail">{l.detail}</div>
                </div>
                {i < LAYERS.length - 1 && <div className="ov-layer-arrow">↓</div>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
