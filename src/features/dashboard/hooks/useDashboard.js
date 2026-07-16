import { useEffect, useMemo, useState } from 'react';
import { WEEKLY_TREND } from '../../../data/campaigns.js';
import { linearFit } from '../../../utils/regression.js';
import { getCsatResponseRate, getInsights } from '../../../services/csat.js';

const TENANT_ID = import.meta.env.VITE_TENANT_ID ?? '11f16fc2-78c4-d4a0-b24e-0242ac110002';

/** Bubble colors assigned by position (the API has no color of its own). */
const PALETTE = ['#3D81E7', '#7856BA', '#1F8A5B', '#E08600', '#D64C3E', '#0E9CA6'];

function shortCode(name) {
  const parts = String(name || '').split(/\s+/).filter(Boolean);
  return (parts.slice(0, 2).map((w) => w[0]).join('') || '—').toUpperCase();
}

/** Map an API campaign row into the shape the dashboard components expect. */
function toCampaign(row, i) {
  return {
    name: row.campaign,
    short: shortCode(row.campaign),
    color: PALETTE[i % PALETTE.length],
    rate: Number(row.responseRatePercent) || 0,
    csat: Number(row.avgActualCsat) || 0,
    responses: String(row.responsesReceived ?? 0),
    total: Number(row.totalInteractions) || 0,
  };
}

/** Selection + CSAT-projection state for the Dashboard route (fed by the API). */
export function useDashboard() {
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [campaigns, setCampaigns] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [showPrediction, setShowPrediction] = useState(false);
  const [insights, setInsights] = useState(null);
  const [insightsStatus, setInsightsStatus] = useState('idle'); // idle | loading | ready | error

  useEffect(() => {
    let cancelled = false;
    setStatus('loading');
    getCsatResponseRate(TENANT_ID)
      .then((data) => {
        if (cancelled) return;
        const rows = Array.isArray(data?.campaigns) ? data.campaigns : [];
        setCampaigns(rows.map(toCampaign));
        setSelectedIndex(0);
        setShowPrediction(false);
        setStatus('ready');
      })
      .catch(() => {
        if (!cancelled) setStatus('error');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const selected = campaigns[selectedIndex] ?? null;

  const prediction = useMemo(() => {
    if (!selected) return null;
    const { b } = linearFit(WEEKLY_TREND);
    const projected = Math.max(1, Math.min(5, selected.csat + b * (100 - selected.rate)));
    const delta = projected - selected.csat;
    return {
      csat: projected.toFixed(2),
      delta: `${delta >= 0 ? '+' : ''}${delta.toFixed(2)}`,
      up: projected >= selected.csat,
      confidence: 'Directional',
      band: '0.30',
    };
  }, [selected]);

  return {
    status,
    campaigns,
    selectedIndex,
    selected,
    showPrediction,
    prediction,
    insights,
    insightsStatus,
    selectCampaign: (i) => {
      setSelectedIndex(i);
      setShowPrediction(false);
    },
    predict: () => {
      setShowPrediction(true);
      setInsightsStatus('loading');
      getInsights(TENANT_ID)
        .then((data) => {
          setInsights(data);
          setInsightsStatus('ready');
        })
        .catch(() => setInsightsStatus('error'));
    },
  };
}
