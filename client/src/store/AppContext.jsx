import React, { createContext, useContext, useReducer, useCallback, useEffect } from 'react';

// ── Auth Reducer ──────────────────────────────────────────────────────────
const authInit = () => {
  const stored = sessionStorage.getItem('sh_auth');
  if (stored) try { return JSON.parse(stored); } catch {}
  return { token: null, user: null, isAuth: false };
};

function authReducer(state, action) {
  switch (action.type) {
    case 'AUTH_LOGIN':
      window.__AUTH_TOKEN__ = action.payload.token;
      sessionStorage.setItem('sh_auth', JSON.stringify({ ...action.payload, isAuth: true }));
      return { ...action.payload, isAuth: true };
    case 'AUTH_LOGOUT':
      window.__AUTH_TOKEN__ = null;
      sessionStorage.removeItem('sh_auth');
      return { token: null, user: null, isAuth: false };
    default: return state;
  }
}

// ── Health Reducer ────────────────────────────────────────────────────────
const healthInit = {
  analyzeResult: null, lastAnalysis: null, analysisHistory: [],
  predictResult: null, predictHistory: [],
  cycleResult: null, cycleHistory: [],
  growthLog: [], today: { water: 0, sleepHrs: 0, workoutMins: 0, steps: 0, mood: 'okay', food: [], calGoal: 2000 },
  goals: [],
};

function healthReducer(state, action) {
  switch (action.type) {
    case 'HEALTH_SET_ANALYZE':
      return { ...state, analyzeResult: action.payload.result, lastAnalysis: action.payload.record };
    case 'HEALTH_LOAD_HISTORY':       return { ...state, analysisHistory: action.payload };
    case 'HEALTH_SET_PREDICT':        return { ...state, predictResult: action.payload };
    case 'HEALTH_LOAD_PREDICT_HISTORY': return { ...state, predictHistory: action.payload };
    case 'HEALTH_SET_CYCLE':          return { ...state, cycleResult: action.payload };
    case 'HEALTH_LOAD_CYCLE_HISTORY': return { ...state, cycleHistory: action.payload };
    case 'HEALTH_LOAD_GROWTH':        return { ...state, growthLog: action.payload };
    case 'HEALTH_ADD_GROWTH':         return { ...state, growthLog: [...state.growthLog, action.payload] };
    case 'HEALTH_DELETE_GROWTH':      return { ...state, growthLog: state.growthLog.filter(r => r._id !== action.payload) };
    case 'HEALTH_SET_TODAY':          return { ...state, today: action.payload };
    case 'HEALTH_SET_GOALS':          return { ...state, goals: action.payload };
    case 'HEALTH_CLEAR':              return { ...healthInit };
    default: return state;
  }
}

// ── UI Reducer ────────────────────────────────────────────────────────────
const uiInit = { activeTab: 'overview', loading: {}, toasts: [], darkMode: true, sidebarOpen: false };

function uiReducer(state, action) {
  switch (action.type) {
    case 'UI_SET_TAB':        return { ...state, activeTab: action.payload };
    case 'UI_SET_LOADING':    return { ...state, loading: { ...state.loading, [action.key]: action.value } };
    case 'UI_ADD_TOAST':      return { ...state, toasts: [...state.toasts, action.payload] };
    case 'UI_REMOVE_TOAST':   return { ...state, toasts: state.toasts.filter(t => t.id !== action.payload) };
    case 'UI_TOGGLE_DARK':    return { ...state, darkMode: !state.darkMode };
    case 'UI_TOGGLE_SIDEBAR': return { ...state, sidebarOpen: !state.sidebarOpen };
    default: return state;
  }
}

// ── Context ───────────────────────────────────────────────────────────────
const AppCtx = createContext(null);

export function AppProvider({ children }) {
  const [auth, authDispatch]     = useReducer(authReducer, null, authInit);
  const [health, healthDispatch] = useReducer(healthReducer, healthInit);
  const [ui, uiDispatch]         = useReducer(uiReducer, uiInit);

  // Restore token on mount
  useEffect(() => {
    if (auth.token) window.__AUTH_TOKEN__ = auth.token;
    const onLogout = () => authDispatch({ type: 'AUTH_LOGOUT' });
    window.addEventListener('auth:logout', onLogout);
    return () => window.removeEventListener('auth:logout', onLogout);
  }, []);

  const toast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    uiDispatch({ type: 'UI_ADD_TOAST', payload: { id, message, type } });
    setTimeout(() => uiDispatch({ type: 'UI_REMOVE_TOAST', payload: id }), 4000);
  }, []);

  const setTab     = useCallback((tab) => uiDispatch({ type: 'UI_SET_TAB', payload: tab }), []);
  const setLoading = useCallback((key, value) => uiDispatch({ type: 'UI_SET_LOADING', key, value }), []);

  return (
    <AppCtx.Provider value={{ auth, authDispatch, health, healthDispatch, ui, uiDispatch, toast, setTab, setLoading }}>
      {children}
    </AppCtx.Provider>
  );
}

export const useApp = () => useContext(AppCtx);