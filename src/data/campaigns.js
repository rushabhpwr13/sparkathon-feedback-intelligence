/** Static campaign + trend data for the Dashboard and Campaigns routes. */

export const CAMPAIGNS = [
  {
    name: 'Post-chat CSAT', short: 'PC', rate: 68, csat: 4.3, responses: '1,204', color: '#3D81E7',
    positive: ['Fast resolution', 'Friendly agent', 'Clear answers'],
    neutral: ['Wait time', 'Transfer process'],
    negative: ['Repeat questions'],
  },
  {
    name: 'Voice call follow-up', short: 'VC', rate: 42, csat: 3.9, responses: '862', color: '#7856BA',
    positive: ['Issue resolved', 'Callback offered'],
    neutral: ['Hold music', 'IVR menu'],
    negative: ['Long hold times', 'Dropped calls'],
  },
  {
    name: 'NPS quarterly', short: 'NP', rate: 55, csat: 4.1, responses: '3,410', color: '#1F8A5B',
    positive: ['Product value', 'Ease of use'],
    neutral: ['Pricing clarity', 'Onboarding pace'],
    negative: ['Feature gaps'],
  },
  {
    name: 'Onboarding pulse', short: 'OB', rate: 74, csat: 4.6, responses: '540', color: '#E08600',
    positive: ['Guided setup', 'Helpful docs', 'Quick wins'],
    neutral: ['Account config'],
    negative: ['Migration effort'],
  },
];

/** Weekly response-rate vs CSAT observations used to fit the prediction line. */
export const WEEKLY_TREND = [
  { wk: 'W1', rate: 34, csat: 3.6 },
  { wk: 'W2', rate: 41, csat: 3.8 },
  { wk: 'W3', rate: 38, csat: 3.7 },
  { wk: 'W4', rate: 49, csat: 4.0 },
  { wk: 'W5', rate: 55, csat: 4.1 },
  { wk: 'W6', rate: 52, csat: 4.05 },
  { wk: 'W7', rate: 63, csat: 4.3 },
  { wk: 'W8', rate: 71, csat: 4.45 },
];

/** Rows for the Survey Campaigns table. */
export const CAMPAIGN_ROWS = [
  { name: 'Post-chat CSAT', channel: 'Chat', responses: '1,204', status: 'Active' },
  { name: 'Voice call follow-up', channel: 'Voice', responses: '862', status: 'Active' },
  { name: 'NPS quarterly', channel: 'Email', responses: '3,410', status: 'Scheduled' },
  { name: 'Onboarding pulse', channel: 'Email', responses: '540', status: 'Paused' },
];
