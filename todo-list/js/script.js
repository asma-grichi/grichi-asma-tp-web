const $ = s => document.querySelector(s);
const KEY = "diary-todos", SKEY = "diary-sound";
let todos = [], filter = "all", fresh = 0, on = true, ac;
try {
  todos = JSON.parse(localStorage.getItem(KEY)) || [];
  on = localStorage.getItem(SKEY) !== "off";
} catch (e) {}

/* Sound effects, made with the Web Audio API (no audio files needed) */
const ctx = () => ac || (ac = new (window.AudioContext || window.webkitAudioContext)());
function noise(dur, f, vol, sweep = 0, q = 1) {
  const a = ctx(), n = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain();
  s.buffer = buf; fl.type = "bandpass"; fl.Q.value = q; g.gain.value = vol;
  fl.frequency.setValueAtTime(f, a.currentTime);
  if (sweep) fl.frequency.exponentialRampToValueAtTime(sweep, a.currentTime + dur);
  s.connect(fl); fl.connect(g); g.connect(a.destination); s.start();
}
function tone(freq, dur, vol, type = "sine", delay = 0) {
  const a = ctx(), t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + .01);
  g.gain.exponentialRampToValueAtTime(.001, t + dur);
  o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur);
}
const SFX = {
  add() { for (let i = 0; i < 5; i++) setTimeout(() => noise(.07, 3200 + i * 250, .25, 0, 4), i * 65); tone(660, .35, .07, "triangle", .35); },
  done() { [784, 988, 1319].forEach((f, i) => tone(f, .5, .12, "sine", i * .09)); },
  undo() { tone(440, .2, .1, "triangle"); tone(330, .25, .1, "triangle", .08); },
  del() { for (let i = 0; i < 5; i++) setTimeout(() => noise(.06, 1500 + Math.random() * 2500, .3, 0, .7), i * 45); },
  page() { noise(.3, 600, .3, 3500, .8); },
  err() { tone(200, .25, .12, "sawtooth"); }
};
const sfx = n => { if (on) try { SFX[n](); } catch (e) {} };

/* Helpers */
const esc = s => s.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const stamp = id => {
  const d = new Date(id);
  return d.toDateString() === new Date().toDateString()
    ? d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })
    : d.toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
};

/* Rendering */
function meta() {
  const left = todos.filter(t => !t.done).length;
  $("#count").textContent = `${left} tâche${left > 1 ? "s" : ""} restante${left > 1 ? "s" : ""}`;
  $("#clear").disabled = todos.every(t => !t.done);
  try { localStorage.setItem(KEY, JSON.stringify(todos)); } catch (e) {}
}
function render(flip) {
  const shown = todos.filter(t => filter === "all" || (filter === "active") === !t.done);
  $("#list").innerHTML = shown.map(t => `<li data-id="${t.id}" class="${t.done ? "done" : ""}${t.id === fresh ? " new" : ""}">
    <time datetime="${new Date(t.id).toISOString()}">${stamp(t.id)}</time>
    <button class="chk" type="button" role="checkbox" aria-checked="${t.done}" aria-label="Terminer : ${esc(t.text)}"></button>
    <span class="txt">${esc(t.text)}</span>
    <button class="del" type="button" aria-label="Supprimer : ${esc(t.text)}">✕</button></li>`).join("");
  fresh = 0;
  $("#empty").hidden = shown.length > 0;
  document.querySelectorAll(".tabs button").forEach(b => b.setAttribute("aria-pressed", b.dataset.f === filter));
  if (flip) {
    const s = $(".sheet");
    s.classList.remove("flip"); void s.offsetWidth; s.classList.add("flip");
  }
  meta();
}

/* Events */
$("#form").onsubmit = e => {
  e.preventDefault();
  const inp = $("#task"), text = inp.value.trim();
  if (!text) {
    $("#err").textContent = "Écrivez une tâche avant d’ajouter.";
    inp.classList.add("bad");
    setTimeout(() => inp.classList.remove("bad"), 400);
    return sfx("err");
  }
  $("#err").textContent = "";
  const t = { id: Date.now(), text, done: false };
  todos.push(t);
  fresh = t.id;
  inp.value = "";
  if (filter === "done") filter = "all";
  render();
  sfx("add");
  $("#list").lastElementChild?.scrollIntoView({ block: "nearest", behavior: "smooth" });
};

$("#list").onclick = e => {
  const li = e.target.closest("li");
  if (!li) return;
  const t = todos.find(x => x.id === +li.dataset.id);
  if (e.target.closest(".chk")) {
    t.done = !t.done;
    li.classList.toggle("done", t.done);
    li.querySelector(".chk").setAttribute("aria-checked", t.done);
    sfx(t.done ? "done" : "undo");
    meta();
    if (filter !== "all") setTimeout(() => render(), 700);
  } else if (e.target.closest(".del")) {
    sfx("del");
    li.classList.add("out");
    setTimeout(() => { todos = todos.filter(x => x !== t); render(); }, 350);
  }
};

document.querySelectorAll(".tabs button").forEach(b => b.onclick = () => {
  filter = b.dataset.f;
  sfx("page");
  render(true);
});
$("#clear").onclick = () => {
  sfx("del");
  todos = todos.filter(t => !t.done);
  render();
};
const snd = $("#sound");
const showSound = () => {
  snd.textContent = on ? "🔊 Sons activés" : "🔇 Sons coupés";
  snd.setAttribute("aria-pressed", on);
};
snd.onclick = () => {
  on = !on;
  try { localStorage.setItem(SKEY, on ? "on" : "off"); } catch (e) {}
  showSound();
  sfx("page");
};

/* Start */
$("#date").textContent = new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
showSound();
render();
