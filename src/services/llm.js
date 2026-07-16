/**
 * Transcript + survey service.
 *
 * Transcripts come from the backend endpoint
 *   POST /sparkathon/transcript/generate   body: { topic, temperament }
 * which returns an array of single-key objects, e.g.
 *   [{ "agent": "..." }, { "customer": "..." }, ...]
 *
 * In dev this path is proxied to http://localhost:8091 (see vite.config.js).
 * Override the base URL with VITE_TRANSCRIPT_API if the API lives elsewhere.
 *
 * Scale (1–5) survey questions come from
 *   POST /sparkathon/scale-questions   body: { uuid }  →  { questions: [...] }
 * keyed by the transcriptId returned when the transcript was generated.
 *
 * The customer's rating is persisted with
 *   POST /sparkathon/response   body: { uuid, score }
 * where score is the overall (average) 1–5 rating.
 */

import { TEMPERAMENT_OPTIONS } from '../data/interactions.js';

const API_BASE = import.meta.env.VITE_TRANSCRIPT_API ?? '';
const TRANSCRIPT_ENDPOINT = `${API_BASE}/sparkathon/transcript/generate`;
const SCALE_QUESTIONS_ENDPOINT = `${API_BASE}/sparkathon/scale-questions`;
const RESPONSE_ENDPOINT = `${API_BASE}/sparkathon/response`;

/** Backend expects the capitalized temperament label ("Frustrated", "Calm", …). */
function toApiTemperament(value) {
  const match = TEMPERAMENT_OPTIONS.find((t) => t.value === value);
  return match ? match.label : value;
}

/**
 * Normalise the API payload into [{ speaker, text }].
 * The transcript rows arrive as [{agent|customer: text}], either at the top
 * level or nested under a `transcript` key alongside transcriptId / s3Uri.
 */
function parseTranscript(data) {
  const rows = Array.isArray(data) ? data : data?.transcript;
  if (!Array.isArray(rows)) return [];
  return rows
    .map((row) => {
      if (!row || typeof row !== 'object') return null;
      if (typeof row.agent === 'string') return { speaker: 'agent', text: row.agent.trim() };
      if (typeof row.customer === 'string') return { speaker: 'customer', text: row.customer.trim() };
      return null;
    })
    .filter((m) => m && m.text.length > 0);
}

export async function generateTranscript({ interactionType, temperament }) {
  const res = await fetch(TRANSCRIPT_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ topic: interactionType, temperament: toApiTemperament(temperament) }),
  });
  if (!res.ok) throw new Error(`Transcript API returned ${res.status}`);
  const data = await res.json();
  return {
    messages: parseTranscript(data),
    transcriptId: typeof data?.transcriptId === 'string' ? data.transcriptId : null,
  };
}

/**
 * Fetch scale (1–5) survey questions for a completed interaction.
 * POST { uuid } → { questions: ["…", …] }. Returns a cleaned string array.
 */
export async function generateScaleQuestions(uuid) {
  const res = await fetch(SCALE_QUESTIONS_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ uuid }),
  });
  if (!res.ok) throw new Error(`Scale-questions API returned ${res.status}`);
  const data = await res.json();
  const questions = Array.isArray(data?.questions) ? data.questions : [];
  return questions.filter((q) => typeof q === 'string' && q.trim()).map((q) => q.trim());
}

/**
 * Persist the customer's survey rating to the backend (stored in DynamoDB
 * against the transcript UUID). POST { uuid, score }.
 */
export async function saveResponse({ uuid, score }) {
  const res = await fetch(RESPONSE_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ uuid, score }),
  });
  if (!res.ok) throw new Error(`Response API returned ${res.status}`);
  return res.json().catch(() => ({}));
}
