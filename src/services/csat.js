/**
 * CSAT analytics service.
 *
 * Response-rate + CSAT roll-ups come from
 *   GET /sparkathon/csat/response-rate?tenantId=<uuid>
 * returning tenant-level totals plus a per-campaign breakdown:
 *   { totalInteractions, responsesReceived, responseRatePercent, avgActualCsat,
 *     campaigns: [{ campaign, totalInteractions, responsesReceived,
 *                   responseRatePercent, avgActualCsat }, …] }
 *
 * In dev the /sparkathon path is proxied to http://localhost:8091 (vite.config.js).
 */

const API_BASE = import.meta.env.VITE_TRANSCRIPT_API ?? '';
const RESPONSE_RATE_ENDPOINT = `${API_BASE}/sparkathon/csat/response-rate`;
const INSIGHTS_ENDPOINT = `${API_BASE}/sparkathon/insights`;

export async function getCsatResponseRate(tenantId) {
  const url = `${RESPONSE_RATE_ENDPOINT}?tenantId=${encodeURIComponent(tenantId)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`CSAT response-rate API returned ${res.status}`);
  return res.json();
}

/**
 * Recommended-actions insights, keyed on the "predict at 100% response rate" view.
 *   GET /sparkathon/insights?tenantId=<uuid>
 * returns tenant-level predicted totals plus a ranked action list:
 *   { totalInteractions, predictedScored, avgPredictedCsat,
 *     actions: [{ rank, priority, topic, predictedCsat, chats, what, why }, …] }
 */
export async function getInsights(tenantId) {
  const url = `${INSIGHTS_ENDPOINT}?tenantId=${encodeURIComponent(tenantId)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Insights API returned ${res.status}`);
  return res.json();
}
