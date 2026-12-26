const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;

/* Letters of the name, then loader */
const nameEl = $("#name");
nameEl.setAttribute("aria-label", "Asma Grichi");
nameEl.textContent = "";
[..."Asma Grichi"].forEach((ch, i) => {
  const s = document.createElement("span");
  s.textContent = ch === " " ? "\u00A0" : ch;
  s.style.setProperty("--i", i);
  nameEl.append(s);
});
let n = 0;
const load = setInterval(() => {
  n = Math.min(100, n + Math.ceil(Math.random() * 8));
  $("#pct").textContent = n;
  if (n === 100) {
    clearInterval(load);
    setTimeout(() => { $("#loader").classList.add("hide"); document.body.classList.add("ready"); }, 300);
  }
}, 50);

/* Typing roles */
const roles = ["étudiante en Business Intelligence à l’ESEN", "passionnée de data", "créatrice de personnages comiques", "motion design avec After Effects"];
let r = 0, c = 0, del = false;
(function type() {
  const t = roles[r];
  $("#typed").textContent = t.slice(0, c);
  if (!del && c < t.length) c++;
  else if (!del) { del = true; return setTimeout(type, 1600); }
  else if (c > 0) c--;
  else { del = false; r = (r + 1) % roles.length; }
  setTimeout(type, del ? 35 : 75);
})();

/* Scroll: progress bar, header, parallax, burger */
addEventListener("scroll", () => {
  $("#bar").style.width = scrollY / (document.documentElement.scrollHeight - innerHeight) * 100 + "%";
  $("#nav").classList.toggle("s", scrollY > 60);
  if (!calm) $$("[data-s]").forEach(e => e.style.translate = `0 ${scrollY * e.dataset.s}px`);
});
$("#burger").onclick = () => $("#links").classList.toggle("open");
$$("#links a").forEach(a => a.onclick = () => $("#links").classList.remove("open"));

/* Reveal on scroll and counters */
function count(el) {
  const end = +el.dataset.n; let v = 0;
  const t = setInterval(() => {
    v += end / 70;
    if (v >= end) { v = end; clearInterval(t); }
    el.textContent = Math.round(v);
  }, 20);
}
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add("in");
  e.target.querySelectorAll("[data-n]").forEach(count);
  io.unobserve(e.target);
}), { threshold: .2 });
$$(".rv").forEach(el => io.observe(el));

/* Mascot eyes follow the cursor */
const pupils = $$(".pupil"), mascot = $("#mascot");
addEventListener("mousemove", e => {
  const b = mascot.getBoundingClientRect(), cx = b.left + b.width / 2, cy = b.top + b.height * .4;
  const a = Math.atan2(e.clientY - cy, e.clientX - cx), d = Math.min(9, Math.hypot(e.clientX - cx, e.clientY - cy) / 25);
  pupils.forEach(p => p.style.transform = `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px)`);
});

/* Custom cursor */
if (matchMedia("(pointer:fine)").matches) {
  document.body.classList.add("fine");
  const dot = $("#dot"), ring = $("#ring");
  let x = 0, y = 0, rx = 0, ry = 0;
  addEventListener("mousemove", e => { x = e.clientX; y = e.clientY; dot.style.transform = `translate(${x}px,${y}px)`; });
  (function loop() {
    rx += (x - rx) * .15; ry += (y - ry) * .15;
    ring.style.transform = `translate(${rx}px,${ry}px)`;
    requestAnimationFrame(loop);
  })();
  $$("a,button,.card,#name span").forEach(el => {
    el.addEventListener("mouseenter", () => ring.classList.add("big"));
    el.addEventListener("mouseleave", () => ring.classList.remove("big"));
  });
}

/* Magnetic buttons and tilt cards */
$$(".magnet").forEach(b => {
  b.addEventListener("mousemove", e => {
    const k = b.getBoundingClientRect();
    b.style.transform = `translate(${(e.clientX - k.left - k.width / 2) * .25}px,${(e.clientY - k.top - k.height / 2) * .35}px)`;
  });
  b.addEventListener("mouseleave", () => b.style.transform = "");
});
$$(".tilt").forEach(card => {
  card.addEventListener("mousemove", e => {
    const k = card.getBoundingClientRect(), x = (e.clientX - k.left) / k.width - .5, y = (e.clientY - k.top) / k.height - .5;
    card.style.transform = `perspective(700px) rotateY(${x * 14}deg) rotateX(${-y * 14}deg) translateY(-6px)`;
  });
  card.addEventListener("mouseleave", () => card.style.transform = "");
});

/* Copy e-mail */
$("#copy").onclick = () => {
  navigator.clipboard?.writeText("aa4770342@gmail.com");
  const t = $("#toast");
  t.textContent = "E-mail copié !";
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 2000);
};

/* Interactive network background */
const cv = $("#net"), g = cv.getContext("2d");
let W, H, pts = [], mx = -999, my = -999;
function size() {
  W = cv.width = innerWidth; H = cv.height = innerHeight;
  pts = Array.from({ length: Math.min(70, W / 18 | 0) }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .4, vy: (Math.random() - .5) * .4 }));
}
addEventListener("resize", size);
addEventListener("mousemove", e => { mx = e.clientX; my = e.clientY; });
size();
function draw() {
  g.clearRect(0, 0, W, H);
  pts.forEach((p, i) => {
    p.x += p.vx; p.y += p.vy;
    if (p.x < 0 || p.x > W) p.vx *= -1;
    if (p.y < 0 || p.y > H) p.vy *= -1;
    const dx = p.x - mx, dy = p.y - my, d = Math.hypot(dx, dy);
    if (d < 120) { p.x += dx / d * 1.6; p.y += dy / d * 1.6; }
    g.fillStyle = "#35d6e8"; g.beginPath(); g.arc(p.x, p.y, 2, 0, 7); g.fill();
    for (let j = i + 1; j < pts.length; j++) {
      const q = pts[j], l = Math.hypot(p.x - q.x, p.y - q.y);
      if (l < 130) {
        g.strokeStyle = `rgba(255,79,139,${(1 - l / 130) * .45})`;
        g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(q.x, q.y); g.stroke();
      }
    }
  });
  if (!calm) requestAnimationFrame(draw);
}
draw();

/* Back to top button */
const topBtn = $("#top");
addEventListener("scroll", () => topBtn.classList.toggle("show", scrollY > 600));
topBtn.addEventListener("click", () => scrollTo({ top: 0, behavior: "smooth" }));

/* Skills appear one after the other */
$$(".chips").forEach(ul => ul.querySelectorAll("li").forEach((li, i) => li.style.setProperty("--k", `${.5 + i * .15}s`)));

/* Portrait: initials if the photo is missing */
const avatar = $(".avatar");
const useInitials = () => {
  const s = document.createElement("span");
  s.className = "avatar";
  s.textContent = "AG";
  avatar.replaceWith(s);
};
if (avatar.complete && avatar.naturalWidth === 0) useInitials();
else avatar.addEventListener("error", useInitials);

/* Contact form: validation, then the e-mail app opens */
const form = $("#contact-form"), feedback = $("#c-err");
form.addEventListener("submit", e => {
  e.preventDefault();
  const name = $("#c-name").value.trim(), email = $("#c-email").value.trim(), text = $("#c-msg").value.trim();
  feedback.className = "";
  if (name.length < 2) return feedback.textContent = "Entrez votre nom (2 caractères minimum).";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return feedback.textContent = "Entrez une adresse e-mail valide.";
  if (text.length < 10) return feedback.textContent = "Votre message doit contenir au moins 10 caractères.";
  feedback.textContent = "Merci ! Votre application e-mail va s’ouvrir pour envoyer le message.";
  feedback.className = "ok";
  const subject = encodeURIComponent("Message depuis votre portfolio");
  const body = encodeURIComponent(`${text}\n\n${name} (${email})`);
  location.href = `mailto:aa4770342@gmail.com?subject=${subject}&body=${body}`;
  form.reset();
});
