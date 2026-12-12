// Pomodoro focus timer + study planner + focus sounds, for practice. Fully paused and silent in mocks.
import { $, $$, esc, h, store, uid } from "./util.js";
import { FOCUS_SOUNDS, ALARMS, playFocusSound, stopFocusSound, setFocusVolume, playAlarm, unlockAudio } from "./sounds.js";

const DEFAULTS = {
  focus: 25, short: 5, long: 15, longEvery: 4,
  autoBreaks: false, autoFocus: false, autoCheck: true,
  alarm: "bell", alarmVol: 0.6, alarmRepeat: 1,
  sound: "none", soundVol: 0.5, soundInBreaks: false,
};
const MODES = { focus: "Focus", short: "Short break", long: "Long break" };
const MSG = { focus: "Time to focus!", short: "Time for a break!", long: "Time for a long break!" };

const S = () => ({ ...DEFAULTS, ...store.get("pomo.settings", {}) });
const st = () => store.get("pomo.state", { mode: "focus", running: false, endsAt: null, remaining: null, streak: 0, round: 1 });
const saveSt = (x) => store.set("pomo.state", x);
const today = (d = new Date()) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const tasks = () => store.get("pomo.tasks", []);
const saveTasks = (t) => store.set("pomo.tasks", t);
const fmt = (sec) => { sec = Math.max(0, Math.round(sec)); return String(Math.floor(sec / 60)).padStart(2, "0") + ":" + String(sec % 60).padStart(2, "0"); };
const lenOf = (mode, s = S()) => s[mode] * 60;

export function remaining() {
  const x = st();
  if (x.running && x.endsAt) return Math.max(0, (x.endsAt - Date.now()) / 1000);
  return x.remaining ?? lenOf(x.mode);
}

// ---------------------------------------------------------------- engine
let examLock = false;
const listeners = new Set();
const emit = () => listeners.forEach((f) => { try { f(); } catch (e) { console.warn(e); } });

function syncSound() {
  const x = st(), s = S();
  const want = !examLock && x.running && s.sound !== "none" && (x.mode === "focus" || s.soundInBreaks);
  if (want) { if (syncSound.playing !== s.sound) { playFocusSound(s.sound, s.soundVol); syncSound.playing = s.sound; } }
  else if (syncSound.playing) { stopFocusSound(); syncSound.playing = null; }
}

export function start() {
  if (examLock) return;
  unlockAudio();
  const x = st();
  x.endsAt = Date.now() + remaining() * 1000;
  x.running = true;
  x.remaining = null;
  saveSt(x); syncSound(); emit();
}
export function pause() {
  const x = st();
  if (!x.running) return;
  x.remaining = remaining();
  x.running = false; x.endsAt = null;
  saveSt(x); syncSound(); emit();
}
export function toggle() { st().running ? pause() : start(); }
export function setMode(mode, { autoStart = false } = {}) {
  const x = st();
  x.mode = mode; x.running = false; x.endsAt = null; x.remaining = lenOf(mode);
  saveSt(x);
  if (autoStart) start(); else { syncSound(); emit(); }
}
export function reset() { setMode(st().mode); }

function logFocus(min, taskId) {
  const log = store.get("pomo.log", {});
  const d = (log[today()] ||= { min: 0, pomos: 0, tasks: {} });
  d.min += min; d.pomos += 1;
  if (taskId) d.tasks[taskId] = (d.tasks[taskId] || 0) + 1;
  store.set("pomo.log", log);
}

function complete({ silent = false, skipped = false } = {}) {
  const x = st(), s = S();
  setTimeout(() => window.dispatchEvent(new Event("pomo:changed")), 0);
  if (x.mode === "focus") {
    if (!skipped) {
      logFocus(s.focus, store.get("pomo.active", null));
      const active = store.get("pomo.active", null);
      if (active) {
        const all = tasks();
        const t = all.find((y) => y.id === active);
        if (t) { t.done = (t.done || 0) + 1; if (s.autoCheck && t.done >= t.est) t.finished = true; saveTasks(all); }
      }
    }
    x.streak = (x.streak || 0) + 1;
    const next = x.streak % s.longEvery === 0 ? "long" : "short";
    saveSt(x);
    if (!silent) { playAlarm(s.alarm, s.alarmVol, s.alarmRepeat); notify(skipped ? "Focus skipped" : "Focus session done", MSG[next]); }
    setMode(next, { autoStart: s.autoBreaks && !examLock });
  } else {
    x.round = (x.round || 1) + 1;
    saveSt(x);
    if (!silent) { playAlarm(s.alarm, s.alarmVol, s.alarmRepeat); notify("Break over", MSG.focus); }
    setMode("focus", { autoStart: s.autoFocus && !examLock });
  }
}
export function skip() { complete({ skipped: true }); }

function notify(title, body) {
  const t = h(`<div class="toast pomo-toast">🍅 <b>${esc(title)}</b> · ${esc(body)}</div>`);
  document.body.append(t);
  setTimeout(() => t.remove(), 4000);
}

// one ticker for the whole app
setInterval(() => {
  const x = st();
  if (x.running && x.endsAt && Date.now() >= x.endsAt) {
    // if the app was closed for a long time, finish quietly
    complete({ silent: Date.now() - x.endsAt > 90_000 });
  }
  emit();
}, 500);
syncSound.playing = null;
// resume the focus sound after a reload if the timer was running (needs a click on some browsers)
setTimeout(syncSound, 300);

/** Mocks: pause the timer and silence everything. */
export function setExamLock(on) {
  if (on === examLock) return;
  examLock = on;
  if (on && st().running) { pause(); store.set("pomo.pausedByExam", true); }
  syncSound(); emit();
  if (!on && store.get("pomo.pausedByExam", false)) {
    store.del("pomo.pausedByExam");
    notify("Focus timer paused", "it was paused for your mock test; press ▶ to continue");
  }
}

// ---------------------------------------------------------------- top-bar widget
export function mountWidget(topbar) {
  const w = h(`<div class="pomo-widget" title="Focus timer"><button class="pomo-w-play" aria-label="Start or pause focus timer">▶</button><a href="#/focus" class="pomo-w-time">25:00</a></div>`);
  topbar.insertBefore(w, $("#themeBtn", topbar));
  $(".pomo-w-play", w).onclick = (e) => { e.preventDefault(); toggle(); };
  const paint = () => {
    const x = st();
    $(".pomo-w-time", w).textContent = "🍅 " + fmt(remaining());
    $(".pomo-w-play", w).textContent = x.running ? "❚❚" : "▶";
    w.dataset.mode = x.mode;
    w.classList.toggle("running", x.running);
    if (x.running && !document.body.classList.contains("exam-mode")) document.title = `${fmt(remaining())} · ${MODES[x.mode]}`;
    else if (document.title.includes(" · ")) document.title = "GATE CSE PYQ Practice";
  };
  listeners.add(paint);
  paint();
}

// ---------------------------------------------------------------- Focus page
export function viewFocus(app, DB) {
  let day = today();
  app.innerHTML = `<div class="wrap focus-wrap">
    <div class="focus-main">
      <div class="card pomo-card" id="pomoCard">
        <div class="pomo-tabs">${Object.entries(MODES).map(([k, v]) => `<button data-mode="${k}">${v}</button>`).join("")}</div>
        <div class="pomo-time" id="pomoTime">25:00</div>
        <div class="pomo-bar"><i id="pomoBar"></i></div>
        <div class="row" style="justify-content:center;gap:10px">
          <button class="btn btn-lg pomo-start" id="pomoStart">Start</button>
          <button class="btn btn-ghost" id="pomoSkip" title="Finish this interval now">Skip ⏭</button>
          <button class="btn btn-ghost" id="pomoReset" title="Restart this interval">Reset ↺</button>
        </div>
        <div class="pomo-msg"><span id="pomoRound"></span> <span id="pomoMsg"></span></div>
        <div class="pomo-now" id="pomoNow"></div>
        <div class="kbd" style="text-align:center">Keys on this page: <kbd>Space</kbd> start/pause · <kbd>T</kbd> new task</div>
      </div>
      <div class="card">
        <div class="row" style="margin-bottom:10px"><h2 style="margin:0">Plan</h2><div class="spacer"></div>
          <button class="btn btn-sm btn-ghost" id="dayPrev" aria-label="Previous day">‹</button><b id="dayLbl"></b><button class="btn btn-sm btn-ghost" id="dayNext" aria-label="Next day">›</button></div>
        <div id="taskList"></div>
        <form class="pomo-add" id="taskForm">
          <input type="text" id="tTitle" placeholder="What will you work on? (e.g. Revise paging, 20 OS PYQs)" maxlength="140">
          <input type="number" id="tEst" min="1" max="20" value="1" title="Estimated pomodoros" aria-label="Estimated pomodoros">
          <button class="btn btn-primary">Add</button>
        </form>
        <div class="row small" style="margin-top:10px">
          <select id="tTopic" style="max-width:340px"><option value="">+ Plan a syllabus topic…</option>${DB.tree.map((s) => `<optgroup label="${esc(s.subject)}">${s.topics.map((t) => `<option value="${esc(s.subject + "||" + t.topic)}">${esc(t.topic)} (${t.ids.length} PYQs)</option>`).join("")}</optgroup>`).join("")}</select>
          <div class="spacer"></div><button class="btn btn-sm btn-ghost" id="clearDone">Clear finished</button>
        </div>
        <div class="pomo-summary" id="planSum"></div>
      </div>
    </div>
    <aside class="focus-side">
      <div class="card"><h2>Focus sound</h2>
        <div class="field"><select id="sSound">${FOCUS_SOUNDS.map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</select></div>
        <div class="field"><span class="lbl">Volume</span><input type="range" id="sSoundVol" min="0" max="1" step="0.05"></div>
        <label class="row small"><input type="checkbox" id="sSoundBreaks"> Keep playing during breaks</label>
        <div class="opt-desc">Plays only while a focus timer is running. Never plays in mock tests.</div></div>
      <div class="card"><h2>Timer</h2>
        <div class="grid" style="grid-template-columns:repeat(3,1fr);gap:8px">
          <label class="field small">Focus<input type="number" id="sFocus" min="1" max="120"></label>
          <label class="field small">Short<input type="number" id="sShort" min="1" max="60"></label>
          <label class="field small">Long<input type="number" id="sLong" min="1" max="90"></label></div>
        <label class="field small">Long break after every<input type="number" id="sEvery" min="1" max="12"> focus sessions</label>
        <label class="row small"><input type="checkbox" id="sAutoB"> Auto-start breaks</label>
        <label class="row small"><input type="checkbox" id="sAutoF"> Auto-start focus after breaks</label>
        <label class="row small"><input type="checkbox" id="sAutoC"> Tick a task off when its pomodoros are done</label>
        <h3 style="margin-top:16px">Alarm</h3>
        <div class="row" style="flex-wrap:nowrap"><select id="sAlarm">${ALARMS.map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</select><button class="btn btn-sm" id="sTest">▶ Test</button></div>
        <div class="field" style="margin-top:8px"><span class="lbl">Volume</span><input type="range" id="sAlarmVol" min="0" max="1" step="0.05"></div>
        <label class="field small">Repeat<input type="number" id="sRepeat" min="1" max="5"></label></div>
      <div class="card"><h2>Focus report</h2><div id="report"></div></div>
    </aside></div>`;

  // ---- timer UI
  const paint = () => {
    const x = st(), s = S(), rem = remaining();
    $$(".pomo-tabs button").forEach((b) => b.classList.toggle("on", b.dataset.mode === x.mode));
    $("#pomoCard").dataset.mode = x.mode;
    $("#pomoTime").textContent = fmt(rem);
    $("#pomoBar").style.width = 100 * (1 - rem / lenOf(x.mode, s)) + "%";
    $("#pomoStart").textContent = x.running ? "Pause" : rem < lenOf(x.mode, s) - 1 ? "Resume" : "Start";
    $("#pomoRound").textContent = "#" + (x.round || 1);
    $("#pomoMsg").textContent = MSG[x.mode];
    const act = tasks().find((t) => t.id === store.get("pomo.active", null));
    $("#pomoNow").innerHTML = act ? `Working on: <b>${esc(act.title)}</b>` : `<span class="muted">Pick a task below to track pomodoros against it.</span>`;
  };
  listeners.add(paint);
  $$(".pomo-tabs button").forEach((b) => (b.onclick = () => {
    if (st().running && !confirm("The timer is running. Switch and reset it?")) return;
    setMode(b.dataset.mode);
  }));
  $("#pomoStart").onclick = toggle;
  $("#pomoSkip").onclick = () => { if (confirm("Finish this interval now?")) skip(); };
  $("#pomoReset").onclick = reset;

  // ---- planner
  const minutesFor = (n, s = S()) => {
    // focus + breaks for n pomodoros, following the long-break rhythm
    let m = 0;
    for (let i = 1; i <= n; i++) m += s.focus + (i < n ? (i % s.longEvery === 0 ? s.long : s.short) : 0);
    return m;
  };
  const paintTasks = () => {
    const all = tasks().filter((t) => t.day === day);
    const active = store.get("pomo.active", null);
    $("#dayLbl").textContent = day === today() ? "Today" : new Date(day + "T00:00").toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });
    $("#taskList").innerHTML = all.length ? all.map((t) => `
      <div class="pomo-task ${t.finished ? "done" : ""} ${t.id === active ? "active" : ""}" data-id="${t.id}">
        <input type="checkbox" class="t-check" ${t.finished ? "checked" : ""} aria-label="Done">
        <div class="t-main"><div class="t-title">${esc(t.title)}</div>
          ${t.topic ? `<a href="#" class="t-practise small" data-topic="${esc(t.topic)}">Practise these PYQs →</a>` : ""}</div>
        <span class="t-count" title="pomodoros done / planned">${t.done || 0}<span class="muted">/${t.est}</span></span>
        <button class="btn btn-sm btn-ghost t-plus" title="Plan one more pomodoro">+1</button>
        <button class="btn btn-sm btn-ghost t-del" title="Delete">✕</button>
      </div>`).join("") : `<div class="empty" style="padding:18px">No tasks planned for this day.</div>`;
    const left = all.filter((t) => !t.finished).reduce((a, t) => a + Math.max(0, t.est - (t.done || 0)), 0);
    const doneP = all.reduce((a, t) => a + (t.done || 0), 0), estP = all.reduce((a, t) => a + t.est, 0);
    const mins = minutesFor(left);
    const fin = new Date(Date.now() + (mins + (st().running && st().mode === "focus" ? 0 : 0)) * 60000);
    $("#planSum").innerHTML = all.length
      ? `🍅 <b>${doneP}/${estP}</b> pomodoros · ${left ? `${left} left ≈ ${Math.floor(mins / 60)}h ${mins % 60}m${day === today() ? ` · finish around <b>${fin.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</b>` : ""}` : "all done 🎉"}`
      : "";
    $$(".pomo-task").forEach((row) => {
      const id = row.dataset.id;
      const upd = (fn) => { const a = tasks(); const t = a.find((y) => y.id === id); fn(t, a); saveTasks(a); paintTasks(); paint(); };
      row.onclick = (e) => { if (e.target.closest("button,input,a")) return; store.set("pomo.active", store.get("pomo.active", null) === id ? null : id); paintTasks(); paint(); };
      $(".t-check", row).onchange = (e) => upd((t) => (t.finished = e.target.checked));
      $(".t-plus", row).onclick = () => upd((t) => (t.est = Math.min(20, t.est + 1)));
      $(".t-del", row).onclick = () => upd((t, a) => a.splice(a.indexOf(t), 1));
      $(".t-practise", row)?.addEventListener("click", (e) => {
        e.preventDefault();
        const cfg = store.get("builder", {});
        store.set("builder", { ...cfg, topics: [e.target.dataset.topic] });
        store.set("builder.open", [e.target.dataset.topic.split("||")[0]]);
        store.set("pomo.active", id);
        location.hash = "#/practice";
      });
    });
  };
  const addTask = (title, est, topic) => {
    const a = tasks();
    const t = { id: uid(), day, title, est: Math.max(1, Math.min(20, est || 1)), done: 0, finished: false, topic: topic || null };
    a.push(t); saveTasks(a);
    if (!store.get("pomo.active", null) && day === today()) store.set("pomo.active", t.id);
    paintTasks(); paint();
  };
  $("#taskForm").onsubmit = (e) => { e.preventDefault(); const v = $("#tTitle").value.trim(); if (!v) return; addTask(v, +$("#tEst").value); $("#tTitle").value = ""; $("#tEst").value = 1; };
  $("#tTopic").onchange = (e) => {
    const k = e.target.value; if (!k) return;
    const [sec, topic] = k.split("||");
    const n = DB.tree.find((s) => s.subject === sec)?.topics.find((t) => t.topic === topic)?.ids.length || 0;
    addTask(`${topic} (${sec}): ${n} PYQs + theory`, Math.max(1, Math.round(n / 8)), k);
    e.target.value = "";
  };
  $("#clearDone").onclick = () => { saveTasks(tasks().filter((t) => !(t.day === day && t.finished))); paintTasks(); };
  const shift = (n) => { const d = new Date(day + "T00:00"); d.setDate(d.getDate() + n); day = today(d); paintTasks(); };
  $("#dayPrev").onclick = () => shift(-1);
  $("#dayNext").onclick = () => shift(1);

  // ---- settings
  const s0 = S();
  const bind = (id, key, kind = "num") => {
    const el = $("#" + id);
    if (kind === "bool") el.checked = !!s0[key]; else el.value = s0[key];
    el.addEventListener(kind === "range" ? "input" : "change", () => {
      const s = S();
      s[key] = kind === "bool" ? el.checked : kind === "num" ? Math.max(+el.min || 1, Math.min(+el.max || 999, Math.round(+el.value) || DEFAULTS[key])) : kind === "range" ? +el.value : el.value;
      if (kind === "num") el.value = s[key];
      store.set("pomo.settings", s);
      if (["focus", "short", "long"].includes(key) && !st().running && st().mode === key) reset();
      if (key === "soundVol") setFocusVolume(s.soundVol);
      if (key === "sound" || key === "soundInBreaks") { syncSound.playing = null; stopFocusSound(); syncSound(); }
      paint(); paintTasks();
    });
  };
  bind("sFocus", "focus"); bind("sShort", "short"); bind("sLong", "long"); bind("sEvery", "longEvery");
  bind("sAutoB", "autoBreaks", "bool"); bind("sAutoF", "autoFocus", "bool"); bind("sAutoC", "autoCheck", "bool");
  bind("sAlarm", "alarm", "str"); bind("sAlarmVol", "alarmVol", "range"); bind("sRepeat", "alarmRepeat");
  bind("sSound", "sound", "str"); bind("sSoundVol", "soundVol", "range"); bind("sSoundBreaks", "soundInBreaks", "bool");
  $("#sTest").onclick = () => { unlockAudio(); const s = S(); playAlarm(s.alarm, s.alarmVol, 1); };
  // preview a focus sound for 4 s when picked while the timer is stopped
  $("#sSound").addEventListener("change", (e) => {
    if (st().running || e.target.value === "none") return;
    unlockAudio(); playFocusSound(e.target.value, S().soundVol);
    setTimeout(() => { if (!st().running) stopFocusSound(); }, 4000);
  });

  // ---- report (last 7 days)
  const paintReport = () => {
    const log = store.get("pomo.log", {});
    const days = [...Array(7)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - (6 - i)); return today(d); });
    const max = Math.max(25, ...days.map((d) => log[d]?.min || 0));
    const total = days.reduce((a, d) => a + (log[d]?.min || 0), 0);
    $("#report").innerHTML = `<div class="pomo-chart">${days.map((d) => { const m = log[d]?.min || 0; return `<div class="pc-col" title="${d}: ${m} min, ${log[d]?.pomos || 0} pomodoros"><div class="pc-bar" style="height:${(100 * m) / max}%"></div><span>${new Date(d + "T00:00").toLocaleDateString(undefined, { weekday: "narrow" })}</span></div>`; }).join("")}</div>
      <div class="small muted" style="margin-top:8px">Last 7 days: <b>${Math.floor(total / 60)}h ${total % 60}m</b> focused · today ${log[today()]?.min || 0} min</div>`;
  };
  const onChanged = () => { paintTasks(); paintReport(); };
  window.addEventListener("pomo:changed", onChanged);

  const onKey = (e) => {
    if (e.target.matches("input, textarea, select") || $(".modal-bg")) return;
    if (e.code === "Space") { e.preventDefault(); toggle(); }
    else if (e.key === "t" || e.key === "T") { e.preventDefault(); $("#tTitle").focus(); }
  };
  document.addEventListener("keydown", onKey);
  paint(); paintTasks(); paintReport();
  return () => { listeners.delete(paint); window.removeEventListener("pomo:changed", onChanged); document.removeEventListener("keydown", onKey); };
}
