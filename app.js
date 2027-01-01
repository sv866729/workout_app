'use strict';

/* ---------- helpers ---------- */
const STORE_KEY = 'workout-app-v1';
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const slug = (s) => 'x-' + s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const num = (v) => { const n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : 0; };
const fmt = (n) => (Math.round(n * 10) / 10).toLocaleString('en-US');
const short = (n) => n >= 10000 ? (Math.round(n / 100) / 10) + 'k' : fmt(n);
const e1rm = (w, r) => (r <= 0 ? 0 : r === 1 ? w : w * (1 + r / 30));
const DAY = 86400000;

const ICON = {
  workout: 'M6 8v8M18 8v8M3 10v4M21 10v4M6 12h12',
  history: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 7v5l3 2',
  progress: 'M4 19l5-6 4 3 7-9',
  settings: 'M4 6h9M17 6h3M15 4v4M4 12h3M11 12h9M9 10v4M4 18h11M19 18h1M17 16v4',
  check: 'M5 12l5 5L20 7',
  plus: 'M12 5v14M5 12h14',
  play: '',
  dots: '',
  left: 'M15 6l-6 6 6 6',
  right: 'M9 6l6 6-6 6',
  search: 'M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14M20 20l-3.5-3.5',
  trophy: 'M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4',
  close: 'M6 6l12 12M18 6L6 18'
};
const svg = (d, w = 2) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const PLAY = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" width="18" height="18"><path d="M8 5v14l11-7z"/></svg>';
const DOTS = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>';

/* ---------- exercise library ---------- */
const MUSCLE_NAMES = {
  chest: 'Chest', shoulders: 'Shoulders', biceps: 'Biceps', triceps: 'Triceps', forearms: 'Forearms', abs: 'Abs & core',
  quads: 'Quads', calves: 'Calves', traps: 'Traps', lats: 'Upper back', lowerBack: 'Lower back', glutes: 'Glutes', hamstrings: 'Hamstrings'
};
const GROUPS = ['Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Core', 'Cardio'];
const GROUP_MUSCLE = { Chest: 'chest', Back: 'lats', Legs: 'quads', Shoulders: 'shoulders', Arms: 'biceps', Core: 'abs', Cardio: 'quads' };
const LIB = [
  ['Bench Press', 'Chest', 'Barbell', 'chest triceps shoulders'],
  ['Incline Bench Press', 'Chest', 'Barbell', 'chest shoulders triceps'],
  ['Incline Dumbbell Press', 'Chest', 'Dumbbell', 'chest shoulders triceps'],
  ['Dumbbell Bench Press', 'Chest', 'Dumbbell', 'chest triceps shoulders'],
  ['Cable Fly', 'Chest', 'Cable', 'chest'],
  ['Low-to-High Cable Fly', 'Chest', 'Cable', 'chest shoulders'],
  ['Push-up', 'Chest', 'Bodyweight', 'chest triceps shoulders'],
  ['Dip', 'Chest', 'Bodyweight', 'chest triceps'],
  ['Assisted Dip', 'Chest', 'Machine', 'chest triceps', 'assisted'],
  ['Overhead Press', 'Shoulders', 'Barbell', 'shoulders triceps'],
  ['Dumbbell Shoulder Press', 'Shoulders', 'Dumbbell', 'shoulders triceps'],
  ['Arnold Press', 'Shoulders', 'Dumbbell', 'shoulders'],
  ['Lateral Raise', 'Shoulders', 'Dumbbell', 'shoulders'],
  ['Upright Row', 'Shoulders', 'Barbell', 'shoulders traps biceps'],
  ['Cable Lateral Raise', 'Shoulders', 'Cable', 'shoulders'],
  ['Rear Delt Fly', 'Shoulders', 'Dumbbell', 'shoulders traps'],
  ['Face Pull', 'Shoulders', 'Cable', 'shoulders traps'],
  ['Shrug', 'Back', 'Dumbbell', 'traps forearms'],
  ['Barbell Shrug', 'Shoulders', 'Barbell', 'traps forearms'],
  ['Deadlift', 'Back', 'Barbell', 'hamstrings glutes lowerBack traps forearms'],
  ['Pull-up', 'Back', 'Bodyweight', 'lats biceps'],
  ['Chin-up', 'Back', 'Bodyweight', 'lats biceps'],
  ['Assisted Pull-up', 'Back', 'Machine', 'lats biceps', 'assisted'],
  ['Assisted Chin-up', 'Back', 'Machine', 'lats biceps', 'assisted'],
  ['Lat Pulldown', 'Back', 'Cable', 'lats biceps'],
  ['Barbell Row', 'Back', 'Barbell', 'lats traps biceps lowerBack'],
  ['Dumbbell Row', 'Back', 'Dumbbell', 'lats biceps'],
  ['Seated Cable Row', 'Back', 'Cable', 'lats traps biceps'],
  ['Back Extension', 'Back', 'Bodyweight', 'lowerBack glutes hamstrings'],
  ['Good Morning', 'Back', 'Barbell', 'lowerBack hamstrings glutes'],
  ['Squat', 'Legs', 'Barbell', 'quads glutes'],
  ['Front Squat', 'Legs', 'Barbell', 'quads glutes abs'],
  ['Leg Press', 'Legs', 'Machine', 'quads glutes'],
  ['Lunge', 'Legs', 'Dumbbell', 'quads glutes hamstrings'],
  ['Bulgarian Split Squat', 'Legs', 'Dumbbell', 'quads glutes'],
  ['Leg Extension', 'Legs', 'Machine', 'quads'],
  ['Hip Abduction', 'Legs', 'Machine', 'glutes'],
  ['Romanian Deadlift', 'Legs', 'Barbell', 'hamstrings glutes lowerBack'],
  ['Leg Curl', 'Legs', 'Machine', 'hamstrings'],
  ['Hip Thrust', 'Legs', 'Barbell', 'glutes hamstrings'],
  ['Calf Raise', 'Legs', 'Machine', 'calves'],
  ['Seated Calf Raise', 'Legs', 'Machine', 'calves'],
  ['Bicep Curl', 'Arms', 'Dumbbell', 'biceps forearms'],
  ['Barbell Curl', 'Arms', 'Barbell', 'biceps forearms'],
  ['Hammer Curl', 'Arms', 'Dumbbell', 'biceps forearms'],
  ['Tricep Pushdown', 'Arms', 'Cable', 'triceps'],
  ['Skull Crusher', 'Arms', 'Barbell', 'triceps'],
  ['Overhead Tricep Extension', 'Arms', 'Dumbbell', 'triceps'],
  ['Wrist Curl', 'Arms', 'Dumbbell', 'forearms'],
  ["Farmer's Carry", 'Arms', 'Dumbbell', 'forearms traps abs'],
  ['Plank', 'Core', 'Bodyweight', 'abs'],
  ['Hanging Leg Raise', 'Core', 'Bodyweight', 'abs'],
  ['Crunch', 'Core', 'Bodyweight', 'abs'],
  ['Cable Crunch', 'Core', 'Cable', 'abs'],
  ['Russian Twist', 'Core', 'Bodyweight', 'abs'],
  ['Bicycle Crunch', 'Core', 'Bodyweight', 'abs'],
  ['Ab Wheel Rollout', 'Core', 'Bodyweight', 'abs lowerBack'],
  ['Run', 'Cardio', 'Outdoor', 'quads hamstrings calves glutes', 'cardio'],
  ['Treadmill Run', 'Cardio', 'Treadmill', 'quads hamstrings calves glutes', 'cardio'],
  ['Treadmill Walk', 'Cardio', 'Treadmill', 'quads calves glutes', 'cardio'],
  ['Walk', 'Cardio', 'Outdoor', 'quads calves glutes', 'cardio'],
  ['Cycling', 'Cardio', 'Bike', 'quads glutes calves', 'cardio'],
  ['Rowing Machine', 'Cardio', 'Machine', 'lats quads hamstrings', 'cardio']
];
const builtins = () => LIB.map(([name, group, equipment, m, kind]) => Object.assign({ id: slug(name), name, group, equipment, muscles: m.split(' '), builtin: true }, kind ? { kind } : {}));

/* ---------- routine packs ---------- */
// 5-day plan: every muscle twice a week (Lower, Push, Pull, Lower, Upper).
// Daily: 1 mile treadmill run (typed in) and one ab exercise; Day 5 is an ab combo day.
// ~35 min of lifting at 3x10, compound moves first, least important last.
const GYM_PLAN = {
  type: 'workout-routines', v: 1, name: '5-day gym plan',
  routines: [
    { name: 'Day 1 · Legs', exercises: ['Treadmill Run', 'Hanging Leg Raise', 'Squat', 'Leg Press', 'Bulgarian Split Squat', 'Leg Extension', 'Hip Abduction', 'Calf Raise'] },
    { name: 'Day 2 · Push', exercises: ['Treadmill Run', 'Cable Crunch', 'Bench Press', 'Overhead Press', 'Incline Bench Press', 'Cable Fly', 'Cable Lateral Raise', 'Tricep Pushdown'] },
    { name: 'Day 3 · Pull', exercises: ['Treadmill Run', 'Russian Twist', 'Assisted Pull-up', 'Barbell Row', 'Lat Pulldown', 'Seated Cable Row', 'Face Pull', 'Barbell Curl'] },
    { name: 'Day 4 · Glutes & Hams', exercises: ['Treadmill Run', 'Bicycle Crunch', 'Romanian Deadlift', 'Hip Thrust', 'Lunge', 'Leg Curl', 'Hip Abduction', 'Calf Raise'] },
    { name: 'Day 5 · Arms + Ab Combo', exercises: ['Treadmill Run', 'Crunch', 'Russian Twist', 'Hanging Leg Raise', 'Incline Bench Press', 'Assisted Chin-up', 'Assisted Dip', 'Barbell Curl', 'Skull Crusher'] }
  ]
};
const PLAN_VERSION = 1;
// Adds the plan's routines (replacing same-named ones) at the top, and drops starter routines that were never used.
function addPlanRoutines() {
  const starter = ['Push Day', 'Pull Day', 'Leg Day'];
  S.templates = S.templates.filter((t) => !starter.includes(t.name) || S.workouts.some((w) => w.templateId === t.id));
  const res = importRoutines(GYM_PLAN, true);
  const names = GYM_PLAN.routines.map((rt) => rt.name.toLowerCase());
  S.templates.sort((a, b) => (names.indexOf(a.name.toLowerCase()) + 1 || 99) - (names.indexOf(b.name.toLowerCase()) + 1 || 99));
  return res;
}
function exportRoutines() {
  const used = new Set(S.templates.flatMap((t) => t.exercises));
  return {
    type: 'workout-routines', v: 1,
    routines: S.templates.map((t) => ({ name: t.name, exercises: t.exercises.map((id) => exById(id).name) })),
    custom: S.exercises.filter((e) => !e.builtin && used.has(e.id)).map(({ name, group, muscles, kind }) => ({ name, group, muscles, kind: kind || 'weight' }))
  };
}
// Adds routines from a pack. Exercises match by name; unknown ones are created from the pack's custom list.
function importRoutines(pack, noSave) {
  if (!pack || pack.type !== 'workout-routines' || !Array.isArray(pack.routines)) throw new Error('bad');
  const defs = Object.fromEntries((pack.custom || []).map((c) => [String(c.name).toLowerCase(), c]));
  const idFor = (name) => {
    name = String(name).trim();
    const hit = S.exercises.find((e) => e.name.toLowerCase() === name.toLowerCase());
    if (hit) return hit.id;
    const c = defs[name.toLowerCase()] || {};
    const group = GROUPS.includes(c.group) ? c.group : 'Core';
    const kind = ['weight', 'assisted', 'cardio'].includes(c.kind) ? c.kind : 'weight';
    const muscles = Array.isArray(c.muscles) ? c.muscles.filter((m) => m in MUSCLE_NAMES) : [];
    const e = { id: 'c-' + uid(), name: name.slice(0, 60), group, equipment: 'Custom', muscles: muscles.length ? muscles : [GROUP_MUSCLE[group]], builtin: false, kind };
    S.exercises.push(e);
    return e.id;
  };
  let added = 0, updated = 0;
  for (const rt of pack.routines) {
    const name = String(rt.name || 'Routine').trim().slice(0, 60);
    const ids = (Array.isArray(rt.exercises) ? rt.exercises : []).map(idFor);
    const t = S.templates.find((x) => x.name.toLowerCase() === name.toLowerCase());
    if (t) { t.exercises = ids; updated++; } else { S.templates.push({ id: uid(), name, exercises: ids }); added++; }
  }
  if (!noSave) save();
  return { added, updated };
}
async function shareFile(data, name, title) {
  const file = new File([JSON.stringify(data, null, 1)], name, { type: 'application/json' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title }); return true; }
    catch (e) { if (e.name === 'AbortError') return false; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file); a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  return true;
}

/* ---------- state ---------- */
function defaults() {
  return {
    v: 1,
    settings: { theme: 'green', unit: 'lbs', defaultSets: 3 },
    exercises: builtins(),
    templates: GYM_PLAN.routines.map((rt) => ({ id: uid(), name: rt.name, exercises: rt.exercises.map(slug) })),
    plan: PLAN_VERSION,
    workouts: [],
    active: null,
    backup: { last: null, prompted: null }
  };
}
function load() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return defaults();
    const s = JSON.parse(raw);
    const d = defaults();
    s.settings = Object.assign(d.settings, s.settings || {});
    s.exercises = s.exercises || [];
    for (const b of d.exercises) { const e = s.exercises.find((x) => x.id === b.id); if (!e) s.exercises.push(b); else if (e.kind === undefined && b.kind) e.kind = b.kind; }
    s.templates = s.templates || [];
    s.workouts = s.workouts || [];
    s.backup = Object.assign({ last: null, prompted: null }, s.backup || {});
    return s;
  } catch (e) {
    return defaults();
  }
}
let S = load();
// one-time: give existing phones the 5-day plan
if (S.plan !== PLAN_VERSION) { addPlanRoutines(); S.plan = PLAN_VERSION; try { localStorage.setItem(STORE_KEY, JSON.stringify(S)); } catch (e) {} }
function save() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(S)); }
  catch (e) { toast('Could not save. Your phone may be out of space.'); }
}
const ui = {
  tab: 'workout', progress: 'body', liftEx: null, liftRange: '3M',
  month: (() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); })(),
  overlay: null
};

/* ---------- data helpers ---------- */
const exById = (id) => S.exercises.find((e) => e.id === id) || { id, name: 'Deleted exercise', group: '', equipment: '', muscles: [] };
const sortedWorkouts = () => [...S.workouts].sort((a, b) => new Date(b.date) - new Date(a.date));
const unit = () => S.settings.unit;
function weekStart(d) { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; }
const sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
function dayLabel(iso) {
  const d = new Date(iso), now = new Date();
  if (sameDay(d, now)) return 'Today';
  if (sameDay(d, new Date(now - DAY))) return 'Yesterday';
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: d.getFullYear() === now.getFullYear() ? undefined : 'numeric' });
}
function ago(iso) {
  const days = Math.floor((weekStartDay(new Date()) - weekStartDay(new Date(iso))) / DAY);
  if (days <= 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 14) return days + ' days ago';
  if (days < 60) return Math.floor(days / 7) + ' weeks ago';
  return Math.floor(days / 30) + ' months ago';
}
function weekStartDay(d) { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; }
const allSets = (w) => w.exercises.flatMap((e) => e.sets);
/* exercise types: 'weight' (default), 'assisted' (less weight is better), 'cardio' (distance + time) */
const kindOf = (exId) => exById(exId).kind || 'weight';
const KIND_LABEL = { weight: 'Weight & reps', assisted: 'Assisted (less weight is better)', cardio: 'Distance & time (cardio)' };
const isCardioSet = (s) => s && 'd' in s;
const fits = (kind) => (s) => (kind === 'cardio') === isCardioSet(s);
const distUnit = () => (unit() === 'kg' ? 'km' : 'mi');
function parseTime(v) {
  // "25" = 25 min, "25:30" or "25.30" = 25 min 30 s, "25.5" = 25.5 min, "1:05:00" = 1 h 5 min
  const t = String(v).trim().replace(/,/g, '.');
  if (!t) return 0;
  const parts = t.split(/[:.]/);
  if (parts.some((x) => x !== '' && !/^\d+$/.test(x))) return 0;
  if (parts.length === 2 && parts[1].length !== 2) return Math.round(num(t) * 60);
  const n = parts.map((x) => +x || 0);
  if (n.length === 1) return n[0] * 60;
  if (n.length === 2) return n[0] * 60 + n[1];
  return n[0] * 3600 + n[1] * 60 + n[2];
}
function fmtTime(sec) {
  sec = Math.round(sec);
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), x = sec % 60;
  return h ? `${h}:${String(m).padStart(2, '0')}:${String(x).padStart(2, '0')}` : `${m}:${String(x).padStart(2, '0')}`;
}
const pace = (s) => (s.d > 0 && s.t > 0 ? s.t / s.d : 0);
const paceText = (s) => (pace(s) ? fmtTime(pace(s)) + ' /' + distUnit() : '');
function setText(kind, s) {
  if (kind === 'cardio') return [s.d ? fmt(s.d) + ' ' + distUnit() : '', s.t ? fmtTime(s.t) : '', paceText(s)].filter(Boolean).join(' · ');
  if (kind === 'assisted') return s.w ? `${fmt(s.w)} ${unit()} assist × ${s.r}` : `${s.r} reps, no assist`;
  return `${s.w ? fmt(s.w) + ' ' + unit() + ' × ' : ''}${s.r} reps`;
}
function shortSet(kind, s) {
  if (kind === 'cardio') return [s.d ? fmt(s.d) : '', s.t ? fmtTime(s.t) : ''].filter(Boolean).join(' · ') || '—';
  return `${s.w ? fmt(s.w) + ' × ' : ''}${s.r}`;
}
const liftSets = (w) => w.exercises.filter((e) => kindOf(e.exerciseId) !== 'cardio').flatMap((e) => e.sets.filter(fits('weight')));
const volume = (w) => w.exercises.filter((e) => kindOf(e.exerciseId) === 'weight').flatMap((e) => e.sets.filter(fits('weight'))).reduce((s, x) => s + x.w * x.r, 0);
const cardioSets = (w) => w.exercises.filter((e) => kindOf(e.exerciseId) === 'cardio').flatMap((e) => e.sets.filter(isCardioSet));
const distance = (w) => cardioSets(w).reduce((n, x) => n + (x.d || 0), 0);
function lastSets(exId, skipId) {
  const ok = fits(kindOf(exId));
  for (const w of sortedWorkouts()) {
    if (w.id === skipId) continue;
    const e = w.exercises.find((x) => x.exerciseId === exId);
    const sets = e ? e.sets.filter(ok) : [];
    if (sets.length) return sets;
  }
  return null;
}
// Higher score = better set. Assisted: less assistance wins, then more reps. Cardio: longer distance, then faster.
function score(s, kind) {
  if (kind === 'cardio') return (s.d || 0) * 1e6 - (s.t || 0) / 1e3;
  if (kind === 'assisted') return -s.w + s.r / 1000;
  return e1rm(s.w, s.r) + s.r / 1000;
}
function bestSet(sets, kind) { return sets.reduce((b, s) => (!b || score(s, kind) > score(b, kind) ? s : b), null); }
function lastSummary(exId) {
  const sets = lastSets(exId);
  if (!sets) return '';
  const kind = kindOf(exId);
  const b = bestSet(sets, kind);
  if (kind === 'cardio') return 'Last: ' + setText('cardio', b);
  if (kind === 'assisted') return `Last: ${sets.length} × ${b.r}${b.w ? ' @ ' + fmt(b.w) + ' assist' : ', no assist'}`;
  return `Last: ${sets.length} × ${b.r}${b.w ? ' @ ' + fmt(b.w) : ''}`;
}
function templateLastDone(t) {
  const w = sortedWorkouts().find((x) => x.templateId === t.id || x.name === t.name);
  return w ? ago(w.date) : '';
}

/* ---------- workout actions ---------- */
function newEntry(exId) {
  const last = lastSets(exId), cardio = kindOf(exId) === 'cardio';
  const n = last ? last.length : cardio ? 1 : S.settings.defaultSets;
  return { exerciseId: exId, sets: Array.from({ length: Math.max(1, n) }, () => blankSet(exId)) };
}
function blankSet(exId) { return kindOf(exId) === 'cardio' ? { d: '', t: '', done: false } : { w: '', r: '', done: false }; }
const filled = (s) => (isCardioSet(s) ? String(s.d).trim() !== '' || String(s.t).trim() !== '' : String(s.r).trim() !== '');
function prsFor(e, prevSets) {
  const kind = kindOf(e.exerciseId), out = [];
  const prev = prevSets.filter(fits(kind));
  if (!prev.length) return out;
  if (kind === 'cardio') {
    const far = bestSet(e.sets, kind), prevFar = Math.max(...prev.map((s) => s.d || 0));
    if (far.d > prevFar + 1e-9) out.push({ exerciseId: e.exerciseId, label: `Longest: ${fmt(far.d)} ${distUnit()}` });
    const paced = e.sets.filter(pace), prevPaced = prev.filter(pace);
    if (paced.length && prevPaced.length) {
      const fast = paced.reduce((a, b) => (pace(b) < pace(a) ? b : a));
      if (pace(fast) < Math.min(...prevPaced.map(pace)) - 1e-9) out.push({ exerciseId: e.exerciseId, label: `Fastest pace: ${paceText(fast)}` });
    }
    return out;
  }
  const b = bestSet(e.sets, kind);
  if (score(b, kind) > Math.max(...prev.map((s) => score(s, kind))) + 0.0001) {
    out.push({ exerciseId: e.exerciseId, w: b.w, r: b.r, label: kind === 'assisted' ? (b.w ? `${fmt(b.w)} ${unit()} assist × ${b.r}` : `${b.r} reps, no assist`) : undefined });
  }
  return out;
}
function startWorkout(name, exIds, templateId) {
  if (S.active) {
    if (!confirm('You already have a workout going. Throw it away and start a new one?')) { ui.tab = 'workout'; render(); return; }
  }
  S.active = { id: uid(), name: name || 'Workout', templateId: templateId || null, started: new Date().toISOString(), exercises: exIds.map(newEntry) };
  save();
  ui.tab = 'workout';
  ui.overlay = null;
  render();
  document.getElementById('view').scrollTop = 0;
}
function finishWorkout() {
  const a = S.active;
  const exercises = a.exercises.map((e) => ({
    exerciseId: e.exerciseId,
    sets: kindOf(e.exerciseId) === 'cardio'
      ? e.sets.filter((s) => s.done || filled(s)).map((s) => ({ d: num(s.d), t: parseTime(s.t) })).filter((s) => s.d > 0 || s.t > 0)
      : e.sets.filter((s) => s.done || filled(s)).map((s) => ({ w: num(s.w), r: Math.round(num(s.r)) })).filter((s) => s.r > 0)
  })).filter((e) => e.sets.length);
  if (!exercises.length) {
    if (confirm('No sets are logged yet. Throw this workout away?')) { S.active = null; save(); render(); }
    return;
  }
  const unchecked = a.exercises.some((e) => e.sets.some((s) => !s.done && !filled(s) && !(String(s.w || '').trim())));
  if (unchecked && !confirm('Some sets are empty. Finish anyway? Empty sets won\'t be saved.')) return;
  const prs = [];
  for (const e of exercises) prs.push(...prsFor(e, S.workouts.flatMap((w) => w.exercises.filter((x) => x.exerciseId === e.exerciseId).flatMap((x) => x.sets))));
  const w = { id: a.id, name: a.name, templateId: a.templateId, date: new Date().toISOString(), exercises, prs };
  S.workouts.push(w);
  S.active = null;
  save();
  ui.overlay = { type: 'complete', id: w.id };
  render();
}

/* ---------- views ---------- */
function viewHome() {
  const ws = weekStart(new Date());
  const week = S.workouts.filter((w) => new Date(w.date) >= ws);
  const sets = week.reduce((n, w) => n + allSets(w).length, 0);
  const vol = week.reduce((n, w) => n + volume(w), 0);
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
  const lastT = sortedWorkouts().map((w) => S.templates.findIndex((t) => t.id === w.templateId)).find((i) => i >= 0);
  const nextId = lastT === undefined ? null : S.templates[(lastT + 1) % S.templates.length].id;
  return `
  <div class="eyebrow">${esc(today)}</div>
  <h1 class="title" style="margin-top:4px">Ready to train?</h1>
  <div class="grid3" style="margin-top:18px">
    <div class="stat"><b class="num">${week.length}</b><span>Workouts this week</span></div>
    <div class="stat"><b class="num">${sets}</b><span>Sets this week</span></div>
    <div class="stat"><b class="num">${short(vol)}</b><span>${unit() === 'kg' ? 'Kg' : 'Lbs'} lifted</span></div>
  </div>
  <button class="btn primary block big" style="margin-top:18px" data-act="startEmpty">${svg(ICON.plus, 2.5)}Start empty workout</button>
  <div class="section"><h2>My routines</h2><button class="link" data-act="newTemplate">+ New</button></div>
  <div class="stack tpls">
    ${S.templates.length ? S.templates.map((t) => `
      <div class="card tpl" style="padding:0">
        <button class="tpl" data-act="templateMenu" data-id="${t.id}" aria-label="Options for ${esc(t.name)}">
          <div class="info">
            <div><span class="name">${esc(t.name)}</span>${t.id === nextId ? '<span class="badge">Up next</span>' : ''}<span class="when">${esc(templateLastDone(t))}</span></div>
            <div class="list">${t.exercises.length ? esc(t.exercises.map((id) => exById(id).name).join(', ')) : 'No exercises yet'}</div>
          </div>
        </button>
        <button class="iconbtn round" style="margin-right:14px" data-act="startTemplate" data-id="${t.id}" aria-label="Start ${esc(t.name)}">${PLAY}</button>
      </div>`).join('') : `<div class="empty">No routines yet. Tap <b>+ New</b> to make one, or save a finished workout as a routine.</div>`}
  </div>`;
}

function viewActive() {
  const a = S.active;
  return `
  <div class="row" style="align-items:flex-end">
    <div style="min-width:0">
      <div class="eyebrow accent">In progress</div>
      <button class="title" style="margin-top:4px;text-align:left;max-width:100%" data-act="renameActive" aria-label="Rename workout, currently ${esc(a.name)}">${esc(a.name)}</button>
    </div>
    <button class="btn primary pill" data-act="finish">Finish</button>
  </div>
  <div class="stack" style="margin-top:18px;gap:14px">
    ${a.exercises.map((e, i) => exerciseCard(e, i)).join('')}
    <button class="btn dashed block" data-act="openAdd">+ Add exercise</button>
    <button class="link danger" style="align-self:center" data-act="cancelWorkout">Cancel workout</button>
  </div>`;
}
function exerciseCard(e, i) {
  const x = exById(e.exerciseId);
  const last = lastSets(e.exerciseId) || [];
  const kind = kindOf(e.exerciseId);
  if (kind === 'cardio') return cardioCard(e, i, x, last);
  const u = kind === 'assisted' ? 'ASSIST' : unit().toUpperCase();
  return `
  <div class="card ex ${kind}">
    <div class="ex-head">
      <div style="min-width:0"><div class="ex-name">${esc(x.name)}</div><div class="ex-last">${esc(lastSummary(e.exerciseId) || x.equipment)}</div></div>
      <button class="iconbtn" data-act="exMenu" data-i="${i}" aria-label="Options for ${esc(x.name)}">${DOTS}</button>
    </div>
    <div class="sets-head"><div style="padding-left:8px">SET</div><div>PREVIOUS</div><div style="text-align:center">${u}</div><div style="text-align:center">REPS</div><div></div></div>
    ${e.sets.map((s, j) => {
      const p = last[j] || (j > 0 ? { w: num(e.sets[j - 1].w) || '', r: num(e.sets[j - 1].r) || 10, cur: true } : { w: '', r: 10 });
      const prevTxt = last[j] ? shortSet(kind, last[j]) : '—';
      return `
      <div class="set ${s.done ? 'done' : ''}">
        <div class="n">${j + 1}</div>
        <div class="prev">${prevTxt}</div>
        <input type="text" inputmode="decimal" enterkeyhint="next" aria-label="${esc(x.name)} set ${j + 1} ${kind === 'assisted' ? 'assistance weight' : 'weight'}" data-in="w" data-i="${i}" data-j="${j}" value="${esc(s.w)}" placeholder="${p && p.w !== '' ? esc(fmt(p.w)) : ''}">
        <input type="text" inputmode="numeric" enterkeyhint="done" aria-label="${esc(x.name)} set ${j + 1} reps" data-in="r" data-i="${i}" data-j="${j}" value="${esc(s.r)}" placeholder="${p && p.r !== '' ? esc(p.r) : ''}">
        <button class="check" data-act="toggleSet" data-i="${i}" data-j="${j}" aria-pressed="${s.done}" aria-label="Set ${j + 1} done">${svg(ICON.check, 3)}</button>
      </div>`;
    }).join('')}
    <div class="ex-foot">
      <button data-act="addSet" data-i="${i}">+ Add set</button>
      ${e.sets.length > 1 ? `<button data-act="removeSet" data-i="${i}">− Remove set</button>` : ''}
    </div>
  </div>`;
}
function cardioCard(e, i, x, last) {
  const du = distUnit().toUpperCase();
  return `
  <div class="card ex cardio">
    <div class="ex-head">
      <div style="min-width:0"><div class="ex-name">${esc(x.name)}</div><div class="ex-last">${esc(lastSummary(e.exerciseId) || x.equipment)}</div></div>
      <button class="iconbtn" data-act="exMenu" data-i="${i}" aria-label="Options for ${esc(x.name)}">${DOTS}</button>
    </div>
    <div class="sets-head"><div style="padding-left:8px">${e.sets.length > 1 ? 'PART' : ''}</div><div>PREVIOUS</div><div style="text-align:center">${du}</div><div style="text-align:center">TIME</div><div></div></div>
    ${e.sets.map((s, j) => {
      const p = last[j];
      const live = { d: num(s.d), t: parseTime(s.t) };
      return `
      <div class="set ${s.done ? 'done' : ''}">
        <div class="n">${e.sets.length > 1 ? j + 1 : ''}</div>
        <div class="prev">${p ? shortSet('cardio', p) : '—'}${pace(live) ? `<span class="pace">${paceText(live)}</span>` : ''}</div>
        <input type="text" inputmode="decimal" enterkeyhint="next" aria-label="${esc(x.name)} distance in ${distUnit() === 'mi' ? 'miles' : 'kilometers'}" data-in="d" data-i="${i}" data-j="${j}" value="${esc(s.d)}" placeholder="${p && p.d ? esc(fmt(p.d)) : /run/i.test(x.name) ? '1' : '0.0'}">
        <input type="text" inputmode="decimal" enterkeyhint="done" aria-label="${esc(x.name)} time, minutes and seconds" data-in="t" data-i="${i}" data-j="${j}" value="${esc(s.t)}" placeholder="${p && p.t ? esc(fmtTime(p.t)) : 'mm:ss'}">
        <button class="check" data-act="toggleSet" data-i="${i}" data-j="${j}" aria-pressed="${s.done}" aria-label="${esc(x.name)} done">${svg(ICON.check, 3)}</button>
      </div>`;
    }).join('')}
    <div class="ex-foot">
      <button data-act="addSet" data-i="${i}">+ Add part</button>
      ${e.sets.length > 1 ? `<button data-act="removeSet" data-i="${i}">− Remove part</button>` : ''}
    </div>
  </div>`;
}

function viewHistory() {
  const m = ui.month, now = new Date();
  const year = m.getFullYear(), mon = m.getMonth();
  const daysIn = new Date(year, mon + 1, 0).getDate();
  const lead = (new Date(year, mon, 1).getDay() + 6) % 7;
  const inMonth = S.workouts.filter((w) => { const d = new Date(w.date); return d.getFullYear() === year && d.getMonth() === mon; });
  const onDays = new Set(inMonth.map((w) => new Date(w.date).getDate()));
  let cells = '';
  for (let i = 0; i < lead; i++) cells += '<div class="d blank"></div>';
  for (let d = 1; d <= daysIn; d++) {
    const date = new Date(year, mon, d);
    const cls = sameDay(date, now) ? 'today' : onDays.has(d) ? 'on' : date > now ? 'future' : '';
    cells += onDays.has(d)
      ? `<button class="d ${cls}" data-act="openDay" data-day="${d}" aria-label="Workouts on ${date.toDateString()}">${d}</button>`
      : `<div class="d ${cls}">${d}</div>`;
  }
  const list = sortedWorkouts();
  const ws = weekStart(now), lws = new Date(ws - 7 * DAY);
  const groups = [];
  for (const w of list) {
    const d = new Date(w.date);
    const key = d >= ws ? 'This week' : d >= lws ? 'Last week' : d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    let g = groups.find((x) => x.key === key);
    if (!g) groups.push(g = { key, items: [] });
    g.items.push(w);
  }
  return `
  <h1 class="title">History</h1>
  <div class="split"><div><div class="card" style="margin-top:16px">
    <div class="row" style="margin-bottom:10px">
      <button class="iconbtn" data-act="month" data-d="-1" aria-label="Previous month">${svg(ICON.left, 2.5)}</button>
      <div style="text-align:center"><div style="font-weight:700">${m.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</div>
        <div class="small muted">${inMonth.length} workout${inMonth.length === 1 ? '' : 's'}</div></div>
      <button class="iconbtn" data-act="month" data-d="1" aria-label="Next month">${svg(ICON.right, 2.5)}</button>
    </div>
    <div class="cal">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((x) => `<div class="dow">${x}</div>`).join('')}${cells}</div>
  </div></div><div>
  ${groups.length ? groups.map((g) => `
    <div class="label">${esc(g.key)}</div>
    <div class="stack" style="gap:8px">${g.items.map(workoutCard).join('')}</div>`).join('')
    : `<div class="empty">Your finished workouts will show up here.</div>`}</div></div>`;
}
function workoutCard(w) {
  const pr = (w.prs || []).length;
  return `<button class="card wcard" data-act="openWorkout" data-id="${w.id}">
    <div class="row"><span style="font-size:16px;font-weight:700">${esc(w.name)}</span>${pr ? `<span class="badge">${pr} PR${pr > 1 ? 's' : ''}</span>` : ''}</div>
    <div class="meta"><span>${esc(dayLabel(w.date))}</span><span>${w.exercises.length} exercise${w.exercises.length === 1 ? '' : 's'}</span><span>${allSets(w).length} sets</span>${volume(w) ? `<span>${fmt(volume(w))} ${unit()}</span>` : ''}${distance(w) ? `<span>${fmt(distance(w))} ${distUnit()}</span>` : ''}</div>
  </button>`;
}

/* body map */
const FIG_BASE = [[41, 4, 18, 20, 9], [46, 22, 8, 10, 2], [33, 30, 34, 66, 12], [20, 36, 11, 60, 5.5], [69, 36, 11, 60, 5.5], [21, 96, 9, 9, 4.5], [70, 96, 9, 9, 4.5], [35, 90, 14, 96, 7], [51, 90, 14, 96, 7]];
const pair = (k, cx, cy, rx, ry) => [[k, cx, cy, rx, ry], [k, 100 - cx, cy, rx, ry]];
const FIG_FRONT = [...pair('shoulders', 29, 41, 7, 7), ...pair('chest', 42, 49, 8, 7), ['abs', 50, 73, 7, 15], ...pair('biceps', 25.5, 59, 4.5, 9), ...pair('forearms', 25.5, 82, 4, 9), ...pair('quads', 42, 121, 6.5, 20), ...pair('calves', 42, 163, 5, 15)];
const FIG_BACK = [['traps', 50, 36, 11, 6], ...pair('shoulders', 29, 41, 7, 7), ...pair('lats', 42, 57, 7, 12), ['lowerBack', 50, 79, 6, 9], ...pair('triceps', 25.5, 59, 4.5, 9), ...pair('forearms', 25.5, 82, 4, 9), ...pair('glutes', 43, 99, 7, 8), ...pair('hamstrings', 42, 128, 6.5, 17), ...pair('calves', 42, 163, 5, 15)];
const LEVEL_OP = [1, 0.3, 0.6, 1];
const level = (n) => (n === 0 ? 0 : n <= 3 ? 1 : n <= 8 ? 2 : 3);
function figure(shapes, levels, id, label) {
  const parts = shapes.map(([k, cx, cy, rx, ry]) => {
    const L = levels[k];
    return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${L === 0 ? `url(#${id})` : 'var(--accent)'}" fill-opacity="${LEVEL_OP[L]}" stroke="var(--card)" stroke-width="0.8"/>`;
  }).join('');
  return `<div class="fig"><svg width="116" height="220" viewBox="0 0 100 190" aria-hidden="true">
    <defs><pattern id="${id}" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><rect width="3" height="3" fill="#4A2A12"/><rect width="1.5" height="3" fill="#FB923C"/></pattern></defs>
    ${FIG_BASE.map(([x, y, w, h, r]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="#2A2D34"/>`).join('')}${parts}</svg>${label}</div>`;
}
function muscleCounts(days) {
  const since = Date.now() - days * DAY;
  const counts = Object.fromEntries(Object.keys(MUSCLE_NAMES).map((k) => [k, 0]));
  const recent = S.workouts.filter((w) => new Date(w.date) >= since);
  for (const w of recent) for (const e of w.exercises) for (const m of exById(e.exerciseId).muscles) if (m in counts) counts[m] += e.sets.length;
  return { counts, n: recent.length };
}
function viewBodyMap() {
  const { counts, n } = muscleCounts(14);
  const levels = Object.fromEntries(Object.entries(counts).map(([k, v]) => [k, level(v)]));
  const missing = Object.keys(MUSCLE_NAMES).filter((k) => counts[k] === 0);
  const desc = Object.keys(MUSCLE_NAMES).map((k) => `${MUSCLE_NAMES[k]}: ${counts[k]} sets`).join(', ');
  const suggestions = (k) => S.exercises.filter((e) => e.muscles[0] === k).slice(0, 2).concat(S.exercises.filter((e) => e.muscles[0] !== k && e.muscles.includes(k))).slice(0, 2);
  return `<div class="split">
  <div><div class="card" style="margin-top:12px;padding:14px 16px 12px">
    <div class="row"><b style="font-size:15px">Muscles worked</b><span class="small muted">Last 2 weeks · ${n} workout${n === 1 ? '' : 's'}</span></div>
    <div class="figs" role="img" aria-label="Body map. ${esc(desc)}">${figure(FIG_FRONT, levels, 'mf', 'Front')}${figure(FIG_BACK, levels, 'mb', 'Back')}</div>
    <div class="legend">
      <span><svg width="12" height="12" aria-hidden="true"><defs><pattern id="lm" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><rect width="3" height="3" fill="#4A2A12"/><rect width="1.5" height="3" fill="#FB923C"/></pattern></defs><rect width="12" height="12" rx="3" fill="url(#lm)"/></svg>Missed</span>
      <span><i class="sw" style="opacity:.3"></i>Light</span><span><i class="sw" style="opacity:.6"></i>Some</span><span><i class="sw"></i>A lot</span>
    </div>
  </div></div><div>
  ${n === 0 ? `<div class="empty">Finish a workout and your body map fills in here. Striped areas are muscles you haven't trained in the last 2 weeks.</div>` : `
  <div class="section" style="margin-top:20px"><h2 style="font-size:17px">Missing from your routine</h2><span class="small" style="color:var(--warn)">${missing.length} area${missing.length === 1 ? '' : 's'}</span></div>
  <div class="stack" style="gap:8px">
    ${missing.length ? missing.map((k) => `
      <div class="card gap-card">
        <div class="row"><b style="font-size:15px">${MUSCLE_NAMES[k]}</b><span class="small" style="color:var(--warn)">0 sets in 2 weeks</span></div>
        <div class="chips">${suggestions(k).map((e) => `<button class="chip" data-act="suggest" data-id="${e.id}"><b>+</b>${esc(e.name)}</button>`).join('')}</div>
      </div>`).join('') : `<div class="card empty" style="padding:20px">You trained every muscle group in the last 2 weeks. Nice work.</div>`}
  </div>`}</div></div>`;
}

function viewLifts() {
  const used = [];
  for (const w of sortedWorkouts()) for (const e of w.exercises) if (!used.includes(e.exerciseId)) used.push(e.exerciseId);
  if (!used.length) return `<div class="empty" style="margin-top:20px">Log a few workouts and your strength chart shows up here.</div>`;
  if (!used.includes(ui.liftEx)) ui.liftEx = used[0];
  const exId = ui.liftEx;
  const spans = { '1M': 31, '3M': 92, '1Y': 366, All: 1e6 };
  const since = Date.now() - spans[ui.liftRange] * DAY;
  const all = S.workouts.map((w) => ({ w, e: w.exercises.find((x) => x.exerciseId === exId) })).filter((x) => x.e).sort((a, b) => new Date(a.w.date) - new Date(b.w.date));
  const kind = kindOf(exId);
  all.forEach((x) => { x.sets = x.e.sets.filter(fits(kind)); });
  const has = all.filter((x) => x.sets.length);
  const pickerHtml = `
  <div class="row" style="margin-top:12px;flex-wrap:wrap;gap:8px">
    <select class="select" data-in="liftEx" aria-label="Exercise">${used.map((id) => `<option value="${id}" ${id === exId ? 'selected' : ''}>${esc(exById(id).name)}</option>`).join('')}</select>
    <div class="seg light">${['1M', '3M', '1Y', 'All'].map((r) => `<button data-act="range" data-r="${r}" aria-pressed="${r === ui.liftRange}">${r}</button>`).join('')}</div>
  </div>`;
  if (!has.length) return pickerHtml + `<div class="empty">No ${esc(exById(exId).name)} sets logged as ${esc(KIND_LABEL[kind].toLowerCase())} yet.</div>`;
  if (kind !== 'weight') return pickerHtml + statsOther(kind, exId, has, since);
  all.splice(0, all.length, ...has);
  all.forEach((x) => { x.e = Object.assign({}, x.e, { sets: x.sets }); });
  const allSetsEx = all.flatMap((x) => x.e.sets);
  const bw = allSetsEx.every((s) => !s.w);
  const u = bw ? 'reps' : unit();
  const pts = all.filter((x) => new Date(x.w.date) >= since).map((x) => { const b = bestSet(x.e.sets); return { date: x.w.date, v: bw ? b.r : Math.round(e1rm(b.w, b.r)), b, u }; });
  const heaviest = Math.max(...allSetsEx.map((s) => s.w));
  const best = bestSet(allSetsEx);
  const bestVol = Math.max(...all.map((x) => x.e.sets.reduce((s, z) => s + z.w * z.r, 0)));
  ui.chart = pts;
  const latest = pts.length ? pts[pts.length - 1].v : null;
  const delta = pts.length > 1 ? latest - pts[0].v : 0;
  const since1 = pts.length > 1 ? new Date(pts[0].date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '';
  return pickerHtml + `
  <div class="split lifts"><div><div class="card" style="margin-top:12px;padding:14px 16px 12px">
    <div class="small muted">${bw ? 'Most reps in one set' : 'Estimated 1-rep max'}</div>
    ${latest === null ? `<div class="empty">No ${esc(exById(exId).name)} sets in this time range.</div>` : `
    <div style="display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;margin-top:4px">
      <span class="hero num">${fmt(latest)}<span style="font-size:18px;color:var(--muted)"> ${u}</span></span>
      ${delta ? `<span class="up">${delta > 0 ? '▲' : '▼'} ${fmt(Math.abs(delta))} ${u} since ${since1}</span>` : ''}
    </div>
    ${chartSvg(pts)}`}
  </div></div>
  <div class="grid2" style="margin-top:12px">
    <div class="stat"><span>${bw ? 'Total reps' : 'Heaviest weight'}</span><b class="num" style="font-size:20px">${bw ? allSetsEx.reduce((n, z) => n + z.r, 0) : fmt(heaviest) + ' ' + unit()}</b></div>
    <div class="stat"><span>Best set</span><b class="num" style="font-size:20px">${best.w ? fmt(best.w) + ' × ' : ''}${best.r}${best.w ? '' : ' reps'}</b></div>
    <div class="stat"><span>Best session volume</span><b class="num" style="font-size:20px">${fmt(bestVol)} ${unit()}</b></div>
    <div class="stat"><span>Times trained</span><b class="num" style="font-size:20px">${all.length}</b></div>
  </div></div>`;
}
function statsOther(kind, exId, all, since) {
  const sets = all.flatMap((x) => x.sets);
  const du = distUnit();
  let pts, title, u, tiles, lowerBetter = false;
  if (kind === 'assisted') {
    u = unit(); title = 'Least assistance in a session (lower is better)'; lowerBetter = true;
    pts = all.filter((x) => new Date(x.w.date) >= since).map((x) => { const b = bestSet(x.sets, kind); return { date: x.w.date, v: b.w, b, u, tip: shortSet(kind, b) + (b.w ? ' assist' : ' no assist') }; });
    const best = bestSet(sets, kind);
    const least = Math.min(...sets.map((s) => s.w));
    tiles = [['Least assistance', least ? fmt(least) + ' ' + u : 'None'], ['Best set', best.w ? fmt(best.w) + ' × ' + best.r : best.r + ' reps, no assist'],
      ['Most reps in a set', Math.max(...sets.map((s) => s.r))], ['Times trained', all.length]];
  } else {
    u = du; title = 'Distance per session';
    pts = all.filter((x) => new Date(x.w.date) >= since).map((x) => { const d = x.sets.reduce((n, s) => n + (s.d || 0), 0), t = x.sets.reduce((n, s) => n + (s.t || 0), 0);
      return { date: x.w.date, v: Math.round(d * 100) / 100, u, tip: setText('cardio', { d, t }) }; });
    const paced = sets.filter(pace);
    const fast = paced.length ? paced.reduce((a, b) => (pace(b) < pace(a) ? b : a)) : null;
    tiles = [['Longest', fmt(Math.max(...sets.map((s) => s.d || 0))) + ' ' + du], ['Fastest pace', fast ? paceText(fast) : '—'],
      ['Total distance', fmt(sets.reduce((n, s) => n + (s.d || 0), 0)) + ' ' + du], ['Times done', all.length]];
  }
  ui.chart = pts;
  const latest = pts.length ? pts[pts.length - 1].v : null;
  const delta = pts.length > 1 ? latest - pts[0].v : 0;
  const better = lowerBetter ? delta < 0 : delta > 0;
  const since1 = pts.length > 1 ? new Date(pts[0].date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '';
  return `<div class="split lifts"><div><div class="card" style="margin-top:12px;padding:14px 16px 12px">
    <div class="small muted">${title}</div>
    ${latest === null ? `<div class="empty">No ${esc(exById(exId).name)} in this time range.</div>` : `
    <div style="display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;margin-top:4px">
      <span class="hero num">${fmt(latest)}<span style="font-size:18px;color:var(--muted)"> ${u}</span></span>
      ${delta ? `<span class="up" style="${better ? '' : 'color:var(--muted)'}">${delta > 0 ? '▲' : '▼'} ${fmt(Math.abs(delta))} ${u} since ${since1}</span>` : ''}
    </div>
    ${chartSvg(pts, title)}`}
  </div></div>
  <div class="grid2" style="margin-top:12px">${tiles.map(([k, v]) => `<div class="stat"><span>${k}</span><b class="num" style="font-size:20px">${esc(String(v))}</b></div>`).join('')}</div></div>`;
}
function chartSvg(pts, title) {
  const W = 320, H = 160, L = 34, R = 10, T = 12, B = 22;
  const vals = pts.map((p) => p.v);
  let lo = Math.min(...vals), hi = Math.max(...vals);
  const step = hi <= 20 ? 1 : 5;
  const pad = Math.max(step, (hi - lo) * 0.15); lo = Math.max(0, Math.floor((lo - pad) / step) * step); hi = Math.ceil((hi + pad) / step) * step;
  const t0 = new Date(pts[0].date).getTime(), t1 = new Date(pts[pts.length - 1].date).getTime();
  const x = (p) => pts.length === 1 ? (L + W - R) / 2 : L + (new Date(p.date).getTime() - t0) / (t1 - t0 || 1) * (W - R - L);
  const y = (v) => H - B - (v - lo) / (hi - lo) * (H - B - T);
  ui.chartGeom = pts.map((p) => ({ x: x(p), y: y(p.v) }));
  const ticks = [lo, (lo + hi) / 2, hi].map((v) => Math.round(v));
  const last = pts[pts.length - 1];
  const fmtD = (t) => new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  return `<div class="chart" data-chart>
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(title || (pts[0].u === 'reps' ? 'Most reps' : 'Estimated 1-rep max'))} over time, from ${pts[0].v} to ${last.v} ${pts[0].u}">
      ${ticks.map((v) => `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="#262930"/><text x="0" y="${y(v) + 4}" fill="#8F96A0" font-size="11">${v}</text>`).join('')}
      <text x="${L}" y="${H - 4}" fill="#8F96A0" font-size="11">${fmtD(t0)}</text>
      <text x="${W - R}" y="${H - 4}" fill="#8F96A0" font-size="11" text-anchor="end">${fmtD(t1)}</text>
      <polyline points="${pts.map((p) => x(p).toFixed(1) + ',' + y(p.v).toFixed(1)).join(' ')}" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
      <line id="cross" x1="0" x2="0" y1="${T}" y2="${H - B}" stroke="#5A6070" stroke-dasharray="3 3" visibility="hidden"/>
      <circle id="dot" r="5" cx="${x(last)}" cy="${y(last.v)}" fill="var(--accent)" stroke="var(--card)" stroke-width="2"/>
    </svg><div class="tip" id="tip" hidden></div></div>`;
}

function viewProgress() {
  return `
  <h1 class="title">Progress</h1>
  <div class="seg wide" style="margin-top:14px">
    <button data-act="pview" data-v="body" aria-pressed="${ui.progress === 'body'}" style="${ui.progress === 'body' ? 'background:var(--text);color:var(--ink)' : ''}">Body map</button>
    <button data-act="pview" data-v="lifts" aria-pressed="${ui.progress === 'lifts'}" style="${ui.progress === 'lifts' ? 'background:var(--text);color:var(--ink)' : ''}">Exercises</button>
  </div>
  ${ui.progress === 'body' ? viewBodyMap() : viewLifts()}`;
}

function viewSettings() {
  const st = S.settings;
  const custom = S.exercises.filter((e) => !e.builtin).length;
  return `
  <h1 class="title">Settings</h1>
  <div class="label">General</div>
  <div class="card list">
    <div class="lrow"><span style="font-weight:600">Theme color</span>
      <div style="display:flex;gap:8px" role="radiogroup" aria-label="Theme color">
        <button class="theme-opt" role="radio" aria-checked="${st.theme === 'green'}" data-act="theme" data-v="green"><i style="background:#C6F432"></i>Green</button>
        <button class="theme-opt" role="radio" aria-checked="${st.theme === 'pink'}" data-act="theme" data-v="pink"><i style="background:#F472B6"></i>Pink</button>
      </div></div>
    <div class="lrow"><span style="font-weight:600">Units</span>
      <div class="seg"><button data-act="unit" data-v="lbs" aria-pressed="${st.unit === 'lbs'}">lbs</button><button data-act="unit" data-v="kg" aria-pressed="${st.unit === 'kg'}">kg</button></div></div>
    <div class="lrow" style="min-height:60px"><span style="font-weight:600">Sets for a new exercise</span>
      <div class="stepper"><button data-act="defSets" data-d="-1" aria-label="Fewer sets">−</button><b class="num">${st.defaultSets}</b><button data-act="defSets" data-d="1" aria-label="More sets">+</button></div></div>
  </div>
  <div class="label">Library</div>
  <div class="card list">
    <button class="lrow" data-act="manageExercises"><span style="font-weight:600">My custom exercises</span><span class="muted" style="display:flex;align-items:center;gap:4px">${custom}<span style="width:16px;height:16px;display:inline-flex">${svg(ICON.right, 2.5)}</span></span></button>
  </div>
  <div class="label">Routines</div>
  <div class="card list">
    <button class="lrow" data-act="addPlan" style="font-weight:600;color:var(--accent)">Reset the 5-day gym plan<span class="small muted" style="font-weight:500">Day 1 to 5, with your mile run and abs</span></button>
    <button class="lrow" data-act="shareRoutines" style="font-weight:600">Share my routines</button>
    <label class="lrow" style="font-weight:600;cursor:pointer">Import routines from a file<input type="file" accept="application/json,.json" data-in="importRoutines" hidden></label>
  </div>
  ${installHtml()}
  <div class="label">Your data</div>
  <div class="card list">
    <button class="lrow" data-act="backup" style="font-weight:600">Back up workouts to a file<span class="small muted" style="font-weight:500">${S.backup.last ? 'Last: ' + dayLabel(S.backup.last) : 'Never backed up'}</span></button>
    <label class="lrow" style="font-weight:600;cursor:pointer">Restore from a backup<input type="file" accept="application/json,.json" data-in="restore" hidden></label>
    <button class="lrow danger" data-act="wipe" style="font-weight:600">Delete all workouts</button>
  </div>
  <p class="small muted" style="padding:12px 4px 0;line-height:1.5">Your workouts are saved only on this device, in this browser. Back them up now and then so you don't lose them. ${S.workouts.length} workout${S.workouts.length === 1 ? '' : 's'} saved.</p>`;
}

/* ---------- backup prompt ---------- */
// Due once a month: 30 days (with at least one new workout) since the last backup or the last time we asked.
function backupMarker() {
  const t = [S.backup.last, S.backup.prompted].filter(Boolean).map((d) => new Date(d).getTime());
  return t.length ? Math.max(...t) : null;
}
function backupInfo() {
  const m = backupMarker();
  const since = S.workouts.filter((w) => m === null || new Date(w.date).getTime() > m);
  const start = m !== null ? m : (since.length ? Math.min(...since.map((w) => new Date(w.date).getTime())) : Date.now());
  const days = Math.floor((Date.now() - start) / DAY);
  const unsaved = S.workouts.filter((w) => !S.backup.last || new Date(w.date) > new Date(S.backup.last)).length;
  return { count: since.length, days, unsaved, due: since.length >= 1 && days >= 30 };
}
function maybePromptBackup() {
  if (S.active || ui.overlay || !backupInfo().due) return;
  ui.overlay = { type: 'backup' };
  renderOverlay();
}
function backupSheet(o) {
  const info = backupInfo();
  const last = S.backup.last ? Math.max(0, Math.floor((Date.now() - new Date(S.backup.last).getTime()) / DAY)) : null;
  if (o.saved) {
    const next = new Date(Date.now() + 30 * DAY).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    return `<div class="scrim"><div class="sheet page" role="dialog" aria-modal="true" aria-label="Backed up">
      <div class="sheet-body" style="display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center">
        <div class="done-hero"><div class="ok" style="width:80px;height:80px;border-radius:40px">${svg(ICON.check, 3).replace('<svg', '<svg width="40" height="40"')}</div>
        <h1 class="title" style="margin-top:12px">Backed up</h1>
        <p class="muted" style="font-size:16px;line-height:1.5;max-width:320px;margin:4px 0 0">Your workouts are saved to a file. Next backup: ${next}.</p>
        <button class="btn secondary" style="margin-top:20px" data-act="close">Back to my workouts</button></div>
      </div></div></div>`;
  }
  return `<div class="scrim"><div class="sheet page" role="dialog" aria-modal="true" aria-label="Back up your workouts">
    <div class="sheet-body" style="display:flex;flex-direction:column;padding-top:40px">
      <div style="width:72px;height:72px;border-radius:24px;background:var(--accent-badge);color:var(--accent);display:flex;align-items:center;justify-content:center">
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"/><path d="M12 8v6M9 11l3 3 3-3"/></svg></div>
      <div class="eyebrow accent" style="margin-top:22px">Backup time</div>
      <h1 class="title" style="margin-top:6px">Save a copy of your workouts</h1>
      <p class="muted" style="font-size:16px;line-height:1.5;margin:12px 0 0">Your workouts only live in this browser. If its data gets cleared, they're gone. A backup file lets you get them back.</p>
      <div class="grid2" style="margin-top:22px">
        <div class="stat"><b class="num" style="font-size:26px">${info.unsaved}</b><span>Workout${info.unsaved === 1 ? '' : 's'} not backed up</span></div>
        <div class="stat"><b class="num" style="font-size:26px">${last === null ? 'Never' : last + ' day' + (last === 1 ? '' : 's')}</b><span>${last === null ? 'Backed up so far' : 'Since your last backup'}</span></div>
      </div>
      <div class="card" style="margin-top:16px;display:flex;flex-direction:column;gap:10px">
        <b style="font-size:14px">How it works</b>
        ${['Tap Save backup file below.', 'Choose where to keep it: Files, iCloud Drive, Google Drive or your computer.', 'Wiped or new device? Settings → Restore from a backup.']
          .map((t, i) => `<div style="display:flex;gap:12px;align-items:flex-start;font-size:14px;line-height:1.4;color:#D6DAE0"><span style="width:24px;height:24px;flex-shrink:0;border-radius:12px;background:var(--field);font-size:12px;font-weight:700;display:flex;align-items:center;justify-content:center">${i + 1}</span>${t}</div>`).join('')}
      </div>
      <div style="flex:1;min-height:16px"></div>
    </div>
    <div class="sheet-foot" style="border:0;display:flex;flex-direction:column;align-items:center;gap:4px">
      <button class="btn primary block" style="height:58px;font-size:18px" data-act="backupNow">${svg('M12 3v12M7 10l5 5 5-5M5 21h14', 2.5).replace('<svg', '<svg width="22" height="22"')}Save backup file</button>
      <button class="link" style="color:var(--muted)" data-act="skipBackup">Not now</button>
    </div></div></div>`;
}
async function doBackup() {
  return shareFile(S, `workouts-backup-${new Date().toISOString().slice(0, 10)}.json`, 'Workout backup');
}
function markBackedUp() { S.backup.last = new Date().toISOString(); S.backup.prompted = S.backup.last; save(); }

/* ---------- install ---------- */
let installEvent = null;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvent = e; if (ui.tab === 'settings') render(); });
window.addEventListener('appinstalled', () => { installEvent = null; toast('App installed'); if (ui.tab === 'settings') render(); });
function installHtml() {
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  if (standalone) return '';
  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const mac = /Macintosh/.test(ua) && !ios;
  const safari = /Safari/.test(ua) && !/Chrome|Chromium|CriOS|FxiOS|Edg|OPR|Firefox/.test(ua);
  let body;
  if (installEvent) body = `<button class="lrow" data-act="install" style="font-weight:600;color:var(--accent)">Install this app on this device</button>`;
  else if (ios) body = `<div class="lrow small muted" style="line-height:1.5"><span>Tap <b style="color:var(--text)">Share</b> → <b style="color:var(--text)">Add to Home Screen</b> to get an app icon.${safari ? '' : ' Use Safari if you don’t see that option.'}</span></div>`;
  else if (mac && safari) body = `<div class="lrow small muted" style="line-height:1.5"><span>In Safari's menu bar, choose <b style="color:var(--text)">File → Add to Dock</b> to use it like an app.</span></div>`;
  else body = `<div class="lrow small muted" style="line-height:1.5"><span>To use it like an app, open this page in Chrome or Edge and choose <b style="color:var(--text)">Install</b> in the address bar. Or just bookmark it.</span></div>`;
  return `<div class="label">Get the app</div><div class="card list">${body}</div>`;
}

/* ---------- overlays ---------- */
function overlayHtml() {
  const o = ui.overlay;
  if (!o) return '';
  if (o.type === 'actions') {
    return `<div class="scrim" data-act="closeScrim"><div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(o.title)}"><div class="actions">
      <div class="title2">${esc(o.title)}</div>
      ${o.items.map((it, i) => `<button data-act="act" data-i="${i}" class="${it.danger ? 'danger' : ''}">${esc(it.label)}</button>`).join('')}
      <button class="cancel" data-act="close">Cancel</button></div></div></div>`;
  }
  if (o.type === 'add') return addSheet(o);
  if (o.type === 'complete') return completeSheet(o);
  if (o.type === 'workout') return workoutSheet(o);
  if (o.type === 'custom') return customSheet();
  if (o.type === 'backup') return backupSheet(o);
  return '';
}
function addList(o) {
  const q = (o.q || '').trim().toLowerCase();
  const pool = S.exercises.filter((e) => (o.group === 'All' || e.group === o.group) && (!q || e.name.toLowerCase().includes(q)));
  const recentIds = [];
  for (const w of sortedWorkouts()) for (const e of w.exercises) if (!recentIds.includes(e.exerciseId) && recentIds.length < 5) recentIds.push(e.exerciseId);
  const recent = !q && o.group === 'All' ? recentIds.map(exById).filter((e) => e.group) : [];
  const item = (e) => `<button class="pick" data-act="pick" data-id="${e.id}" aria-pressed="${o.sel.includes(e.id)}">
    <div class="ini">${esc(e.name.split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase())}</div>
    <div class="txt"><b>${esc(e.name)}</b><span>${esc(e.group)} · ${esc(e.equipment)}</span></div><div class="tick">${svg(ICON.check, 3.5)}</div></button>`;
  const sorted = [...pool].sort((a, b) => a.name.localeCompare(b.name));
  return (recent.length ? `<div class="label">Recent</div>${recent.map(item).join('')}<div class="label">All exercises</div>` : '')
    + (sorted.length ? sorted.map(item).join('') : `<div class="empty">No match. Tap <b>New</b> to add “${esc(o.q)}” as your own exercise.</div>`);
}
function addSheet(o) {
  const n = o.sel.length;
  return `<div class="scrim"><div class="sheet full" role="dialog" aria-modal="true" aria-label="Add exercise">
    <div class="grab"></div>
    <div class="sheet-head"><button class="link" style="color:#D6DAE0" data-act="close">Cancel</button><h2>${o.mode === 'template' ? 'Pick exercises' : 'Add exercise'}</h2><button class="link" data-act="newExercise">New</button></div>
    <div class="sheet-tools">
      <label class="search">${svg(ICON.search, 2.2).replace('<svg', '<svg width="18" height="18"')}<input type="search" placeholder="Search exercises" aria-label="Search exercises" data-in="q" value="${esc(o.q || '')}"></label>
      <div class="chips" style="margin-top:12px">${['All', ...GROUPS].map((g) => `<button class="chip" data-act="group" data-g="${g}" aria-pressed="${o.group === g}">${g}</button>`).join('')}</div>
    </div>
    <div class="sheet-body" id="addList">${addList(o)}</div>
    <div class="sheet-foot"><button class="btn primary block" data-act="confirmAdd" ${n ? '' : 'disabled'}>${n ? `Add ${n} exercise${n > 1 ? 's' : ''}` : 'Pick exercises'}</button></div>
  </div></div>`;
}
function workoutStats(w) {
  const reps = liftSets(w).reduce((s, x) => s + x.r, 0), vol = volume(w), dist = distance(w), time = cardioSets(w).reduce((n, x) => n + (x.t || 0), 0);
  const tiles = [];
  if (reps) tiles.push(['TOTAL REPS', reps]);
  if (vol) tiles.push(['VOLUME', `${fmt(vol)} ${unit()}`]);
  if (dist) tiles.push(['DISTANCE', `${fmt(dist)} ${distUnit()}`]);
  if (time) tiles.push(['CARDIO TIME', fmtTime(time)]);
  tiles.push(['SETS', allSets(w).length], ['EXERCISES', w.exercises.length]);
  return `<div class="grid2" style="margin-top:20px">${tiles.slice(0, 4).map(([k, v]) => `<div class="stat"><span>${k}</span><b class="num">${v}</b></div>`).join('')}</div>`;
}
function prCard(w) {
  const prs = w.prs || [];
  if (!prs.length) return '';
  return `<div class="pr-card" style="margin-top:12px">
    <div style="display:flex;align-items:center;gap:8px;font-weight:700;font-size:14px;color:var(--accent)"><span style="width:18px;height:18px;display:inline-flex">${svg(ICON.trophy)}</span>${prs.length} new personal record${prs.length > 1 ? 's' : ''}</div>
    ${prs.map((p) => `<div class="row" style="font-size:15px"><span>${esc(exById(p.exerciseId).name)}</span><b class="num">${esc(p.label || (p.w ? fmt(p.w) + ' ' + unit() + ' × ' : '') + p.r)}</b></div>`).join('')}
  </div>`;
}
function completeSheet(o) {
  const w = S.workouts.find((x) => x.id === o.id);
  if (!w) return '';
  return `<div class="scrim"><div class="sheet page" role="dialog" aria-modal="true" aria-label="Workout complete">
    <div class="sheet-body" style="padding-top:16px">
      <div class="done-hero"><div class="ok">${svg(ICON.check, 3).replace('<svg', '<svg width="32" height="32"')}</div>
        <div class="eyebrow accent">Workout complete</div><h1 class="title" style="font-size:34px">${esc(w.name)}</h1>
        <div class="small muted">${new Date(w.date).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</div></div>
      ${workoutStats(w)}${prCard(w)}
      <div class="card list" style="margin-top:12px">${w.exercises.map((e) => { const k = kindOf(e.exerciseId), sets = e.sets.filter(fits(k)), b = bestSet(sets, k); return `<div class="lrow" style="min-height:48px"><b style="font-weight:600">${esc(exById(e.exerciseId).name)}</b><span class="small muted">${!b ? '' : k === 'cardio' ? esc(setText(k, sets.length > 1 ? { d: sets.reduce((n, s) => n + s.d, 0), t: sets.reduce((n, s) => n + s.t, 0) } : b)) : `${sets.length} set${sets.length > 1 ? 's' : ''} · best ${esc(shortSet(k, b))}${k === 'assisted' ? ' assist' : ''}`}</span></div>`; }).join('')}</div>
    </div>
    <div class="sheet-foot stack" style="gap:8px;border:0">
      <button class="btn primary block" data-act="close">Done</button>
      <button class="btn secondary block" style="height:48px" data-act="saveRoutine" data-id="${w.id}">Save as a routine</button>
    </div></div></div>`;
}
function workoutSheet(o) {
  const w = S.workouts.find((x) => x.id === o.id);
  if (!w) return '';
  return `<div class="scrim"><div class="sheet page" role="dialog" aria-modal="true" aria-label="${esc(w.name)}">
    <div class="sheet-head" style="padding-top:12px"><button class="iconbtn" style="margin-left:-12px;color:var(--text)" data-act="close" aria-label="Back">${svg(ICON.left, 2.5)}</button><span></span>
      <button class="iconbtn" style="margin-right:-12px;color:var(--text)" data-act="workoutMenu" data-id="${w.id}" aria-label="Workout options">${DOTS}</button></div>
    <div class="sheet-body">
      <div class="eyebrow">${esc(new Date(w.date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }))}</div>
      <h1 class="title" style="margin-top:4px">${esc(w.name)}</h1>
      ${workoutStats(w)}${prCard(w)}
      <div class="stack" style="margin-top:12px;gap:10px">${w.exercises.map((e) => `
        <div class="card"><b style="font-size:16px">${esc(exById(e.exerciseId).name)}</b>
          ${e.sets.map((s, j) => `<div class="row small" style="min-height:32px"><span class="muted">${isCardioSet(s) ? (e.sets.length > 1 ? 'Part ' + (j + 1) : 'Total') : 'Set ' + (j + 1)}</span><span class="num" style="font-weight:600">${esc(setText(isCardioSet(s) ? 'cardio' : kindOf(e.exerciseId) === 'cardio' ? 'weight' : kindOf(e.exerciseId), s))}</span></div>`).join('')}</div>`).join('')}
      </div>
    </div>
    <div class="sheet-foot" style="border:0"><button class="btn primary block" data-act="repeat" data-id="${w.id}">Do this workout again</button></div>
  </div></div>`;
}
function customSheet() {
  const custom = S.exercises.filter((e) => !e.builtin);
  return `<div class="scrim" data-act="closeScrim"><div class="sheet" role="dialog" aria-modal="true" aria-label="My custom exercises" style="min-height:50vh">
    <div class="grab"></div>
    <div class="sheet-head"><span style="width:44px"></span><h2>My custom exercises</h2><button class="link" data-act="newExercise">New</button></div>
    <div class="sheet-body">${custom.length ? custom.map((e) => `<div class="lrow"><div><b style="font-weight:600">${esc(e.name)}</b><div class="small muted">${esc(e.group)} · ${esc(KIND_LABEL[e.kind || 'weight'])}</div></div>
      <button class="link danger" data-act="delExercise" data-id="${e.id}">Delete</button></div>`).join('') : '<div class="empty">Exercises you add yourself show up here.</div>'}</div>
  </div></div>`;
}

/* ---------- render ---------- */
const TABS = [['workout', 'Workout'], ['history', 'History'], ['progress', 'Progress'], ['settings', 'Settings']];
function render() {
  document.documentElement.dataset.theme = S.settings.theme;
  const view = document.getElementById('view');
  const key = ui.tab + (ui.tab === 'workout' && S.active ? '-active' : '') + (ui.tab === 'progress' ? ui.progress : '');
  const keepScroll = view.dataset.key === key ? view.scrollTop : 0;
  view.innerHTML = ui.tab === 'workout' ? (S.active ? viewActive() : viewHome())
    : ui.tab === 'history' ? viewHistory() : ui.tab === 'progress' ? viewProgress() : viewSettings();
  view.dataset.key = key;
  view.scrollTop = keepScroll;
  document.getElementById('nav').innerHTML = TABS.map(([id, label]) =>
    `<button class="tab" data-act="tab" data-t="${id}" ${ui.tab === id ? 'aria-current="page"' : ''}>${svg(ICON[id])}${label}</button>`).join('');
  renderOverlay();
}
function renderOverlay() {
  const el = document.getElementById('overlay');
  const body = el.querySelector('.sheet-body');
  const sc = body ? body.scrollTop : 0;
  const same = el.dataset.type === (ui.overlay && ui.overlay.type);
  el.innerHTML = overlayHtml();
  el.dataset.type = ui.overlay ? ui.overlay.type : '';
  const nb = el.querySelector('.sheet-body');
  if (nb && same) nb.scrollTop = sc;
  document.getElementById('app').inert = !!ui.overlay;
}
let toastTimer;
function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
}
function actions(title, items) { ui.overlay = { type: 'actions', title, items }; renderOverlay(); }
function pickKind(exId) {
  const x = exById(exId), cur = kindOf(exId);
  actions(`How is ${x.name} tracked?`, ['weight', 'assisted', 'cardio'].map((k) => ({ label: (k === cur ? '✓ ' : '') + KIND_LABEL[k], fn: () => {
    if (k === cur) return;
    x.kind = k;
    if (S.active) for (const e of S.active.exercises) if (e.exerciseId === exId && (k === 'cardio') !== isCardioSet(e.sets[0])) e.sets = e.sets.map(() => blankSet(exId));
    save(); render(); toast(`${x.name}: ${KIND_LABEL[k].replace(/ \(.*\)/, '').toLowerCase()}`);
  } })));
}
function openAdd(mode, extra) { ui.overlay = Object.assign({ type: 'add', mode, sel: [], group: 'All', q: '' }, extra || {}); renderOverlay(); }

/* ---------- events ---------- */
const H = {
  tab: (el) => { ui.tab = el.dataset.t; ui.overlay = null; render(); document.getElementById('view').scrollTop = 0; },
  close: () => { const was = ui.overlay && ui.overlay.type; ui.overlay = null; renderOverlay(); if (was === 'complete') maybePromptBackup(); },
  closeScrim: (el, ev) => { if (ev.target === el) H.close(); },
  act: (el) => { const it = ui.overlay.items[+el.dataset.i]; ui.overlay = null; renderOverlay(); it.fn(); },

  startEmpty: () => startWorkout('Workout', []),
  startTemplate: (el) => { const t = S.templates.find((x) => x.id === el.dataset.id); startWorkout(t.name, t.exercises, t.id); },
  newTemplate: () => {
    const name = (prompt('Name your routine', 'My routine') || '').trim();
    if (!name) return;
    const t = { id: uid(), name, exercises: [] };
    S.templates.push(t); save(); render();
    openAdd('template', { templateId: t.id });
  },
  templateMenu: (el) => {
    const t = S.templates.find((x) => x.id === el.dataset.id);
    actions(t.name, [
      { label: 'Start workout', fn: () => startWorkout(t.name, t.exercises, t.id) },
      { label: 'Add exercises', fn: () => openAdd('template', { templateId: t.id }) },
      { label: 'Remove an exercise', fn: () => actions('Remove from ' + t.name, t.exercises.map((id, i) => ({ label: exById(id).name, danger: true, fn: () => { t.exercises.splice(i, 1); save(); render(); } }))) },
      { label: 'Rename', fn: () => { const n = (prompt('Rename routine', t.name) || '').trim(); if (n) { t.name = n; save(); render(); } } },
      { label: 'Delete routine', danger: true, fn: () => { if (confirm(`Delete "${t.name}"? Your past workouts stay.`)) { S.templates = S.templates.filter((x) => x !== t); save(); render(); } } }
    ]);
  },

  renameActive: () => { const n = (prompt('Workout name', S.active.name) || '').trim(); if (n) { S.active.name = n; save(); render(); } },
  finish: () => finishWorkout(),
  cancelWorkout: () => { if (confirm('Throw away this workout? Nothing from it will be saved.')) { S.active = null; save(); render(); } },
  openAdd: () => openAdd('active'),
  toggleSet: (el) => {
    const e = S.active.exercises[+el.dataset.i], j = +el.dataset.j, s = e.sets[j];
    if (!s.done && isCardioSet(s)) {
      const row = el.closest('.set');
      const dIn = row.querySelector('[data-in="d"]'), tIn = row.querySelector('[data-in="t"]');
      if (String(s.d).trim() === '' && /\d/.test(dIn.placeholder) && dIn.placeholder !== '0.0') s.d = dIn.placeholder.replace(/,/g, '');
      if (String(s.t).trim() === '' && /:/.test(tIn.placeholder)) s.t = tIn.placeholder;
      if (String(s.t).trim() !== '' && !parseTime(s.t)) { tIn.focus(); toast('Enter time like 25:30'); return; }
      if (!(num(s.d) > 0) && !parseTime(s.t)) { dIn.focus(); toast('Enter your distance or time first'); return; }
      if (parseTime(s.t)) s.t = fmtTime(parseTime(s.t));
    } else if (!s.done) {
      const row = el.closest('.set');
      const wIn = row.querySelector('[data-in="w"]'), rIn = row.querySelector('[data-in="r"]');
      if (String(s.w).trim() === '' && wIn.placeholder) s.w = wIn.placeholder.replace(/,/g, '');
      if (String(s.r).trim() === '' && rIn.placeholder) s.r = rIn.placeholder;
      if (String(s.r).trim() === '' || num(s.r) <= 0) { rIn.focus(); toast('Enter your reps first'); return; }
    }
    s.done = !s.done; save(); render();
  },
  addSet: (el) => { const e = S.active.exercises[+el.dataset.i]; e.sets.push(blankSet(e.exerciseId)); save(); render(); },
  removeSet: (el) => { S.active.exercises[+el.dataset.i].sets.pop(); save(); render(); },
  exMenu: (el) => {
    const i = +el.dataset.i, list = S.active.exercises;
    const items = [];
    if (i > 0) items.push({ label: 'Move up', fn: () => { [list[i - 1], list[i]] = [list[i], list[i - 1]]; save(); render(); } });
    if (i < list.length - 1) items.push({ label: 'Move down', fn: () => { [list[i + 1], list[i]] = [list[i], list[i + 1]]; save(); render(); } });
    items.push({ label: 'How it\'s tracked: ' + KIND_LABEL[kindOf(list[i].exerciseId)].replace(/ \(.*\)/, ''), fn: () => pickKind(list[i].exerciseId) });
    items.push({ label: 'Remove exercise', danger: true, fn: () => { list.splice(i, 1); save(); render(); } });
    actions(exById(list[i].exerciseId).name, items);
  },

  pick: (el) => {
    const o = ui.overlay, id = el.dataset.id;
    o.sel = o.sel.includes(id) ? o.sel.filter((x) => x !== id) : [...o.sel, id];
    document.querySelectorAll(`#overlay .pick[data-id="${id}"]`).forEach((b) => b.setAttribute('aria-pressed', o.sel.includes(id)));
    const btn = document.querySelector('#overlay [data-act="confirmAdd"]');
    const n = o.sel.length;
    btn.disabled = !n; btn.textContent = n ? `Add ${n} exercise${n > 1 ? 's' : ''}` : 'Pick exercises';
  },
  group: (el) => { ui.overlay.group = el.dataset.g; renderOverlay(); },
  confirmAdd: () => {
    const o = ui.overlay;
    if (o.mode === 'template') {
      const t = S.templates.find((x) => x.id === o.templateId);
      for (const id of o.sel) if (!t.exercises.includes(id)) t.exercises.push(id);
      toast(`Added to ${t.name}`);
    } else {
      for (const id of o.sel) S.active.exercises.push(newEntry(id));
    }
    save(); ui.overlay = null; render();
  },
  newExercise: () => {
    const o = ui.overlay;
    const name = (prompt('Exercise name', o && o.q ? o.q : '') || '').trim();
    if (!name) return;
    if (S.exercises.some((e) => e.name.toLowerCase() === name.toLowerCase())) { toast('That exercise already exists'); return; }
    const back = ui.overlay;
    const create = (g, kind) => {
      const e = { id: 'c-' + uid(), name, group: g, equipment: 'Custom', muscles: g === 'Cardio' ? ['quads', 'calves'] : [GROUP_MUSCLE[g]], builtin: false, kind };
      S.exercises.push(e); save();
      if (back && back.type === 'add') { back.sel.push(e.id); back.q = ''; back.group = 'All'; }
      ui.overlay = back; renderOverlay(); render();
      toast(`${name} added`);
    };
    actions('What does it mainly work?', GROUPS.map((g) => ({ label: g, fn: () => {
      if (g === 'Cardio') return create(g, 'cardio');
      actions('How do you track it?', [
        { label: KIND_LABEL.weight, fn: () => create(g, 'weight') },
        { label: KIND_LABEL.assisted, fn: () => create(g, 'assisted') }
      ]);
    } })));
  },
  addPlan: () => {
    const clash = GYM_PLAN.routines.filter((rt) => S.templates.some((t) => t.name.toLowerCase() === rt.name.toLowerCase())).length;
    if (clash && !confirm('You already have the gym plan. Reset its 5 routines to the original exercises?')) return;
    const { added } = addPlanRoutines(); save();
    ui.tab = 'workout'; render(); document.getElementById('view').scrollTop = 0;
    toast(added ? `Added ${added} routines` : 'Gym plan reset');
  },
  shareRoutines: async () => {
    if (!S.templates.length) { toast('You have no routines to share yet'); return; }
    if (await shareFile(exportRoutines(), 'workout-routines.json', 'Workout routines')) toast('Routines file ready');
  },
  manageExercises: () => { ui.overlay = { type: 'custom' }; renderOverlay(); },
  delExercise: (el) => {
    const e = exById(el.dataset.id);
    if (!confirm(`Delete "${e.name}"? Past workouts keep their sets.`)) return;
    S.exercises = S.exercises.filter((x) => x.id !== e.id);
    S.templates.forEach((t) => { t.exercises = t.exercises.filter((x) => x !== e.id); });
    save(); renderOverlay(); render();
  },

  saveRoutine: (el) => {
    const w = S.workouts.find((x) => x.id === el.dataset.id);
    const name = (prompt('Name this routine', w.name) || '').trim();
    if (!name) return;
    const ids = w.exercises.map((e) => e.exerciseId);
    const existing = S.templates.find((t) => t.name.toLowerCase() === name.toLowerCase());
    if (existing) {
      if (!confirm(`Replace the exercises in "${existing.name}" with this workout's?`)) return;
      existing.exercises = ids;
    } else S.templates.push({ id: uid(), name, exercises: ids });
    save(); toast('Routine saved'); render();
  },

  month: (el) => { ui.month = new Date(ui.month.getFullYear(), ui.month.getMonth() + (+el.dataset.d), 1); render(); },
  openDay: (el) => {
    const d = +el.dataset.day;
    const ws = S.workouts.filter((w) => { const x = new Date(w.date); return x.getFullYear() === ui.month.getFullYear() && x.getMonth() === ui.month.getMonth() && x.getDate() === d; });
    if (ws.length === 1) { ui.overlay = { type: 'workout', id: ws[0].id }; renderOverlay(); }
    else actions('Pick a workout', ws.map((w) => ({ label: w.name, fn: () => { ui.overlay = { type: 'workout', id: w.id }; renderOverlay(); } })));
  },
  openWorkout: (el) => { ui.overlay = { type: 'workout', id: el.dataset.id }; renderOverlay(); },
  workoutMenu: (el) => {
    const w = S.workouts.find((x) => x.id === el.dataset.id);
    actions(w.name, [
      { label: 'Rename', fn: () => { const n = (prompt('Workout name', w.name) || '').trim(); if (n) w.name = n; save(); ui.overlay = { type: 'workout', id: w.id }; render(); } },
      { label: 'Save as a routine', fn: () => { ui.overlay = { type: 'workout', id: w.id }; H.saveRoutine({ dataset: { id: w.id } }); renderOverlay(); } },
      { label: 'Delete workout', danger: true, fn: () => { if (confirm('Delete this workout for good?')) { S.workouts = S.workouts.filter((x) => x !== w); save(); render(); } else { ui.overlay = { type: 'workout', id: w.id }; renderOverlay(); } } }
    ]);
  },
  repeat: (el) => { const w = S.workouts.find((x) => x.id === el.dataset.id); startWorkout(w.name, w.exercises.map((e) => e.exerciseId), w.templateId); },

  pview: (el) => { ui.progress = el.dataset.v; render(); },
  range: (el) => { ui.liftRange = el.dataset.r; render(); },
  suggest: (el) => {
    const e = exById(el.dataset.id);
    if (S.active) { S.active.exercises.push(newEntry(e.id)); save(); toast(`${e.name} added to your workout`); return; }
    actions(`Add ${e.name} to…`, [
      ...S.templates.map((t) => ({ label: t.name, fn: () => { if (!t.exercises.includes(e.id)) t.exercises.push(e.id); save(); render(); toast(`Added to ${t.name}`); } })),
      { label: 'Start a workout with it now', fn: () => startWorkout('Workout', [e.id]) }
    ]);
  },

  install: async () => { if (!installEvent) return; installEvent.prompt(); await installEvent.userChoice.catch(() => {}); installEvent = null; render(); },
  theme: (el) => { S.settings.theme = el.dataset.v; save(); render(); },
  unit: (el) => {
    if (S.settings.unit === el.dataset.v) return;
    S.settings.unit = el.dataset.v; save(); render();
    if (S.workouts.length) toast('Saved weights stay as you typed them');
  },
  defSets: (el) => { S.settings.defaultSets = Math.min(10, Math.max(1, S.settings.defaultSets + (+el.dataset.d))); save(); render(); },
  backup: async () => { if (await doBackup()) { markBackedUp(); toast('Backup saved'); render(); } },
  backupNow: async () => { if (await doBackup()) { markBackedUp(); ui.overlay = { type: 'backup', saved: true }; render(); } },
  skipBackup: () => { S.backup.prompted = new Date().toISOString(); save(); ui.overlay = null; render(); },
  wipe: () => {
    if (!S.workouts.length && !S.active) { toast('There are no workouts to delete'); return; }
    if (!confirm('Delete ALL your workouts? This can\'t be undone. Back up first if you might want them.')) return;
    S.workouts = []; S.active = null; save(); render(); toast('All workouts deleted');
  }
};

document.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-act]');
  if (!el || el.disabled) return;
  const fn = H[el.dataset.act];
  if (fn) fn(el, ev);
});
document.addEventListener('input', (ev) => {
  const el = ev.target, k = el.dataset.in;
  if (!k) return;
  if (k === 'w' || k === 'r' || k === 'd' || k === 't') {
    const s = S.active.exercises[+el.dataset.i].sets[+el.dataset.j];
    s[k] = el.value;
    save();
  } else if (k === 'q') {
    ui.overlay.q = el.value;
    document.getElementById('addList').innerHTML = addList(ui.overlay);
  }
});
document.addEventListener('change', (ev) => {
  const el = ev.target, k = el.dataset.in;
  if (k === 'liftEx') { ui.liftEx = el.value; render(); }
  if (k === 'importRoutines' && el.files[0]) {
    el.files[0].text().then((txt) => {
      const d = JSON.parse(txt);
      if (d && Array.isArray(d.workouts) && !d.routines) { toast('That is a full backup. Use Restore from a backup.'); return; }
      if (!d || d.type !== 'workout-routines' || !Array.isArray(d.routines)) throw new Error('bad');
      if (!confirm(`Add ${d.routines.length} routine${d.routines.length === 1 ? '' : 's'} from this file? Routines with the same name get replaced. Your workouts stay.`)) return;
      const { added, updated } = importRoutines(d);
      ui.tab = 'workout'; render();
      toast([added && `Added ${added}`, updated && `updated ${updated}`].filter(Boolean).join(', ') + ' routine' + (added + updated === 1 ? '' : 's'));
    }).catch(() => toast("That file isn't a routines file"));
    el.value = '';
  }
  if (k === 'restore' && el.files[0]) {
    el.files[0].text().then((txt) => {
      const d = JSON.parse(txt);
      if (!d || !Array.isArray(d.workouts)) throw new Error('bad');
      if (!confirm(`Restore this backup with ${d.workouts.length} workouts? It replaces what's on this phone now.`)) return;
      localStorage.setItem(STORE_KEY, JSON.stringify(d));
      S = load(); save(); render(); toast('Backup restored');
    }).catch(() => toast("That file isn't a workout backup"));
    el.value = '';
  }
});
document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape' && ui.overlay) (ui.overlay.type === 'backup' && !ui.overlay.saved ? H.skipBackup : H.close)();
  if (ev.key === 'Enter' && ev.target.dataset && ['w', 'r', 'd', 't'].includes(ev.target.dataset.in)) ev.target.blur();
});
document.addEventListener('pointermove', chartHover);
document.addEventListener('pointerdown', chartHover);
function chartHover(ev) {
  const box = ev.target.closest && ev.target.closest('[data-chart]');
  if (!box || !ui.chart || !ui.chartGeom) return;
  const svgEl = box.querySelector('svg');
  const r = svgEl.getBoundingClientRect();
  const vx = (ev.clientX - r.left) / r.width * 320;
  let best = 0;
  ui.chartGeom.forEach((g, i) => { if (Math.abs(g.x - vx) < Math.abs(ui.chartGeom[best].x - vx)) best = i; });
  const g = ui.chartGeom[best], p = ui.chart[best];
  const cross = svgEl.querySelector('#cross'), dot = svgEl.querySelector('#dot'), tip = box.querySelector('#tip');
  cross.setAttribute('x1', g.x); cross.setAttribute('x2', g.x); cross.setAttribute('visibility', 'visible');
  dot.setAttribute('cx', g.x); dot.setAttribute('cy', g.y);
  tip.hidden = false;
  tip.style.left = Math.min(Math.max(g.x / 320 * r.width, 60), r.width - 60) + 'px';
  tip.style.top = '-6px';
  const dd = new Date(p.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  tip.textContent = p.tip ? `${dd}: ${p.tip}` : `${dd}: ${p.b.w ? fmt(p.b.w) + ' × ' : ''}${p.b.r} → ${p.v} ${p.u}`;
}

/* ---------- start ---------- */
render();
maybePromptBackup();
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
