// Related theory notes (data/theory.json, built from theory/*.md by scraper/build_theory.py).
import { $, esc, h, store } from "./util.js";
import { md } from "./ai.js";

let NOTES = null;
let loading = null;
export function loadTheory() {
  if (NOTES) return Promise.resolve(NOTES);
  loading ||= fetch("data/theory.json")
    .then((r) => (r.ok ? r.json() : { notes: {} }))
    .then((d) => (NOTES = d.notes || {}))
    .catch(() => (NOTES = {}));
  return loading;
}

const keyOf = (q) => `${q.subject}||${q.topic}`;

// Should the card start open? Remembered per situation (after answering / before answering).
export const theoryPref = {
  get(revealed) { return store.get(revealed ? "theory.openAfter" : "theory.openBefore", revealed); },
  set(revealed, v) { store.set(revealed ? "theory.openAfter" : "theory.openBefore", v); },
};

/** Fill `box` with a collapsible theory card for question q. */
export async function mountTheory(box, q, { revealed = true } = {}) {
  if (!box) return;
  const notes = await loadTheory();
  const note = notes[keyOf(q)];
  if (!note) { box.innerHTML = ""; return; }
  const open = theoryPref.get(revealed);
  box.innerHTML = "";
  const el = h(`<details class="theory" ${open ? "open" : ""}>
    <summary><span class="theory-ico">📘</span> <b>Related theory</b> <span class="muted">· ${esc(q.subject)} › ${esc(q.topic)}</span></summary>
    <div class="theory-body ai-body"></div>
    <div class="theory-foot muted small">Study notes written with AI for this app; check doubts against a standard textbook.${revealed ? "" : " Notes never reveal this question's answer."}</div>
  </details>`);
  box.append(el);
  const body = $(".theory-body", el);
  const paint = () => { if (!body.dataset.done) { body.innerHTML = md(note); body.dataset.done = 1; } };
  if (open) paint();
  el.addEventListener("toggle", () => { theoryPref.set(revealed, el.open); if (el.open) paint(); });
}

/** Open a topic's note in a modal (used by the syllabus page). */
export async function showTheoryModal(key, modal) {
  const notes = await loadTheory();
  const note = notes[key];
  const [sec, topic] = key.split("||");
  modal(`<style>.modal{max-width:760px}</style><div class="row"><h3 style="margin:0">📘 ${esc(topic)}</h3><div class="spacer"></div><button class="icon-btn" data-close aria-label="Close">✕</button></div>
    <div class="muted small" style="margin:2px 0 12px">${esc(sec)}</div>
    <div class="ai-body theory-modal">${note ? md(note) : "<i>No note for this topic yet.</i>"}</div>`);
}
