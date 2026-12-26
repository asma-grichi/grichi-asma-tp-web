const $ = s => document.querySelector(s);
const MOVES = { rock: "✊", paper: "✋", scissors: "✌️" };
const BEATS = { rock: "scissors", paper: "rock", scissors: "paper" };
const GOAL = 3;
const LINES = {
  w: ["Bravo ya batal !", "Boum ! Un point pour vous.", "Bien joué, vous marquez !"],
  l: ["Yezzi ! L’ordinateur marque.", "Aïe, pas cette fois.", "L’ordinateur se moque de vous."],
  d: ["Même coup ! On recommence.", "Jumeaux ! Personne ne marque."]
};
const rand = a => a[Math.floor(Math.random() * a.length)];
let ys = 0, cs = 0, streak = 0, best = 0, hist = [], busy = false, sound = true, ctx;

try { best = +localStorage.getItem("rps-best") || 0; } catch (e) {}
$("#best").textContent = best;

/* Sound */
function beep(f, d = .12, type = "square") {
  if (!sound) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(.08, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(.001, ctx.currentTime + d);
    o.connect(g); g.connect(ctx.destination);
    o.start(); o.stop(ctx.currentTime + d);
  } catch (e) {}
}

/* Helpers */
function restart(el, cls) {
  el.classList.remove("shake", "win", "lose", "draw", "bump");
  void el.offsetWidth;
  if (cls) el.classList.add(cls);
}
function confetti() {
  if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  for (let i = 0; i < 45; i++) {
    const s = document.createElement("span");
    s.className = "conf";
    s.textContent = ["🎉", "✨", "⭐", "🎊"][i % 4];
    s.style.cssText = `left:${Math.random() * 100}vw;animation-duration:${2 + Math.random() * 2}s;animation-delay:${Math.random() * .6}s`;
    document.body.append(s);
    setTimeout(() => s.remove(), 5000);
  }
}

/* One round: shake three times, then reveal */
function play(m) {
  if (busy) return;
  busy = true;
  $("#game").classList.add("busy");
  const yh = $("#yh"), ch = $("#ch");
  yh.textContent = ch.textContent = MOVES.rock;
  restart(yh, "shake"); restart(ch, "shake");
  ["Pierre…", "Feuille…", "Ciseaux…"].forEach((t, i) =>
    setTimeout(() => { $("#msg").textContent = t; beep(300 + i * 80); }, i * 450));
  setTimeout(() => reveal(m), 1400);
}

function reveal(m) {
  const c = rand(Object.keys(MOVES));
  const r = m === c ? "d" : BEATS[m] === c ? "w" : "l";
  $("#yh").textContent = MOVES[m];
  $("#ch").textContent = MOVES[c];
  restart($("#yh"), { w: "win", l: "lose", d: "draw" }[r]);
  restart($("#ch"), { w: "lose", l: "win", d: "draw" }[r]);

  if (r === "w") { ys++; streak++; beep(660, .2, "triangle"); }
  else if (r === "l") { cs++; streak = 0; beep(180, .3, "sawtooth"); }
  else beep(440);

  if (streak > best) {
    best = streak;
    $("#best").textContent = best;
    try { localStorage.setItem("rps-best", best); } catch (e) {}
  }
  $("#ys").textContent = ys;
  $("#cs").textContent = cs;
  if (r === "w") restart($("#ys"), "bump");
  if (r === "l") restart($("#cs"), "bump");
  $("#msg").textContent = rand(LINES[r]);
  hist = [...hist, r].slice(-10);
  $("#hist").innerHTML = hist.map(x => `<i class="${x}">${{ w: "G", l: "P", d: "N" }[x]}</i>`).join("");

  if (ys === GOAL || cs === GOAL) return setTimeout(over, 900);
  busy = false;
  $("#game").classList.remove("busy");
}

/* Match over and reset */
function over() {
  const win = ys === GOAL;
  $("#trophy").textContent = win ? "🏆" : "🤖";
  $("#ot").textContent = win ? "Vous gagnez la partie !" : "L’ordinateur gagne la partie !";
  $("#os").textContent = `Score final : ${ys} à ${cs}. Meilleure série : ${best}.`;
  $("#over").classList.add("show");
  if (win) {
    confetti();
    [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => beep(f, .18, "triangle"), i * 140));
  } else beep(150, .5, "sawtooth");
}
function reset() {
  ys = cs = streak = 0; hist = []; busy = false;
  $("#ys").textContent = $("#cs").textContent = 0;
  $("#hist").innerHTML = "";
  $("#yh").textContent = $("#ch").textContent = MOVES.rock;
  restart($("#yh")); restart($("#ch"));
  $("#msg").textContent = "Choisissez votre coup !";
  $("#game").classList.remove("busy");
  $("#over").classList.remove("show");
}

/* Events */
document.querySelectorAll(".picks button").forEach(b => b.onclick = () => play(b.dataset.m));
addEventListener("keydown", e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const m = { p: "rock", f: "paper", c: "scissors" }[e.key.toLowerCase()];
  if (m) play(m);
});
$("#reset").onclick = reset;
$("#again").onclick = reset;
$("#sound").onclick = e => {
  sound = !sound;
  e.target.textContent = sound ? "🔊 Son activé" : "🔇 Son coupé";
};
