/* مذاكرتي — تطبيق الثانوية العامة
   كل البيانات على الموبايل (localStorage). مفيش سيرفر ومفيش حساب. */
'use strict';

const KEY = 'mt.v1';
const DAY = 86400000;

const TRACKS = {
  bio: {
    name: 'علمي علوم',
    sub: 'أحياء • فيزياء • كيمياء',
    subjects: [['اللغة العربية', 80], ['اللغة الأجنبية الأولى', 60], ['الأحياء', 60], ['الفيزياء', 60], ['الكيمياء', 60]]
  },
  math: {
    name: 'علمي رياضة',
    sub: 'رياضيات • فيزياء • كيمياء',
    subjects: [['اللغة العربية', 80], ['اللغة الأجنبية الأولى', 60], ['الرياضيات', 60], ['الفيزياء', 60], ['الكيمياء', 60]]
  },
  lit: {
    name: 'أدبي',
    sub: 'تاريخ • جغرافيا • إحصاء',
    subjects: [['اللغة العربية', 80], ['اللغة الأجنبية الأولى', 60], ['التاريخ', 60], ['الجغرافيا', 60], ['الإحصاء', 60]]
  }
};

/* ---------------- أدوات ---------------- */
const pad = (n) => String(n).padStart(2, '0');
const dayStart = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
const keyOf = (d) => { const x = dayStart(d); return x.getFullYear() + '-' + pad(x.getMonth() + 1) + '-' + pad(x.getDate()); };
const parseKey = (k) => { const p = String(k).split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); };
const addDays = (d, n) => { const x = dayStart(d); x.setDate(x.getDate() + n); return x; };
const diffDays = (a, b) => Math.round((dayStart(b) - dayStart(a)) / DAY);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const uid = () => Math.random().toString(36).slice(2, 9);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const AR_DATE = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' });
const AR_SHORT = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { day: 'numeric', month: 'long' });
const AR_WD = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { weekday: 'short' });
const fmtDay = (d) => AR_DATE.format(d);
const fmtShort = (d) => AR_SHORT.format(d);
const fmtWd = (d) => AR_WD.format(d);

/* ---------------- الحالة ---------------- */
function defaultState() {
  return {
    v: 1,
    track: null,
    subjects: [],
    settings: { daily: 180, work: 25, brk: 5, aiUrl: '' },
    log: {},
    done: {},
    plan: [],
    planDay: null,
    timer: null,
    lastSeen: null
  };
}

let state = defaultState();
let ui = { view: 'today', planAll: false, mode: 'explain', answer: null, busy: false, timerSubject: null, rescheduled: false };

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultState();
    const s = Object.assign(defaultState(), JSON.parse(raw));
    s.settings = Object.assign({ daily: 180, work: 25, brk: 5, aiUrl: '' }, s.settings || {});
    if (!Array.isArray(s.subjects)) s.subjects = [];
    if (!Array.isArray(s.plan)) s.plan = [];
    return s;
  } catch (e) {
    return defaultState();
  }
}

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
}

/* ---------------- الحسابات ---------------- */
const subById = (id) => state.subjects.find((s) => s.id === id) || { id: id, name: 'مادة', marks: 60 };
const dayLog = (k) => state.log[k] || {};
const dayMinutes = (k) => Object.values(dayLog(k)).reduce((a, b) => a + (Number(b) || 0), 0);
const todayKey = () => keyOf(new Date());

function nextExam() {
  const t = todayKey();
  const up = state.subjects.filter((s) => s.exam && s.exam >= t).sort((a, b) => (a.exam < b.exam ? -1 : 1));
  if (!up.length) return null;
  return { subject: up[0], days: diffDays(new Date(), parseKey(up[0].exam)) };
}

function streak() {
  let n = 0;
  for (let i = 0; i < 400; i++) {
    const k = keyOf(addDays(new Date(), -i));
    if (dayMinutes(k) > 0) n++;
    else if (i > 0) break;
    else if (i === 0) continue;
  }
  return n;
}

function addMinutes(subjectId, mins) {
  if (!mins || mins < 1) return;
  const k = todayKey();
  state.log[k] = state.log[k] || {};
  state.log[k][subjectId] = (state.log[k][subjectId] || 0) + mins;
  syncDoneFromLog();
}

function sessionKey(date, item, i) { return date + '|' + item.subjectId + '|' + i; }

function syncDoneFromLog() {
  const k = todayKey();
  const day = state.plan.find((d) => d.date === k);
  if (!day) return;
  const log = dayLog(k);
  day.items.forEach((it, i) => {
    if ((log[it.subjectId] || 0) >= it.minutes) state.done[sessionKey(k, it, i)] = true;
  });
}

/* ---------------- بناء الجدول ---------------- */
function buildPlan() {
  const today = dayStart(new Date());
  const subs = state.subjects.filter((s) => s.name && s.name.trim());
  if (!subs.length) return [];

  const examKeys = subs.map((s) => s.exam).filter(Boolean).sort();
  let end = examKeys.length ? parseKey(examKeys[examKeys.length - 1]) : addDays(today, 29);
  if (end < today) end = addDays(today, 6);

  const span = Math.max(1, diffDays(today, end));
  const budget = clamp(Number(state.settings.daily) || 180, 60, 480);
  const days = [];
  const seen = {};
  const recent = [];

  for (let i = 0; i <= span; i++) {
    const d = addDays(today, i);
    const dk = keyOf(d);
    const active = subs.filter((s) => !s.exam || parseKey(s.exam) >= d);
    if (!active.length) break;

    const examToday = active.filter((s) => s.exam === dk);
    const pool = active.filter((s) => s.exam !== dk);
    const items = [];

    if (pool.length) {
      const blocks = clamp(Math.round(budget / 60), 2, 4);
      const scored = pool.map((s) => {
        const left = s.exam ? Math.max(0, diffDays(d, parseKey(s.exam))) : span;
        const urg = 1 + 2 * (1 - Math.min(left, span) / span);
        let w = (Number(s.marks) || 60) * urg;
        const idx = recent.indexOf(s.id);
        if (idx === 0) w *= 0.5;
        else if (idx === 1) w *= 0.75;
        return { s: s, w: w };
      }).sort((a, b) => b.w - a.w);

      const chosen = scored.slice(0, Math.min(blocks, scored.length));
      const alloc = [];
      const tomorrow = chosen.find((c) => c.s.exam === keyOf(addDays(d, 1)));

      if (tomorrow && chosen.length > 1) {
        const big = Math.round((budget * 0.55) / 15) * 15;
        alloc.push({ s: tomorrow.s, minutes: big, focus: 'مراجعة قبل الامتحان' });
        const others = chosen.filter((c) => c !== tomorrow);
        const tot = others.reduce((a, c) => a + c.w, 0) || 1;
        others.forEach((c) => alloc.push({
          s: c.s,
          minutes: Math.max(30, Math.round(((budget - big) * (c.w / tot)) / 15) * 15),
          focus: ''
        }));
      } else {
        const tot = chosen.reduce((a, c) => a + c.w, 0) || 1;
        chosen.forEach((c) => alloc.push({
          s: c.s,
          minutes: Math.max(30, Math.round((budget * (c.w / tot)) / 15) * 15),
          focus: ''
        }));
      }

      alloc.forEach((a) => {
        if (!a.focus) {
          seen[a.s.id] = (seen[a.s.id] || 0) + 1;
          const n = seen[a.s.id];
          a.focus = n % 3 === 0 ? 'حل أسئلة' : (n % 3 === 2 ? 'مراجعة' : 'مذاكرة');
        }
        items.push({ subjectId: a.s.id, minutes: a.minutes, focus: a.focus });
      });
    }

    days.push({ date: dk, items: items, exams: examToday.map((s) => s.id) });
    recent.unshift(active.map((s) => s.id));
    if (recent.length > 3) recent.pop();
  }
  return days;
}

function replan(quiet) {
  const before = state.plan && state.plan[0] ? state.plan[0].items.map((i) => i.subjectId).join(',') : '';
  state.plan = buildPlan();
  state.planDay = todayKey();
  syncDoneFromLog();
  save();
  if (!quiet) {
    const after = state.plan && state.plan[0] ? state.plan[0].items.map((i) => i.subjectId).join(',') : '';
    toast(before && before !== after ? 'اتظبط الجدول على الأيام اللي فاضلة' : 'الجدول اتحدّث');
  }
}

/* ---------------- المؤقت ---------------- */
function tRemaining(t) {
  if (!t) return 0;
  return t.paused ? Math.max(0, t.remainingMs) : Math.max(0, t.endsAt - Date.now());
}

function tStart(phase, subjectId) {
  const mins = phase === 'work' ? (Number(state.settings.work) || 25) : (Number(state.settings.brk) || 5);
  const total = mins * 60000;
  state.timer = {
    subjectId: subjectId || ui.timerSubject || (state.subjects[0] && state.subjects[0].id),
    phase: phase,
    totalMs: total,
    remainingMs: total,
    paused: false,
    endsAt: Date.now() + total
  };
  save();
  render();
}

function tPause() {
  const t = state.timer;
  if (!t || t.paused) return;
  t.remainingMs = tRemaining(t);
  t.paused = true;
  save();
  render();
}

function tResume() {
  const t = state.timer;
  if (!t || !t.paused) return;
  t.endsAt = Date.now() + t.remainingMs;
  t.paused = false;
  save();
  render();
}

function tStop() {
  const t = state.timer;
  if (!t) return;
  const spent = Math.round((t.totalMs - tRemaining(t)) / 60000);
  if (t.phase === 'work' && spent >= 1) addMinutes(t.subjectId, spent);
  state.timer = null;
  save();
  render();
  toast(t.phase === 'work' && spent >= 1 ? 'سجلنا ' + spent + ' دقيقة مذاكرة' : 'المؤقت وقف');
}

function tComplete() {
  const t = state.timer;
  if (!t) return;
  beep();
  if (t.phase === 'work') {
    addMinutes(t.subjectId, Math.round(t.totalMs / 60000));
    const brk = Number(state.settings.brk) || 0;
    if (brk > 0) {
      state.timer = {
        subjectId: t.subjectId,
        phase: 'break',
        totalMs: brk * 60000,
        remainingMs: brk * 60000,
        paused: false,
        endsAt: Date.now() + brk * 60000
      };
      toast('خلصت جلسة — خد راحة ' + brk + ' دقايق');
    } else {
      state.timer = null;
      toast('خلصت جلسة مذاكرة 👌');
    }
  } else {
    state.timer = null;
    toast('خلصت الراحة — يلا نكمّل');
  }
  save();
  render();
}

let tickHandle = null;
function startTick() {
  if (tickHandle) return;
  tickHandle = setInterval(() => {
    const t = state.timer;
    if (!t) return;
    if (!t.paused && tRemaining(t) <= 0) { tComplete(); return; }
    if (ui.view === 'timer') paintTimer();
  }, 500);
}

function beep() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.value = 880;
    g.gain.value = 0.06;
    o.connect(g); g.connect(ctx.destination);
    o.start();
    o.frequency.setValueAtTime(660, ctx.currentTime + 0.18);
    o.stop(ctx.currentTime + 0.42);
  } catch (e) {}
}

/* ---------------- مساعد الشرح ---------------- */
function answerHtml(a) {
  if (!a) return '';
  if (a.error) return '<div class="answer"><h4>مشكلة</h4><div class="body">' + esc(a.error) + '</div></div>';
  const lines = String(a.text || '').split(/\r?\n/);
  let html = '';
  let list = [];
  const flush = () => {
    if (list.length) { html += '<ul>' + list.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul>'; list = []; }
  };
  lines.forEach((ln) => {
    const t = ln.trim();
    if (/^([-•*]|\d+[.)])\s+/.test(t)) list.push(t.replace(/^([-•*]|\d+[.)])\s+/, ''));
    else { flush(); if (t) html += '<p>' + esc(t) + '</p>'; }
  });
  flush();
  return '<div class="answer"><h4>الرد</h4><div class="body">' + html + '</div>' +
    '<button class="copy" data-act="copy">انسخ الرد</button></div>';
}

async function aiSend() {
  const ta = document.getElementById('q');
  const text = ta ? ta.value.trim() : '';
  if (!text) { toast('اكتب سؤالك أو الدرس الأول'); return; }
  const url = (state.settings.aiUrl || '').trim();
  if (!url) {
    ui.answer = { error: 'خدمة الشرح لسه مش متفعّلة على التطبيق. الإعداد ده بيتظبط من صفحة المواد.' };
    render();
    return;
  }
  if (!navigator.onLine) {
    ui.answer = { error: 'الجزء ده محتاج نت. الجدول والمؤقت شغالين أوفلاين عادي.' };
    render();
    return;
  }
  ui.busy = true;
  ui.answer = null;
  render();
  try {
    const ctrl = new AbortController();
    const to = setTimeout(() => ctrl.abort(), 60000);
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode: ui.mode, text: text, lang: 'ar' }),
      signal: ctrl.signal
    });
    clearTimeout(to);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const ct = res.headers.get('content-type') || '';
    let out = '';
    if (ct.indexOf('json') >= 0) {
      const data = await res.json();
      out = data.answer || data.text || data.result || data.content || '';
      if (!out && data.choices && data.choices[0] && data.choices[0].message) out = data.choices[0].message.content || '';
      if (!out && typeof data === 'string') out = data;
    } else {
      out = await res.text();
    }
    ui.answer = out ? { text: out } : { error: 'مفيش رد واضح. جرب تصيغ السؤال بشكل تاني.' };
  } catch (e) {
    ui.answer = { error: 'مش قادر أوصل للخدمة دلوقتي. اتأكد من النت وجرب تاني.' };
  }
  ui.busy = false;
  render();
}

/* ---------------- الرسم ---------------- */
const el = (id) => document.getElementById(id);

function render() {
  const onb = el('onboard');
  const main = el('main');
  const tabbar = el('tabbar');

  if (!state.track) {
    onb.hidden = false;
    main.hidden = true;
    tabbar.hidden = true;
    renderTracks();
    return;
  }
  onb.hidden = true;
  main.hidden = false;
  tabbar.hidden = false;

  document.querySelectorAll('.tab').forEach((b) => b.classList.toggle('on', b.dataset.view === ui.view));

  const ne = nextExam();
  el('topbar-meta').textContent = ne ? (ne.days === 0 ? 'امتحان النهاردة' : 'فاضل ' + ne.days + ' يوم') : '';

  const v = el('view');
  if (ui.view === 'today') v.innerHTML = viewToday();
  else if (ui.view === 'plan') v.innerHTML = viewPlan();
  else if (ui.view === 'timer') v.innerHTML = viewTimer();
  else if (ui.view === 'subjects') v.innerHTML = viewSubjects();
  else v.innerHTML = viewAssistant();
}

function renderTracks() {
  el('track-list').innerHTML = Object.keys(TRACKS).map((k) => {
    const t = TRACKS[k];
    return '<button class="track" data-act="track" data-id="' + k + '" type="button">' +
      '<span class="t-ic"><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M4 5.5A2.5 2.5 0 016.5 3H19v15H6.5A2.5 2.5 0 004 20.5z"/></svg></span>' +
      '<span><span class="t-name">' + t.name + '</span><br><span class="t-sub">' + t.sub + '</span></span>' +
      '</button>';
  }).join('');
}

function viewToday() {
  const tk = todayKey();
  const day = state.plan.find((d) => d.date === tk);
  const studied = dayMinutes(tk);
  const target = day ? day.items.reduce((a, i) => a + i.minutes, 0) : 0;
  const pct = target ? Math.min(100, Math.round((studied / target) * 100)) : 0;
  const ne = nextExam();
  const st = streak();
  const noExams = state.subjects.some((s) => !s.exam);

  let html = '<section class="hero">' +
    '<div class="hero-top"><div>' +
    '<div class="hero-date">' + fmtDay(new Date()) + '</div>' +
    '<div class="hero-title">' + (day && day.items.length ? 'خطة النهاردة' : 'مفيش جلسات النهاردة') + '</div>' +
    '</div>' +
    (ne ? '<span class="chip">' + (ne.days === 0 ? 'امتحان ' + esc(ne.subject.name) : 'فاضل ' + ne.days + ' يوم') + '</span>' : '') +
    '</div>' +
    '<div class="hero-stats">' +
    '<div class="stat"><b>' + fmtMins(studied) + '</b><span>ذاكرت النهاردة</span></div>' +
    '<div class="stat"><b>' + fmtMins(target) + '</b><span>هدف النهاردة</span></div>' +
    '<div class="stat"><b>' + st + '</b><span>أيام ورا بعض</span></div>' +
    '</div>' +
    '<div class="hero-bar"><div class="bar"><i style="width:' + pct + '%"></i></div>' +
    '<small>' + pct + '% من خطة النهاردة</small></div>' +
    '</section>';

  if (noExams) {
    html += '<div class="note" style="margin-top:14px"><div><b>حط مواعيد امتحاناتك</b><br>عشان الجدول يوزّع المذاكرة صح على الأيام اللي فاضلة.' +
      '<br><button data-act="goto" data-view="subjects">افتح صفحة المواد</button></div></div>';
  }

  if (!day || !day.items.length) {
    html += '<div class="card" style="margin-top:14px"><p style="color:var(--muted)">' +
      (day && day.exams.length ? 'النهاردة امتحان. راجع بسرعة واهدى، وربنا معاك.' : 'مفيش جلسات محددة. ظبط مواعيد الامتحانات أو ضيف مواد.') +
      '</p><button class="btn wide" style="margin-top:12px" data-act="replan">رتّب الجدول تاني</button></div>';
    return html;
  }

  if (day.exams.length) {
    html += '<div class="note" style="margin-top:14px"><div><b>امتحان النهاردة: ' + day.exams.map((id) => esc(subById(id).name)).join(' و ') + '</b></div></div>';
  }

  html += '<h3 class="sec-title">جلسات النهاردة</h3>';
  day.items.forEach((it, i) => {
    const k = sessionKey(tk, it, i);
    const done = !!state.done[k];
    const got = dayLog(tk)[it.subjectId] || 0;
    html += '<div class="sess' + (done ? ' done' : '') + '">' +
      '<button class="s-check" data-act="toggle" data-key="' + k + '" aria-label="تم">' +
      (done ? '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l4 4L19 7"/></svg>' : '') +
      '</button>' +
      '<div class="s-main"><div class="s-name">' + esc(subById(it.subjectId).name) + '</div>' +
      '<div class="s-meta">' + it.minutes + ' دقيقة • ' + esc(it.focus) + (got ? ' • ذاكرت ' + got + ' د' : '') + '</div></div>' +
      '<button class="s-go" data-act="start" data-subject="' + it.subjectId + '">ابدأ</button>' +
      '</div>';
  });

  html += '<h3 class="sec-title">إجمالي الأسبوع</h3>';
  html += weekCard();
  return html;
}

function weekCard() {
  const rows = [];
  for (let i = 0; i < 7; i++) {
    const d = addDays(new Date(), i);
    const k = keyOf(d);
    const m = dayMinutes(k);
    const plan = state.plan.find((x) => x.date === k);
    const target = plan ? plan.items.reduce((a, x) => a + x.minutes, 0) : 0;
    rows.push('<div class="day-h" style="padding:6px 0"><span class="day-d" style="font-weight:600;font-size:13.5px">' + fmtWd(d) + ' ' + fmtShort(d) + '</span>' +
      '<span class="day-t">' + (m ? fmtMins(m) + ' / ' : '') + (target ? fmtMins(target) : '—') + '</span></div>');
  }
  return '<div class="card">' + rows.join('') + '</div>';
}

function viewPlan() {
  const tk = todayKey();
  const days = state.plan;
  if (!days.length) {
    return '<div class="card"><p style="color:var(--muted)">مفيش مواد لسه. ضيف موادك ومواعيد الامتحانات الأول.</p>' +
      '<button class="btn wide" style="margin-top:12px" data-act="goto" data-view="subjects">افتح صفحة المواد</button></div>';
  }
  const shown = ui.planAll ? days : days.slice(0, 8);
  let html = '<div class="note"><div><b>' + days.length + ' يوم</b> لحد آخر امتحان. الجدول بيتظبط كل يوم لوحده، ولو فاتك يوم بيرتّب الباقي.</div></div>';
  shown.forEach((d) => {
    const dt = parseKey(d.date);
    const total = d.items.reduce((a, i) => a + i.minutes, 0);
    const isToday = d.date === tk;
    const label = isToday ? 'النهاردة' : (d.date === keyOf(addDays(new Date(), 1)) ? 'بكرة' : fmtDay(dt));
    html += '<div class="day' + (isToday ? ' today' : '') + '">' +
      '<div class="day-h"><span class="day-d">' + label + '</span>' +
      '<span class="day-t">' + (d.exams.length ? 'امتحان' : (total ? fmtMins(total) : 'راحة')) + '</span></div>' +
      '<div class="day-items">' +
      d.exams.map((id) => '<span class="pill exam">امتحان ' + esc(subById(id).name) + '</span>').join('') +
      d.items.map((i) => '<span class="pill">' + esc(subById(i.subjectId).name) + ' · ' + i.minutes + 'د</span>').join('') +
      '</div></div>';
  });
  if (days.length > 8) {
    html += '<button class="btn ghost wide" data-act="planmore" style="margin-top:6px">' + (ui.planAll ? 'اقفل باقي الجدول' : 'شوف باقي الجدول (' + (days.length - 8) + ' يوم)') + '</button>';
  }
  html += '<button class="btn wide" data-act="replan" style="margin-top:10px">رتّب الجدول من جديد</button>';
  return html;
}

function viewTimer() {
  const t = state.timer;
  const subjectId = (t && t.subjectId) || ui.timerSubject || (state.subjects[0] && state.subjects[0].id);
  const phase = t ? t.phase : 'work';
  const total = t ? t.totalMs : (Number(state.settings.work) || 25) * 60000;
  const rem = t ? tRemaining(t) : total;
  const pct = total ? (1 - rem / total) : 0;
  const C = 2 * Math.PI * 100;
  const tk = todayKey();
  const log = dayLog(tk);

  let html = '<div class="timer-card">' +
    '<div class="t-subject"><select id="tsubject" style="border:1.5px solid var(--line);border-radius:11px;padding:9px 12px;background:#fbfdfc;font-weight:700;max-width:100%">' +
    state.subjects.map((s) => '<option value="' + s.id + '"' + (s.id === subjectId ? ' selected' : '') + '>' + esc(s.name) + '</option>').join('') +
    '</select></div>' +
    '<div class="t-ring">' +
    '<svg width="230" height="230" viewBox="0 0 230 230"><circle cx="115" cy="115" r="100" fill="none" stroke="#e8efec" stroke-width="14"/>' +
    '<circle id="tarc" cx="115" cy="115" r="100" fill="none" stroke="' + (phase === 'break' ? '#c9761a' : '#0d6b5f') + '" stroke-width="14" stroke-linecap="round" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + (C * (1 - pct)).toFixed(1) + '"/></svg>' +
    '<div class="t-time"><b id="tclock">' + clock(rem) + '</b><span id="tphase">' + (phase === 'break' ? 'راحة' : 'مذاكرة') + (t && t.paused ? ' · متوقف' : '') + '</span></div>' +
    '</div>' +
    '<div class="seg">' +
    '<button class="' + (Number(state.settings.work) === 25 ? 'on' : '') + '" data-act="wlen" data-n="25">٢٥ دقيقة</button>' +
    '<button class="' + (Number(state.settings.work) === 50 ? 'on' : '') + '" data-act="wlen" data-n="50">٥٠ دقيقة</button>' +
    '<button class="' + (Number(state.settings.work) === 15 ? 'on' : '') + '" data-act="wlen" data-n="15">١٥ دقيقة</button>' +
    '</div>' +
    '<div class="t-actions">' +
    (t ? (t.paused
      ? '<button class="btn" data-act="tresume">كمّل</button><button class="btn ghost" data-act="tstop">خلصت</button>'
      : '<button class="btn ghost" data-act="tpause">وقف مؤقت</button><button class="btn" data-act="tstop">خلصت</button>')
      : '<button class="btn" data-act="tstart">ابدأ جلسة</button>') +
    '</div></div>';

  html += '<h3 class="sec-title">سجل النهاردة</h3>';
  const entries = Object.keys(log);
  if (!entries.length) {
    html += '<div class="card"><p style="color:var(--muted);font-size:14px">لسه مفيش دقايق متسجلة النهاردة. ابدأ جلسة والباقي بيحصّل لوحده.</p></div>';
  } else {
    html += '<div class="card">' + entries.map((id) =>
      '<div class="day-h" style="padding:6px 0"><span style="font-weight:600;font-size:14px">' + esc(subById(id).name) + '</span><span class="day-t">' + fmtMins(log[id]) + '</span></div>'
    ).join('') + '<div class="day-h" style="padding:8px 0 2px;border-top:1px solid var(--line);margin-top:4px"><b>الإجمالي</b><b>' + fmtMins(dayMinutes(tk)) + '</b></div></div>';
  }
  return html;
}

function paintTimer() {
  const t = state.timer;
  const clockEl = el('tclock');
  const arc = el('tarc');
  if (!t || !clockEl || !arc) return;
  const rem = tRemaining(t);
  const pct = t.totalMs ? 1 - rem / t.totalMs : 0;
  const C = 2 * Math.PI * 100;
  clockEl.textContent = clock(rem);
  arc.setAttribute('stroke-dashoffset', (C * (1 - pct)).toFixed(1));
}

function viewSubjects() {
  let html = '<h3 class="sec-title">شعبتك</h3><div class="card"><b>' + TRACKS[state.track].name + '</b>' +
    '<div style="color:var(--muted);font-size:13px;margin-top:2px">' + TRACKS[state.track].sub + '</div></div>';

  html += '<h3 class="sec-title">المواد ومواعيد الامتحانات</h3>';
  state.subjects.forEach((s) => {
    html += '<div class="sub-row">' +
      '<div class="sub-top">' +
      '<input class="sub-name" data-act="sub-name" data-id="' + s.id + '" value="' + esc(s.name) + '" />' +
      '<button class="sub-del" data-act="sub-del" data-id="' + s.id + '" aria-label="امسح">×</button>' +
      '</div>' +
      '<div class="sub-fields">' +
      '<div class="field"><label>الدرجة</label><input type="number" inputmode="numeric" data-act="sub-marks" data-id="' + s.id + '" value="' + (s.marks || 60) + '" /></div>' +
      '<div class="field" style="flex:1.5"><label>تاريخ الامتحان</label><input type="date" data-act="sub-exam" data-id="' + s.id + '" value="' + (s.exam || '') + '" /></div>' +
      '</div></div>';
  });
  html += '<button class="btn ghost wide" data-act="sub-add" style="margin-top:2px">+ ضيف مادة</button>';

  html += '<h3 class="sec-title">هدف المذاكرة اليومي</h3><div class="card"><div class="range-row">' +
    '<input type="range" min="60" max="480" step="30" id="daily" value="' + state.settings.daily + '" />' +
    '<span class="range-val" id="daily-val">' + fmtMins(state.settings.daily) + '</span></div>' +
    '<div style="color:var(--muted);font-size:12.5px;margin-top:6px">ده اللي الجدول هيوزّعه على موادك كل يوم.</div></div>';

  html += '<h3 class="sec-title">إعدادات</h3><div class="card">' +
    '<div class="field"><label>رابط خدمة الشرح</label>' +
    '<input type="url" data-act="ai-url" placeholder="https://..." value="' + esc(state.settings.aiUrl) + '" dir="ltr" /></div>' +
    '<div style="color:var(--muted);font-size:12px;margin-top:6px">بيتحط مرة واحدة بس. لو فاضي، صفحة المساعد بتقول إن الخدمة مش متفعّلة.</div>' +
    '</div>';

  html += '<div style="margin-top:18px"><button class="btn ghost wide" data-act="reset">امسح كل البيانات وابدأ من جديد</button></div>';
  return html;
}

function viewAssistant() {
  const modes = [['explain', 'شرح بسيط'], ['summary', 'ملخص نقاط'], ['quiz', 'اختبرني']];
  const hasUrl = !!(state.settings.aiUrl || '').trim();
  let html = '<h3 class="sec-title">اسأل أو الزق درس</h3>' +
    '<div class="modes">' + modes.map((m) =>
      '<button data-act="mode" data-mode="' + m[0] + '" class="' + (ui.mode === m[0] ? 'on' : '') + '">' + m[1] + '</button>').join('') +
    '</div>' +
    '<textarea class="q" id="q" placeholder="مثال: اشرحلي التنفس الخلوي ببساطة… أو الزق هنا درس كامل وتاخد ملخص في نقاط"></textarea>' +
    '<button class="btn wide" data-act="ai-send" style="margin-top:10px"' + (ui.busy ? ' disabled' : '') + '>' +
    (ui.busy ? '<span class="spin"></span>بيفكر…' : 'ابعت') + '</button>';

  if (!hasUrl) {
    html += '<div class="note" style="margin-top:14px"><div><b>الخدمة لسه مش متفعّلة</b><br>الجزء ده محتاج رابط خدمة الشرح يتحط مرة واحدة من صفحة المواد.' +
      '<br><button data-act="goto" data-view="subjects">افتح الإعدادات</button></div></div>';
  }
  html += answerHtml(ui.answer);
  return html;
}

function clock(ms) {
  const total = Math.max(0, Math.round(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return pad(m) + ':' + pad(s);
}

function fmtMins(m) {
  m = Math.round(Number(m) || 0);
  if (m < 60) return m + ' دقيقة';
  const h = Math.floor(m / 60);
  const r = m % 60;
  return h + ' س ' + (r ? r + ' د' : '');
}

let toastTimer = null;
function toast(msg) {
  const t = el('toast');
  if (!t) return;
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, 2600);
}

/* ---------------- الأحداث ---------------- */
function bind() {
  document.addEventListener('click', (ev) => {
    const btn = ev.target.closest('[data-act]');
    if (!btn) return;
    const act = btn.dataset.act;

    if (act === 'track') {
      const k = btn.dataset.id;
      const t = TRACKS[k];
      state.track = k;
      state.subjects = t.subjects.map((s) => ({ id: uid(), name: s[0], marks: s[1], exam: '' }));
      replan(true);
      ui.view = 'today';
      save();
      render();
      toast('تمام — ' + t.name + '. حط مواعيد امتحاناتك من صفحة المواد');
      return;
    }
    if (act === 'goto') { ui.view = btn.dataset.view; render(); return; }
    if (act === 'planmore') { ui.planAll = !ui.planAll; render(); return; }
    if (act === 'replan') { replan(false); render(); return; }

    if (act === 'toggle') {
      const k = btn.dataset.key;
      state.done[k] = !state.done[k];
      save(); render(); return;
    }
    if (act === 'start') {
      ui.timerSubject = btn.dataset.subject;
      ui.view = 'timer';
      if (!state.timer) tStart('work', ui.timerSubject); else render();
      return;
    }
    if (act === 'sub-del') {
      state.subjects = state.subjects.filter((s) => s.id !== btn.dataset.id);
      replan(true); render(); return;
    }
    if (act === 'sub-add') {
      state.subjects.push({ id: uid(), name: 'مادة جديدة', marks: 60, exam: '' });
      replan(true); render(); return;
    }
    if (act === 'wlen') {
      state.settings.work = Number(btn.dataset.n);
      if (state.timer) state.timer = null;
      save(); render(); return;
    }
    if (act === 'tstart') {
      const sel = el('tsubject');
      tStart('work', sel ? sel.value : ui.timerSubject);
      return;
    }
    if (act === 'tpause') { tPause(); return; }
    if (act === 'tresume') { tResume(); return; }
    if (act === 'tstop') { tStop(); return; }
    if (act === 'mode') { ui.mode = btn.dataset.mode; render(); return; }
    if (act === 'ai-send') { aiSend(); return; }
    if (act === 'copy') {
      const body = document.querySelector('.answer .body');
      if (body) {
        const txt = body.innerText;
        if (navigator.clipboard) navigator.clipboard.writeText(txt).then(() => toast('اتنسخ'), () => toast('مش قادر أنسخ'));
      }
      return;
    }
    if (act === 'reset') {
      if (confirm('هتمسح كل البيانات: المواد والجدول وسجل المذاكرة. متأكد؟')) {
        localStorage.removeItem(KEY);
        state = defaultState();
        render();
      }
      return;
    }
  });

  document.addEventListener('input', (ev) => {
    const t = ev.target;
    const act = t.dataset && t.dataset.act;
    if (!act) return;
    if (act === 'sub-name') {
      const s = state.subjects.find((x) => x.id === t.dataset.id);
      if (s) { s.name = t.value; save(); }
      return;
    }
    if (act === 'sub-marks') {
      const s = state.subjects.find((x) => x.id === t.dataset.id);
      if (s) { s.marks = Number(t.value) || 60; save(); }
      return;
    }
    if (act === 'sub-exam') {
      const s = state.subjects.find((x) => x.id === t.dataset.id);
      if (s) { s.exam = t.value; save(); replan(true); }
      return;
    }
    if (act === 'ai-url') {
      state.settings.aiUrl = t.value.trim();
      save();
      return;
    }
    if (t.id === 'daily') {
      state.settings.daily = Number(t.value);
      const lab = el('daily-val');
      if (lab) lab.textContent = fmtMins(t.value);
      save();
      return;
    }
  });

  document.addEventListener('change', (ev) => {
    const t = ev.target;
    if (t.id === 'tsubject') { ui.timerSubject = t.value; return; }
    if (t.dataset && t.dataset.act === 'sub-exam') { replan(false); render(); }
    if (t.id === 'daily') { replan(false); render(); }
  });

  document.querySelectorAll('.tab').forEach((b) => {
    b.addEventListener('click', () => { ui.view = b.dataset.view; render(); });
  });

  window.addEventListener('online', () => { el('offline-bar').hidden = true; });
  window.addEventListener('offline', () => { el('offline-bar').hidden = false; });
}

/* ---------------- التشغيل ---------------- */
function boot() {
  state = load();
  const today = todayKey();

  if (state.track) {
    // يوم جديد أو أول فتح: الجدول يتظبط على الأيام اللي فاضلة
    const stale = state.planDay !== today;
    if (stale) {
      const yesterday = keyOf(addDays(new Date(), -1));
      const yPlan = state.plan.find((d) => d.date === yesterday);
      const yTarget = yPlan ? yPlan.items.reduce((a, i) => a + i.minutes, 0) : 0;
      const yDone = dayMinutes(yesterday);
      state.plan = buildPlan();
      state.planDay = today;
      save();
      if (yTarget && yDone < yTarget * 0.6) ui.rescheduled = true;
    }
    ui.timerSubject = state.subjects[0] && state.subjects[0].id;
  }

  bind();
  render();
  startTick();

  if (ui.rescheduled) {
    setTimeout(() => toast('فاتك يوم امبارح — رتّبنا الباقي على الأيام اللي فاضلة'), 700);
  }
  if (!navigator.onLine) el('offline-bar').hidden = false;

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    });
  }
}

boot();
