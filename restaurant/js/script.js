const $ = s => document.querySelector(s);


window.addEventListener("load", () => setTimeout(() => $("#loader").classList.add("hide"), 900));
addEventListener("scroll", () => {
  $("#nav").classList.toggle("scrolled", scrollY > 60);
  $("#bar").style.width = (scrollY / (document.documentElement.scrollHeight - innerHeight) * 100) + "%";
});
$("#burger").onclick = () => $("#links").classList.toggle("open");
document.querySelectorAll("#links a").forEach(a => a.onclick = () => $("#links").classList.remove("open"));


const words = ["Carthage", "la Médina", "Sidi Bou Saïd", "Djerba", "la Tunisie"];
let w = 0, c = 0, del = false;
(function type() {
  const t = words[w];
  $("#typed").textContent = t.slice(0, c);
  if (!del && c < t.length) c++;
  else if (!del) { del = true; return setTimeout(type, 1400); }
  else if (c > 0) c--;
  else { del = false; w = (w + 1) % words.length; }
  setTimeout(type, del ? 50 : 110);
})();


const icons = ["✦", "🌶️", "🫒", "🌿", "✧"];
for (let i = 0; i < 18; i++) {
  const s = document.createElement("span");
  s.textContent = icons[i % icons.length];
  s.style.cssText = `left:${Math.random() * 100}%;font-size:${12 + Math.random() * 16}px;animation-duration:${9 + Math.random() * 12}s;animation-delay:${-Math.random() * 15}s`;
  $("#particles").append(s);
}


function count(el) {
  const n = +el.dataset.n; let v = 0;
  const t = setInterval(() => {
    v += n / 80;
    if (v >= n) { v = n; clearInterval(t); }
    el.textContent = Math.round(v).toLocaleString("fr-FR");
  }, 20);
}
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add("show");
  e.target.querySelectorAll("[data-n]").forEach(count);
  io.unobserve(e.target);
}), { threshold: .15 });
document.querySelectorAll(".reveal").forEach(el => io.observe(el));


const menu = {
  "Entrées": [
    ["🥟", "Brik à l’œuf", "Feuille croustillante, thon, câpres, œuf coulant", 6],
    ["🥗", "Salade mechouia", "Poivrons et tomates grillés, huile d’olive, thon", 7],
    ["🍲", "Lablabi", "Pois chiches, pain, harissa, cumin, œuf poché", 8],
    ["🧆", "Mlawi au fromage", "Galette dorée, fromage fondant, persil", 7]
  ],
  "Plats": [
    ["🍛", "Couscous au poisson", "Semoule roulée main, poisson du jour, légumes et pois chiches", 26],
    ["🐟", "Poisson grillé Hannibal", "Pêche du jour, citron confit, pommes de terre", 28],
    ["🍳", "Ojja merguez", "Tomates, poivrons, merguez maison, œufs", 16],
    ["🥘", "Tajine tunisien", "Gratin d’œufs, poulet, fromage, persil", 18],
    ["🥘", "ragout", "Bœuf mijoté, petits pois, sauce tomate maison", 20]
  ],
  "Desserts": [
    ["🍮", "Assida zgougou", "Crème de pin d’Alep, noisettes, pignons", 9],
    ["🍚", "Mesfouf sucré", "Semoule fine, raisins secs, grenade et sucre", 8],
    ["🍯", "Baklawa", "Pâte feuilletée, pistaches, miel de fleurs", 8],
    ["🍩", "Makroud", "Semoule et dattes, frit puis miellé", 7],
    ["🍊", "Salade d’oranges", "Eau de fleur d’oranger, cannelle", 6]
  ],
  "Boissons": [
    ["🍵", "Thé aux pignons", "Thé à la menthe, pignons de pin", 6],
    ["🍋", "Citronnade à la menthe", "Citrons pressés, menthe fraîche", 5],
    ["🥤", "Boga cidre", "La boisson gazeuse culte de Tunisie", 4],
    ["☕", "Café turc", "Parfumé à la fleur de géranium", 4]
  ]
};
const tabs = $("#tabs"), list = $("#list");
const slug = s => s.toLowerCase().replace(/œ/g, "oe").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
function show(k, b) {
  tabs.querySelectorAll("button").forEach(x => x.classList.remove("on"));
  b.classList.add("on");
  list.innerHTML = menu[k].map(([, n, d, p]) => `<figure class="dish" tabindex="0" data-n="${n}">
    <img src="images/${slug(n)}.jpg" alt="${n}" loading="lazy">
    <figcaption><h3>${n}</h3><p>${d}</p><b>${p} DT</b></figcaption></figure>`).join("");
  list.querySelectorAll(".dish").forEach((f, i) => f.style.animationDelay = `${i * .08}s`);
}

list.addEventListener("error", e => {
  if (e.target.tagName !== "IMG") return;
  e.target.parentNode.classList.add("nophoto");
  e.target.remove();
}, true);

list.onclick = e => {
  const f = e.target.closest(".dish"), img = f && f.querySelector("img");
  if (!img) return;
  $("#lbimg").src = img.src;
  $("#lbcap").textContent = f.dataset.n;
  $("#lb").classList.add("open");
};
list.onkeydown = e => { if (e.key === "Enter") list.onclick(e); };
$("#lb").onclick = () => $("#lb").classList.remove("open");
addEventListener("keydown", e => { if (e.key === "Escape") $("#lb").classList.remove("open"); });
Object.keys(menu).forEach((k, i) => {
  const b = document.createElement("button");
  b.textContent = k;
  b.onclick = () => show(k, b);
  tabs.append(b);
  if (!i) show(k, b);
});


const rv = [
  ["Un couscous digne de ma grand-mère, et un accueil qui donne envie de revenir.", "Sarra B., Tunis"],
  ["Le poisson grillé est incroyable. Réservation simple, table prête à l’heure.", "Karim M., Sousse"],
  ["Nous avons fêté notre anniversaire de mariage ici. Le makroud est un souvenir d’enfance.", "Ines et Walid, La Marsa"]
];
const box = $("#reviews");
box.innerHTML = rv.map(([t, n], i) => `<blockquote class="${i ? "" : "on"}">“${t}”<cite>★★★★★ ${n}</cite></blockquote>`).join("");
let r = 0;
setInterval(() => {
  const q = box.children;
  q[r].classList.remove("on");
  r = (r + 1) % q.length;
  q[r].classList.add("on");
}, 4500);


const d = $("#date");
d.min = d.value = new Date().toISOString().split("T")[0];
const slots = [];
for (let h = 12; h <= 14; h++) slots.push(h + ":00", h + ":30");
for (let h = 19; h <= 22; h++) slots.push(h + ":00", h + ":30");
$("#time").innerHTML = slots.map(s => `<option>${s}</option>`).join("");
$("#guests").innerHTML = Array.from({ length: 12 }, (_, i) => `<option>${i + 1}</option>`).join("");

$("#form").onsubmit = e => {
  e.preventDefault();
  const n = $("#name").value.trim(), p = $("#phone").value.replace(/\s/g, ""), err = $("#err");
  if (n.length < 3) return err.textContent = "Entrez votre nom complet.";
  if (!/^(\+216)?\d{8}$/.test(p)) return err.textContent = "Numéro invalide : saisissez 8 chiffres, par exemple 20 123 456.";
  if (!d.value || new Date(d.value + "T23:59") < new Date()) return err.textContent = "Choisissez une date à partir d’aujourd’hui.";
  err.textContent = "";
  const t = $("#time").value, g = $("#guests").value;
  $("#recap").textContent = `${n}, votre table pour ${g} personne(s) le ${d.value} à ${t} est prête à être confirmée.`;
  const msg = `Bonjour Dar Hannibal, je souhaite réserver :\nNom : ${n}\nTéléphone : ${p}\nDate : ${d.value} à ${t}\nPersonnes : ${g}\nOccasion : ${$("#occ").value}${$("#gift").value.trim() ? "\nCode jeu : " + $("#gift").value.trim() : ""}`;
  $("#wa").href = "https://wa.me/21620123456?text=" + encodeURIComponent(msg);
  $("#modal").classList.add("open");
  e.target.reset();
  d.value = d.min;
};
$("#close").onclick = () => $("#modal").classList.remove("open");
$("#modal").onclick = e => { if (e.target.id === "modal") e.target.classList.remove("open"); };


const gate = $(".gate");
setTimeout(() => gate.classList.add("open"), 1800);
gate.onclick = () => gate.classList.toggle("open");


const archImg = $(".arch img");
const archFallback = () => archImg.parentNode.textContent = "🏺";
if (archImg.complete && archImg.naturalWidth === 0) archFallback();
else archImg.addEventListener("error", archFallback);
