import { useCallback, useReducer, useRef } from 'react';
import { useSettings } from '../../../context/SettingsContext.jsx';
import { generateTranscript, generateScaleQuestions, saveResponse } from '../../../services/llm.js';

const initialState = {
  interactionType: 'billing',
  temperament: 'calm',
  status: 'idle', // idle | generating | playing | done | error
  messages: [],
  typingSpeaker: null, // 'agent' | 'customer' | null
  errorMsg: '',
  outcome: null, // null | 'resolved' | 'closed'
  outcomeMenuOpen: false,
  showModal: false,
  transcriptId: null,
  surveyTyping: false,
  showSurvey: false,
  surveyQuestions: [],
  surveyRatings: {}, // { [questionIndex]: 1..5 }
  surveyError: '',
  submitting: false,
  showComplete: false, // "interaction & feedback completed" popup
};

function reducer(state, action) {
  switch (action.type) {
    case 'SET':
      return { ...state, ...action.payload };
    case 'ADD_MESSAGE':
      return { ...state, messages: [...state.messages, action.message] };
    case 'RESET_RUN':
      return {
        ...state,
        status: 'generating',
        messages: [],
        typingSpeaker: null,
        errorMsg: '',
        outcome: null,
        outcomeMenuOpen: false,
        showModal: false,
        transcriptId: null,
        surveyTyping: false,
        showSurvey: false,
        surveyQuestions: [],
        surveyRatings: {},
        surveyError: '',
        submitting: false,
        showComplete: false,
      };
    case 'RESET_ALL':
      return { ...initialState };
    default:
      return state;
  }
}

const sleep = (ms) => new Promise((res) => setTimeout(res, ms));

export function useSimulator() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const { playbackSpeed } = useSettings();

  const runIdRef = useRef(0);
  const surveyTokenRef = useRef(0);
  const speedRef = useRef(playbackSpeed);
  speedRef.current = playbackSpeed && playbackSpeed > 0 ? playbackSpeed : 1;

  const set = useCallback((payload) => dispatch({ type: 'SET', payload }), []);

  const play = useCallback(async (transcript, runId) => {
    for (const message of transcript) {
      dispatch({ type: 'SET', payload: { typingSpeaker: message.speaker } });
      const typeMs = Math.min(2400, Math.max(650, 350 + message.text.length * 16)) / speedRef.current;
      await sleep(typeMs);
      if (runId !== runIdRef.current) return;

      dispatch({ type: 'ADD_MESSAGE', message });
      dispatch({ type: 'SET', payload: { typingSpeaker: null } });
      const gapMs = Math.min(900, 320 + message.text.length * 4) / speedRef.current;
      await sleep(gapMs);
      if (runId !== runIdRef.current) return;
    }
    if (runId === runIdRef.current) set({ status: 'done', typingSpeaker: null });
  }, [set]);

  const generate = useCallback(async () => {
    const runId = ++runIdRef.current;
    surveyTokenRef.current++;
    dispatch({ type: 'RESET_RUN' });

    let messages = [];
    let transcriptId = null;
    try {
      ({ messages, transcriptId } = await generateTranscript({
        interactionType: state.interactionType,
        temperament: state.temperament,
      }));
    } catch {
      if (runId === runIdRef.current) {
        set({ status: 'error', errorMsg: 'Could not reach the transcript service. Please try again.' });
      }
      return;
    }
    if (runId !== runIdRef.current) return;
    if (!messages.length) {
      set({ status: 'error', errorMsg: 'No usable transcript was returned. Try again.' });
      return;
    }
    set({ status: 'playing', transcriptId });
    await play(messages, runId);
  }, [state.interactionType, state.temperament, play, set]);

  const stop = useCallback(() => {
    runIdRef.current++;
    dispatch({
      type: 'SET',
      payload: { status: state.messages.length ? 'done' : 'idle', typingSpeaker: null },
    });
  }, [state.messages.length]);

  const onPrimary = useCallback(() => {
    if (state.status === 'generating' || state.status === 'playing') stop();
    else generate();
  }, [state.status, stop, generate]);

  const startSurvey = useCallback(async () => {
    set({ showModal: false, showSurvey: false, surveyRatings: {}, surveyError: '', surveyTyping: true });
    const token = ++surveyTokenRef.current;

    if (!state.transcriptId) {
      set({ surveyTyping: false, surveyError: 'No transcript reference available to load feedback questions.' });
      return;
    }

    let questions = [];
    try {
      questions = await generateScaleQuestions(state.transcriptId);
    } catch {
      if (token === surveyTokenRef.current) {
        set({ surveyTyping: false, surveyError: 'Could not load feedback questions. Please try again.' });
      }
      return;
    }
    if (token !== surveyTokenRef.current) return;
    if (!questions.length) {
      set({ surveyTyping: false, surveyError: 'No feedback questions were returned. Please try again.' });
      return;
    }

    await sleep(1100);
    if (token !== surveyTokenRef.current) return;
    set({ surveyTyping: false, showSurvey: true, surveyQuestions: questions });
  }, [state.transcriptId, set]);

  const submitFeedback = useCallback(async () => {
    const { surveyQuestions, surveyRatings, transcriptId } = state;
    const values = surveyQuestions.map((_, i) => surveyRatings[i]);
    if (values.some((v) => v == null)) return; // require every question answered
    const score = Math.round(values.reduce((sum, v) => sum + v, 0) / values.length);

    set({ submitting: true, surveyError: '' });
    try {
      await saveResponse({ uuid: transcriptId, score });
    } catch {
      set({ submitting: false, surveyError: 'Could not save your feedback. Please try again.' });
      return;
    }
    set({ submitting: false, showComplete: true });
  }, [state, set]);

  const finishFeedback = useCallback(() => {
    runIdRef.current++;
    surveyTokenRef.current++;
    dispatch({ type: 'RESET_ALL' });
  }, []);

  // Skip = leave the interaction unanswered (no /response call) and clear fields.
  const skipFeedback = finishFeedback;

  const busy = state.status === 'generating' || state.status === 'playing';

  return {
    state,
    busy,
    actions: {
      onPrimary,
      setInteractionType: (interactionType) => !busy && set({ interactionType }),
      setTemperament: (temperament) => !busy && set({ temperament }),
      toggleOutcomeMenu: () => set({ outcomeMenuOpen: !state.outcomeMenuOpen }),
      setResolved: () => set({ outcome: 'resolved', outcomeMenuOpen: false, showModal: true }),
      setClosed: () => set({ outcome: 'closed', outcomeMenuOpen: false }),
      openSummary: () => state.outcome === 'resolved' && set({ showModal: true }),
      closeModal: () => set({ showModal: false }),
      startSurvey,
      rate: (index, n) => set({ surveyRatings: { ...state.surveyRatings, [index]: n } }),
      submitFeedback,
      skipFeedback,
      finishFeedback,
    },
  };
}
