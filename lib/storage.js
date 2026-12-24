import { SECTORS, SECTOR_DEFAULT_TASKS } from './constants';
import { isCloudEnabled, supabase } from './supabase';

const STORAGE_KEY = 'life_index_arbaeen_v4';
const OLD_KEY = 'life_index_arbaeen_v3';
const PIN_KEY = 'life_index_pin_v3';
const THEME_KEY = 'life_index_theme_v1';

const VALID_SECTOR_IDS = new Set(SECTORS.map((s) => s.id));
const VALID_Q_TYPES = new Set(['bool', 'rating', 'number', 'inverse', 'bonus']);

export function getDefaultWeights() {
  return SECTORS.reduce((acc, s) => {
    acc[s.id] = s.defaultWeight;
    return acc;
  }, {});
}

export function getDefaultSectorTasks() {
  const out = {};
  for (const s of SECTORS) {
    out[s.id] = (SECTOR_DEFAULT_TASKS[s.id] || []).map((text, idx) => ({
      id: `${s.id}_${idx}`,
      text,
      done: false,
    }));
  }
  return out;
}

export function createEmptyState() {
  return {
    version: 5,
    year: new Date().getFullYear(),
    weights: getDefaultWeights(),
    dailyLogs: {},
    customQuestions: [],
    sectorTasks: getDefaultSectorTasks(),
    journal: [],
    projects: [],
    goals: [],
    library: [],
    quickNotes: [],
    emergencyPlan: '',
    enabledModules: { projects: true, goals: true, library: true },
  };
}

export function validateState(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, error: 'الملف لا يحتوي على كائن JSON صالح.' };
  }

  const base = createEmptyState();
  const cleanWeights = { ...base.weights };

  let weightSum = 0;
  let allFound = true;
  for (const s of SECTORS) {
    const v = raw.weights?.[s.id];
    if (typeof v !== 'number' || !Number.isFinite(v) || v < 0 || v > 100) {
      allFound = false;
      break;
    }
    cleanWeights[s.id] = v;
    weightSum += v;
  }
  const finalWeights = allFound && weightSum === 100 ? cleanWeights : base.weights;

  const cleanDailyLogs = {};
  if (raw.dailyLogs && typeof raw.dailyLogs === 'object' && !Array.isArray(raw.dailyLogs)) {
    for (const [dateKey, entry] of Object.entries(raw.dailyLogs)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(dateKey) && entry && typeof entry === 'object') {
        cleanDailyLogs[dateKey] = {
          answers: entry.answers && typeof entry.answers === 'object' ? entry.answers : {},
          note: typeof entry.note === 'string' ? entry.note.slice(0, 1000) : '',
          isRestDay: Boolean(entry.isRestDay),
          updatedAt: typeof entry.updatedAt === 'string' ? entry.updatedAt : '',
        };
      }
    }
  }

  const cleanCustomQuestions = Array.isArray(raw.customQuestions)
    ? raw.customQuestions
        .filter(
          (q) =>
            q &&
            typeof q.label === 'string' &&
            q.label.trim() &&
            VALID_SECTOR_IDS.has(q.sectorId) &&
            VALID_Q_TYPES.has(q.type)
        )
        .map((q, i) => ({
          id: String(q.id || `cq_${Date.now()}_${i}`),
          sectorId: q.sectorId,
          type: q.type,
          label: q.label.trim().slice(0, 160),
          target: Number(q.target) > 0 ? Number(q.target) : 1,
          goodMax: Number(q.goodMax) >= 0 ? Number(q.goodMax) : 1,
          badMax: Number(q.badMax) > 0 ? Number(q.badMax) : 4,
          max: Number(q.max) > 0 ? Number(q.max) : 100,
          step: Number(q.step) > 0 ? Number(q.step) : 1,
          unit: typeof q.unit === 'string' ? q.unit.slice(0, 40) : '',
          isCustom: true,
        }))
    : [];

  const cleanTasks = getDefaultSectorTasks();
  if (raw.sectorTasks && typeof raw.sectorTasks === 'object') {
    for (const s of SECTORS) {
      if (Array.isArray(raw.sectorTasks[s.id])) {
        cleanTasks[s.id] = raw.sectorTasks[s.id]
          .filter((t) => t && typeof t.text === 'string')
          .map((t, i) => ({
            id: String(t.id || `${s.id}_${i}`),
            text: t.text.slice(0, 200),
            done: Boolean(t.done),
          }));
      }
    }
  }

  const cleanJournal = Array.isArray(raw.journal)
    ? raw.journal
        .filter((j) => j && typeof j.content === 'string')
        .map((j, i) => ({
          id: String(j.id || `j_${Date.now()}_${i}`),
          date: typeof j.date === 'string' ? j.date : new Date().toISOString().slice(0, 10),
          title: typeof j.title === 'string' ? j.title.slice(0, 120) : '',
          content: j.content.slice(0, 6000),
          mood: Math.min(5, Math.max(1, Number(j.mood) || 3)),
          energy: Math.min(5, Math.max(1, Number(j.energy) || 3)),
          tags: Array.isArray(j.tags) ? j.tags.slice(0, 6).map(String) : [],
        }))
    : [];

  const cleanProjects = Array.isArray(raw.projects)
    ? raw.projects
        .filter((p) => p && typeof p.name === 'string' && p.name.trim())
        .slice(0, 200)
        .map((p, i) => ({
          id: String(p.id || `proj_${Date.now()}_${i}`),
          name: p.name.trim().slice(0, 120),
          status: ['active', 'paused', 'done'].includes(p.status) ? p.status : 'active',
          progress: Math.min(100, Math.max(0, Number(p.progress) || 0)),
          note: typeof p.note === 'string' ? p.note.slice(0, 2000) : '',
          updatedAt: typeof p.updatedAt === 'string' ? p.updatedAt : new Date().toISOString(),
        }))
    : [];

  const cleanGoals = Array.isArray(raw.goals)
    ? raw.goals
        .filter((g) => g && typeof g.title === 'string' && g.title.trim())
        .slice(0, 200)
        .map((g, i) => ({
          id: String(g.id || `goal_${Date.now()}_${i}`),
          title: g.title.trim().slice(0, 160),
          horizon: ['month', 'year'].includes(g.horizon) ? g.horizon : 'month',
          targetDate: typeof g.targetDate === 'string' ? g.targetDate : '',
          progress: Math.min(100, Math.max(0, Number(g.progress) || 0)),
          note: typeof g.note === 'string' ? g.note.slice(0, 2000) : '',
        }))
    : [];

  const cleanLibrary = Array.isArray(raw.library)
    ? raw.library
        .filter((l) => l && typeof l.title === 'string' && l.title.trim())
        .slice(0, 400)
        .map((l, i) => ({
          id: String(l.id || `lib_${Date.now()}_${i}`),
          title: l.title.trim().slice(0, 160),
          type: ['book', 'paper', 'course'].includes(l.type) ? l.type : 'book',
          status: ['planned', 'reading', 'done'].includes(l.status) ? l.status : 'planned',
          pagesTotal: Math.max(0, Number(l.pagesTotal) || 0),
          pagesRead: Math.max(0, Number(l.pagesRead) || 0),
          note: typeof l.note === 'string' ? l.note.slice(0, 1000) : '',
        }))
    : [];

  const cleanQuickNotes = Array.isArray(raw.quickNotes)
    ? raw.quickNotes
        .filter((n) => n && typeof n.text === 'string' && n.text.trim())
        .slice(0, 300)
        .map((n, i) => ({
          id: String(n.id || `note_${Date.now()}_${i}`),
          text: n.text.trim().slice(0, 500),
          done: Boolean(n.done),
          createdAt: typeof n.createdAt === 'string' ? n.createdAt : new Date().toISOString(),
        }))
    : [];

  const cleanEnabledModules = {
    projects: raw.enabledModules?.projects !== false,
    goals: raw.enabledModules?.goals !== false,
    library: raw.enabledModules?.library !== false,
  };

  return {
    ok: true,
    data: {
      version: 5,
      year: Number.isInteger(raw.year) ? raw.year : new Date().getFullYear(),
      weights: finalWeights,
      dailyLogs: cleanDailyLogs,
      customQuestions: cleanCustomQuestions,
      sectorTasks: cleanTasks,
      journal: cleanJournal,
      projects: cleanProjects,
      goals: cleanGoals,
      library: cleanLibrary,
      quickNotes: cleanQuickNotes,
      emergencyPlan: typeof raw.emergencyPlan === 'string' ? raw.emergencyPlan.slice(0, 3000) : '',
      enabledModules: cleanEnabledModules,
    },
  };
}

export function loadLocalState() {
  if (typeof window === 'undefined') return createEmptyState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY) || window.localStorage.getItem(OLD_KEY);
    if (!raw) return createEmptyState();
    const check = validateState(JSON.parse(raw));
    return check.ok ? check.data : createEmptyState();
  } catch {
    return createEmptyState();
  }
}

export function saveLocalState(state) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.error('Local save failed:', err);
  }
}

export async function loadCloudState(userId) {
  if (!isCloudEnabled || !supabase || !userId) return null;
  const { data, error } = await supabase
    .from('user_life_state')
    .select('payload')
    .eq('user_id', userId)
    .maybeSingle();
  if (error || !data?.payload) return null;
  const check = validateState(data.payload);
  return check.ok ? check.data : null;
}

export async function saveCloudState(userId, state) {
  if (!isCloudEnabled || !supabase || !userId) return { ok: false };
  const { error } = await supabase.from('user_life_state').upsert(
    { user_id: userId, payload: state, updated_at: new Date().toISOString() },
    { onConflict: 'user_id' }
  );
  return { ok: !error, error };
}

export function getSavedPin() {
  if (typeof window === 'undefined') return '';
  return window.localStorage.getItem(PIN_KEY) || '';
}

export function setSavedPin(pin) {
  if (typeof window === 'undefined') return;
  if (!pin) window.localStorage.removeItem(PIN_KEY);
  else window.localStorage.setItem(PIN_KEY, pin);
}

export function getSavedTheme() {
  if (typeof window === 'undefined') return 'dark';
  return window.localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark';
}

export function setSavedTheme(theme) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(THEME_KEY, theme);
}
