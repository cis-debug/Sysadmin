"use strict";
const app = document.getElementById("app");
const KEY = "sysadminlab", DAY = 864e5, DELAYS = [0, 1, 3, 7, 21];
let S = { q: {}, tasks: {}, hard: {}, tests: [] };
try { Object.assign(S, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const $ = s => app.querySelector(s);
const ALL = CH.flatMap(c => c.quiz.map((q, i) => ({ id: c.id + ":" + i, c, q })));
const PROJECTS = [...CH.map(c => ({ id: c.id, ...c.projet })), { id: "final", ...FINAL }];

/* --- progression --- */
function record(id, good) {
  const r = S.q[id] || { box: 0, ok: 0, n: 0 };
  r.n++; if (good) r.ok++;
  r.box = good ? Math.min(r.box + 1, 4) : 0;
  r.due = Date.now() + DELAYS[r.box] * DAY;
  S.q[id] = r; save();
}
function score(c) {
  let ok = 0, n = 0;
  c.quiz.forEach((_, i) => { const r = S.q[c.id + ":" + i]; if (r) { ok += r.ok; n += r.n; } });
  return n ? Math.round(100 * ok / n) : null;
}
const projectPct = p => Math.round(100 * p.taches.filter((_, i) => S.tasks[p.id + ":" + i]).length / p.taches.length);
const due = () => ALL.filter(x => S.q[x.id] && S.q[x.id].due <= Date.now());
const weak = () => CH.map(c => ({ c, s: score(c) }))
  .filter(x => S.hard[x.c.id] || (x.s !== null && x.s < 70))
  .sort((a, b) => (a.s ?? 0) - (b.s ?? 0));

/* --- série de questions --- */
function runQuiz(box, items, done, deadline) {
  let i = 0, good = 0; const missed = [];
  let timer;
  const finish = () => {
    clearInterval(timer);
    const pct = Math.round(100 * good / items.length);
    box.innerHTML = `<h3>Résultat : ${good}/${items.length} (${pct} %)</h3>` +
      (missed.length ? `<p>À revoir :</p><ul>${[...new Set(missed)].map(c => `<li><a href="#/c/${c.id}">${esc(c.titre)}</a></li>`).join("")}</ul>` : '<p class="ok">Sans faute.</p>');
    done && done(pct);
  };
  const show = () => {
    if (i >= items.length) return finish();
    const { id, c, q } = items[i];
    box.innerHTML = `<p class="mut">Question ${i + 1}/${items.length} <span class="clock"></span></p><p><strong>${esc(q[0])}</strong></p><div></div>`;
    const zone = box.querySelector("div");
    shuffle([q[1], q[2], q[3]]).forEach(t => {
      const b = document.createElement("button");
      b.className = "opt"; b.textContent = t;
      b.onclick = () => {
        const ok = t === q[1];
        record(id, ok); if (ok) good++; else missed.push(c);
        zone.querySelectorAll("button").forEach(x => { x.disabled = true; if (x.textContent === q[1]) x.classList.add("good"); });
        if (!ok) b.classList.add("wrong");
        zone.insertAdjacentHTML("beforeend", `<p class="${ok ? "ok" : "ko"}">${ok ? "Juste." : "Faux."} ${esc(q[4])}</p><button class="primary">Suivant</button>`);
        zone.lastElementChild.onclick = () => { i++; show(); };
      };
      zone.appendChild(b);
    });
  };
  if (deadline) timer = setInterval(() => {
    if (!box.isConnected) return clearInterval(timer);
    const left = Math.max(0, Math.round((deadline - Date.now()) / 1000));
    const el = box.querySelector(".clock");
    if (el) el.textContent = `· ${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
    if (!left) { items.slice(i).forEach(x => missed.push(x.c)); finish(); }
  }, 500);
  show();
}

const projectHTML = p => `<div class="card"><h3>${esc(p.nom)}</h3><p>${esc(p.contexte)}</p>
  <div class="bar"><i data-bar="${p.id}" style="width:${projectPct(p)}%"></i></div>
  ${p.taches.map((t, i) => `<label class="task"><input type="checkbox" data-task="${p.id}:${i}" ${S.tasks[p.id + ":" + i] ? "checked" : ""}> ${esc(t)}</label>`).join("")}
  <p class="mut">Livrables : ${p.preuve.map(esc).join(" · ")}</p></div>`;
function bindTasks() {
  app.querySelectorAll("[data-task]").forEach(x => x.onchange = () => {
    S.tasks[x.dataset.task] = x.checked; save();
    const id = x.dataset.task.split(":")[0];
    $(`[data-bar="${id}"]`).style.width = projectPct(PROJECTS.find(p => p.id === id)) + "%";
  });
}

/* --- pages --- */
const pages = {
  home() {
    const answered = ALL.filter(x => S.q[x.id]).length;
    const finished = PROJECTS.filter(p => projectPct(p) === 100).length;
    const w = weak();
    app.innerHTML = `<section class="hero"><canvas></canvas><h1>Apprendre. Pratiquer. Dépanner.</h1>
      <p class="type"></p>
      <p>${answered}/${ALL.length} questions vues · ${finished}/${PROJECTS.length} projets terminés · ${due().length} à réviser</p>
      <a class="btn primary" href="#/revision">Réviser maintenant</a></section>
      ${w.length ? `<h2>Tes points faibles</h2><div class="card">${w.map(x => `<p><a href="#/c/${x.c.id}">${esc(x.c.titre)}</a> <span class="ko">${x.s === null ? "marqué difficile" : x.s + " %"}</span></p>`).join("")}</div>` : ""}
      ${BLOCS.map((b, n) => `<h2>${n + 1}. ${b}</h2><div class="grid">${CH.filter(c => c.bloc === n).map(c => { const s = score(c); return `<a class="card" href="#/c/${c.id}"><strong>${esc(c.titre)}</strong><p class="mut">Quiz : ${s === null ? "à faire" : s + " %"} · Projet : ${projectPct(c.projet && { id: c.id, ...c.projet })} %</p><div class="bar"><i style="width:${s || 0}%"></i></div></a>`; }).join("")}</div>`).join("")}
      <h2>Pour finir</h2>${projectHTML(PROJECTS.at(-1))}
      <h2>Ma sauvegarde</h2><p class="mut">La progression reste dans ce navigateur. Exporte-la pour changer d'appareil.</p>
      <button id="exp">Exporter</button> <label class="btn">Importer<input id="imp" type="file" accept=".json" hidden></label>`;
    bindTasks(); hero();
    $("#exp").onclick = () => {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: "application/json" }));
      a.download = "progression.json"; a.click();
    };
    $("#imp").onchange = async e => {
      try {
        const d = JSON.parse(await e.target.files[0].text());
        if (!d || typeof d.q !== "object") throw 0;
        S = { q: d.q, tasks: d.tasks || {}, hard: d.hard || {}, tests: d.tests || [], lab: d.lab || {} }; save(); route();
      } catch (x) { alert("Fichier de progression invalide."); }
    };
  },
  c(id) {
    const c = CH.find(x => x.id === id);
    if (!c) return pages.home();
    const next = CH[CH.indexOf(c) + 1];
    app.innerHTML = `<p><a href="#/">← Parcours</a></p><h1>${esc(c.titre)}</h1>
      <button id="hard">${S.hard[c.id] ? "★ Marqué difficile" : "☆ C'est difficile pour moi"}</button>
      <h2>Rappel</h2><ul>${c.rappel.map(r => `<li>${r}</li>`).join("")}</ul>
      <h2>Commandes</h2><pre>${esc(c.cmd)}</pre>
      <h2>Pièges fréquents</h2><div class="card"><ul>${c.pieges.map(r => `<li>${esc(r)}</li>`).join("")}</ul></div>
      <h2>Exercices</h2>${c.exos.map(([q, a]) => `<div class="card"><p>${esc(q)}</p><details><summary>Voir la correction</summary><p>${esc(a)}</p></details></div>`).join("")}
      <h2>Test technique</h2><div class="card" id="quiz"></div>
      <h2>Projet</h2>${projectHTML({ id: c.id, ...c.projet })}
      ${next ? `<p><a class="btn" href="#/c/${next.id}">Chapitre suivant →</a></p>` : ""}`;
    $("#hard").onclick = e => { S.hard[c.id] = !S.hard[c.id]; save(); e.target.textContent = S.hard[c.id] ? "★ Marqué difficile" : "☆ C'est difficile pour moi"; };
    runQuiz($("#quiz"), ALL.filter(x => x.c === c)); bindTasks();
  },
  revision() {
    const items = shuffle(due()).slice(0, 15);
    const extra = shuffle(ALL.filter(x => S.hard[x.c.id])).slice(0, 10);
    app.innerHTML = `<h1>Révision</h1><p>Une erreur revient tout de suite. Une bonne réponse revient après 1, 3, 7 puis 21 jours.</p><div class="card" id="quiz"></div>`;
    const list = items.length ? items : extra;
    if (list.length) runQuiz($("#quiz"), list);
    else $("#quiz").innerHTML = "<p>Rien à réviser pour le moment. Fais le quiz d'un nouveau chapitre.</p>";
  },
  test() {
    app.innerHTML = `<h1>Test technique</h1><p>20 questions tirées au hasard, 15 minutes, comme en entretien. Objectif : 70 %.</p>
      <div class="card" id="quiz"><button class="primary" id="go">Commencer</button></div>
      ${S.tests.length ? `<h2>Historique</h2><ul>${S.tests.slice(-8).reverse().map(t => `<li>${esc(t.d)} : <span class="${t.p >= 70 ? "ok" : "ko"}">${Number(t.p)} %</span></li>`).join("")}</ul>` : ""}`;
    $("#go").onclick = () => runQuiz($("#quiz"), shuffle(ALL).slice(0, 20), p => { S.tests.push({ d: new Date().toLocaleDateString("fr-FR"), p }); save(); }, Date.now() + 9e5);
  },
  tickets() {
    app.innerHTML = `<h1>Pannes d'entreprise</h1><p>Écris ta méthode sur papier, puis compare.</p>` +
      TICKETS.map(([t, a], i) => `<div class="card"><strong>Ticket #${101 + i}</strong><p>${esc(t)}</p><details><summary>Démarche attendue</summary><p>${esc(a)}</p></details></div>`).join("");
  },
  profil() {
    const skills = [["Réseaux", "Adressage IP, DNS, DHCP, OSI et TCP/IP, Cisco (VLAN, ACL, NAT), pare-feu"], ["Windows Server", "Active Directory, GPO, NTFS et partages, sauvegarde, WDS, PowerShell"], ["Linux", "Commandes, droits, Apache 2, vsFTPd"], ["Cloud et AWS", "Modèles de services, stockage, disponibilité, identité, coûts"]];
    const soft = [["Rigueur", "Je note mes configurations et je teste avant de conclure."], ["Résolution de problèmes", "Je diagnostique dans l'ordre : câble, IP, passerelle, DNS, service."], ["Communication", "Je cherche à expliquer une panne avec des mots simples."], ["Curiosité", "Je monte un labo pour comprendre ce que je configure."]];
    const cards = l => `<div class="grid">${l.map(([t, d]) => `<div class="card"><h3>${t}</h3><p>${d}</p></div>`).join("")}</div>`;
    app.innerHTML = `<h1>Profil</h1><p>En formation en administration systèmes et réseaux.</p><h2>Compétences en cours d'acquisition</h2>${cards(skills)}<h2>Soft skills</h2>${cards(soft)}`;
  },
  outils() {
    app.innerHTML = `<h1>Outils de calcul</h1>
      <div class="card"><h3>Sous-réseau et binaire</h3><input id="ip" value="192.168.10.77" aria-label="Adresse IP"> / <input id="pf" type="number" min="1" max="30" value="26" aria-label="Préfixe"><pre id="net"></pre></div>
      <div class="card"><h3>chmod</h3>${["Propriétaire", "Groupe", "Autres"].map((w, i) => `<p>${w} : ${[4, 2, 1].map(v => `<label><input type="checkbox" class="perm" data-i="${i}" value="${v}" ${v === 4 || (!i && v === 2) ? "checked" : ""}> ${{ 4: "r", 2: "w", 1: "x" }[v]}</label> `).join("")}</p>`).join("")}<pre id="mod"></pre></div>
      <div class="card"><h3>Capacité RAID</h3><select id="lvl" aria-label="Niveau RAID"><option>0</option><option>1</option><option selected>5</option><option>6</option><option>10</option></select> <input id="nb" type="number" min="2" value="4" aria-label="Nombre de disques"> disques de <input id="sz" type="number" min="1" value="2" aria-label="Taille en To"> To<pre id="raid"></pre></div>`;
    const toIP = n => [24, 16, 8, 0].map(s => (n >>> s) & 255).join(".");
    const net = () => {
      const o = $("#ip").value.trim().split("."), p = Number($("#pf").value);
      if (o.length !== 4 || o.some(x => !/^\d{1,3}$/.test(x) || +x > 255) || !(p >= 1 && p <= 30)) return void ($("#net").textContent = "Adresse ou préfixe (1 à 30) invalide.");
      const ip = o.reduce((a, x) => (a * 256) + +x, 0), mask = (~0 << (32 - p)) >>> 0, n = (ip & mask) >>> 0, b = (n | ~mask) >>> 0;
      $("#net").textContent = `Binaire   ${o.map(x => (+x).toString(2).padStart(8, "0")).join(".")}\nMasque    ${toIP(mask)}\nRéseau    ${toIP(n)}\nBroadcast ${toIP(b)}\nHôtes     ${toIP(n + 1)} à ${toIP(b - 1)} (${b - n - 1})`;
    };
    const mod = () => {
      const d = [0, 0, 0];
      app.querySelectorAll(".perm:checked").forEach(x => d[x.dataset.i] += +x.value);
      $("#mod").textContent = `chmod ${d.join("")} fichier\n${d.map(v => (v & 4 ? "r" : "-") + (v & 2 ? "w" : "-") + (v & 1 ? "x" : "-")).join("")}`;
    };
    const raid = () => {
      const l = $("#lvl").value, n = +$("#nb").value, s = +$("#sz").value;
      const min = { 0: 2, 1: 2, 5: 3, 6: 4, 10: 4 }[l];
      $("#raid").textContent = !Number.isInteger(n) || n < min || (l === "10" && n % 2) || !(s > 0) ? `RAID ${l} : au moins ${min} disques${l === "10" ? ", en nombre pair" : ""}.` :
        `Capacité utile : ${{ 0: n, 1: 1, 5: n - 1, 6: n - 2, 10: n / 2 }[l] * s} To`;
    };
    $("#ip").oninput = $("#pf").oninput = net;
    app.querySelectorAll(".perm").forEach(x => x.onchange = mod);
    $("#lvl").onchange = $("#nb").oninput = $("#sz").oninput = raid;
    net(); mod(); raid();
  },
  labo() {
    app.innerHTML = `<h1>Mon environnement réel</h1>
      <div class="grid"><div class="card"><h3>Proxmox VE 9</h3><p>Hyperviseur installé directement sur une machine dédiée. Interface : https://IP:8006.</p></div>
      <div class="card"><h3>VMware Workstation</h3><p>S'installe sur ton PC. Réseaux : Bridged, NAT, Host-only.</p></div></div>
      <h2>Plan du labo</h2><pre>Internet
   |
[pfSense / OPNsense]── DMZ 192.168.20.0/24 ── SRV-WEB (.10 Apache, vsftpd)
   |
LAN 192.168.10.0/24
   ├── SRV-DC01  .10  AD, DNS, DHCP
   ├── SRV-FILE  .11  partages, sauvegarde
   └── PC-CLI01  DHCP</pre>
      <h2>Ressources indicatives</h2><ul><li>Hôte : 16 Go de RAM minimum, 32 Go confortables, SSD.</li><li>Windows Server : 4 Go. Client Windows : 4 Go. Debian : 1 Go. Pare-feu : 2 Go.</li></ul>
      <h2>Règles</h2><ul><li>Réseau de labo isolé : ton DHCP ne doit jamais répondre sur le réseau de la maison.</li><li>Snapshot avant chaque changement.</li><li>Versions d'évaluation de Windows Server sur le site de Microsoft.</li><li>Cisco : Packet Tracer (Cisco Networking Academy).</li></ul>`;
  }
};

/* --- animation d'accueil --- */
let raf, typer;
function hero() {
  const cv = $("canvas"), g = cv.getContext("2d"), line = $(".type");
  const text = "$ ping compétences : 0% de perte avec de la pratique";
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !g) { line.textContent = text; return; }
  let k = 0; typer = setInterval(() => { line.textContent = text.slice(0, ++k); if (k >= text.length) clearInterval(typer); }, 45);
  cv.width = cv.clientWidth; cv.height = cv.clientHeight;
  const pts = Array.from({ length: 35 }, () => [Math.random() * cv.width, Math.random() * cv.height, Math.random() - .5, Math.random() - .5]);
  const draw = () => {
    g.clearRect(0, 0, cv.width, cv.height);
    g.fillStyle = g.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue("--acc");
    pts.forEach((p, i) => {
      p[0] += p[2] * .5; p[1] += p[3] * .5;
      if (p[0] < 0 || p[0] > cv.width) p[2] *= -1;
      if (p[1] < 0 || p[1] > cv.height) p[3] *= -1;
      g.fillRect(p[0] - 2, p[1] - 2, 4, 4);
      pts.slice(i + 1).forEach(q => { if (Math.hypot(p[0] - q[0], p[1] - q[1]) < 90) { g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); } });
    });
    raf = requestAnimationFrame(draw);
  };
  draw();
}

function route() {
  cancelAnimationFrame(raf); clearInterval(typer);
  const [, name = "", arg] = location.hash.split("/");
  (pages[name] || pages.home)(arg);
  document.querySelectorAll("nav a").forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#/" + name));
  scrollTo(0, 0);
}
addEventListener("hashchange", route);
document.getElementById("theme").onclick = () => {
  const t = document.documentElement.dataset.theme === "light" ? "dark" : "light";
  document.documentElement.dataset.theme = t; S.theme = t; save();
};
if (S.theme) document.documentElement.dataset.theme = S.theme;
route();
