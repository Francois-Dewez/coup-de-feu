{
"use strict";
// Aucune donnée personnelle ici : la date d'examen et la progression restent dans le navigateur, ou passent par le code du carnet.
const NOM = "coup-de-feu-devops-1";
const COUL = { Docker: "#1b5fae", Git: "#ad3d14", "CI/CD": "#6a3cae", Kubernetes: "#0c6b5f" };
const SEUILS = [.3, .6, .85];

// ---------- outils ----------
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const mel = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const s = (n) => (n > 1 ? "s" : "");
const jour = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const num = (t) => { const [a, m, j] = t.split("-").map(Number); return Math.round(Date.UTC(a, m - 1, j) / 864e5); };
const auj = () => num(jour());
const dit = (t) => new Date(t + "T12:00").toLocaleDateString("fr-BE", { weekday: "long", day: "numeric", month: "long" });
const hsh = (t) => { let x = 5381; for (const c of t) x = (x * 33 ^ c.codePointAt(0)) >>> 0; return x.toString(36); };
const pre = (f) => f ? `<pre class="fic" tabindex="0">${esc(f)}</pre>` : "";
DATA.forEach((t) => { t.c = COUL[t.b]; t.q.forEach((q) => { q.th = t; q.k = t.id + "-" + hsh(q.t + q.q); }); });
const TH = Object.fromEntries(DATA.map((t) => [t.id, t])), TOUT = DATA.flatMap((t) => t.q), CLE = Object.fromEntries(TOUT.map((q) => [q.k, q]));
const LONG = (q) => q.t === "expl" || q.t === "ecr";

// ---------- sauvegarde ----------
const neuf = () => ({ v: 1, jeu: "coup-de-feu", b: {}, enq: {}, vu: [], j: {}, ex: [], rec: {}, perso: {}, br: null });
const bon = (x) => x && x.v === 1 && x.jeu === "coup-de-feu" && x.b && typeof x.b === "object" && Array.isArray(x.vu) ? { ...neuf(), ...x, vu: x.vu.filter((i) => TH[i]), perso: x.perso && typeof x.perso === "object" ? x.perso : {} } : null;
let S = neuf();
try { S = bon(JSON.parse(localStorage.getItem(NOM))) || S; } catch (e) { /* pas de mémoire : on joue quand même */ }
const sauve = () => { try { localStorage.setItem(NOM, JSON.stringify(S)); } catch (e) { /* idem */ } };
const examen_ = () => /^\d{4}-\d\d-\d\d$/.test(S.perso.exam || "") ? S.perso.exam : null;
const compte = () => { S.j[jour()] = (S.j[jour()] || 0) + 1; };
const voir = (t) => { if (!S.vu.includes(t.id)) S.vu.push(t.id); };

// Répétition espacée : plus on réussit, plus on attend. Mais tout revient avant l'examen.
const ATT = [0, 1, 2, 4, 7, 12];
function note(q, ok) {
  const b = S.b[q.k] || { n: 0, e: 0, d: 0 }, ex = examen_(), reste = ex && num(ex) > auj() ? num(ex) - 1 - auj() : 99;
  b.n = ok ? Math.min(5, b.n + 1) : 0;
  if (!ok) b.e++;
  b.d = ok ? auj() + Math.min(ATT[b.n], Math.max(1, reste)) : auj();
  S.b[q.k] = b; compte(); sauve();
}
const maitre = (t) => t.q.filter((q) => (S.b[q.k] || {}).n >= 1).length / t.q.length;
const feu = (t) => { const m = maitre(t); return (m >= SEUILS[0]) + (m >= SEUILS[1]) + (m >= SEUILS[2] && t.id in S.enq); };
const faibles = () => TOUT.filter((q) => { const b = S.b[q.k]; return b && b.e && b.n < 2; }).sort((a, b) => S.b[b.k].e - S.b[a.k].e);
const dues = () => TOUT.filter((q) => S.b[q.k] && S.b[q.k].d <= auj());
const poids = (q) => { const b = S.b[q.k]; return !b ? 1 : b.d <= auj() ? 2 + Math.min(b.e, 3) : 0; };
const serie = () => { let n = 0; const d = new Date(); if (!S.j[jour(d)]) d.setDate(d.getDate() - 1); while (S.j[jour(d)]) { n++; d.setDate(d.getDate() - 1); } return n; };
// Au plus 2 questions à expliquer et 1 fichier à écrire par série : on joue sur téléphone.
const choisir = (l, n, court) => {
  let ex = 0, ec = 0;
  return mel(l).map((q) => [poids(q) + Math.random() * 1.5, q]).sort((a, b) => b[0] - a[0]).map((x) => x[1])
    .filter((q) => !court || (q.t === "expl" ? ex++ < 2 : q.t === "ecr" ? ec++ < 1 : true)).slice(0, n);
};

// ---------- affichage ----------
const app = $("#app"); let stop = null;
const IC = {
  accueil: '<path d="M5 9h14v11H5zM8 20v-6h8v6M7 9V6M12 9V4M17 9V6"/>', defi: '<path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-2 1-4 2-5 0 2 1 3 2 3 1-3 0-6 2-9z"/>',
  labo: '<path d="M4 10h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 12h4M8 7c0-2 2-2 2-4M12 7c0-2 2-2 2-4"/>', examen: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/>', carnet: '<path d="M5 4h13v16H5zM9 4v16M12 9h3M12 13h3"/>'
};
const NAV = [["accueil", "Cuisine"], ["defi", "Défi"], ["labo", "Labos"], ["examen", "Examen"], ["carnet", "Carnet"]];
function aff(h, on, c) {
  if (stop) { stop(); stop = null; }
  app.innerHTML = h; app.style.setProperty("--c", c || "#0b3d3a");
  $("#nav").innerHTML = NAV.map(([i, n]) => `<a href="#${i}" ${on === i ? 'aria-current="page"' : ""}><svg viewBox="0 0 24 24" aria-hidden="true">${IC[i]}</svg>${n}</a>`).join("");
  scrollTo(0, 0);
}
const haut = (titre, txt, retour) => `<div class="top"><div class="w">${retour ? `<a href="#${retour[0]}">← ${retour[1]}</a>` : ""}<h1>${titre}</h1><p>${txt}</p></div></div>`;
const feux = (n) => `${["Éteint", "Petit feu", "Feu moyen", "Plein feu"][n]}`;
function bruleur(n) {
  const p = [...Array(12)].map((_, i) => `<path class="${i % 3 < n ? "on" : ""}" style="--i:${i % 5}" transform="rotate(${i * 30} 50 50)" d="M50 10c5 7 6 11 6 14a6 6 0 0 1-12 0c0-3 1-7 6-14z"/>`).join("");
  return `<svg class="brul" viewBox="0 0 100 100" aria-hidden="true"><circle class="fonte" cx="50" cy="50" r="47"/><g class="flam">${p}</g><path class="grille" d="M50 4v22M50 74v22M4 50h22M74 50h22"/><circle class="tete" cx="50" cy="50" r="${n === 3 ? 25 : 18}"/>${n === 3 ? '<path class="coche" d="m40 51 7 7 14-15"/>' : ""}</svg>`;
}

// Que faire aujourd'hui ? Calculé à partir de la date d'examen, de ce qui est vu et de ce qui doit revenir.
function programme() {
  const ex = examen_(), j = ex ? num(ex) - auj() : null, d = dues().length, neufs = DATA.filter((t) => !S.vu.includes(t.id));
  const autres = Array.isArray(S.perso.autres) ? S.perso.autres.filter((x) => Array.isArray(x) && /^\d{4}-\d\d-\d\d$/.test(x[0])) : [];
  const proche = autres.find((x) => num(x[0]) - auj() === 0 || num(x[0]) - auj() === 1);
  if (j === 0) return ["C’est aujourd’hui", "Relis les 12 pièges et les mots simples. Rien de neuf ce matin.", [["Les pièges", "carnet"], ["Dire simplement", "dire"]]];
  if (j === 1) return ["Dernière répétition", "Un examen blanc, puis les pièges. Et au lit.", [["Examen blanc", "examen"], ["Les pièges", "carnet"]]];
  if (proche) return [num(proche[0]) === auj() ? `Aujourd’hui : ${proche[1]}` : `Demain : ${proche[1]}`, "Concentre-toi dessus. Ici, deux minutes suffisent pour garder la main.", [["Défi rapide", "defi"]]];
  if (j !== null && j > 1 && j <= 4 && neufs.length < 4) return ["Service complet", `Un examen blanc aujourd’hui${d ? `, puis ${d} question${s(d)} à revoir` : ""}.`, [["Examen blanc", "examen"], ["Réviser", "revision"]]];
  if (d >= 10) return ["Réchauffer les restes", `${d} questions doivent revenir aujourd’hui. On commence par elles.`, [["Réviser", "revision"], ...(neufs.length ? [[neufs[0].nom, "chapitre-" + neufs[0].id]] : [])]];
  if (neufs.length) {
    const jl = j === null ? null : Math.max(1, j - 4 - autres.filter((x) => num(x[0]) >= auj() && num(x[0]) < num(ex)).length), n = jl && j > 0 ? Math.min(3, neufs.length, Math.ceil(neufs.length / jl)) : 1;
    return [n > 1 ? `${n} fourneaux à allumer` : `Allumer : ${neufs[0].nom}`, n > 1 ? `Il reste ${neufs.length} chapitres à découvrir. Commence par « ${neufs[0].nom} ».` : "Lis l’idée, fais l’enquête, puis dix questions. Environ 15 minutes.", [["Commencer", "chapitre-" + neufs[0].id], ...(d ? [[`Réviser (${d})`, "revision"]] : [])]];
  }
  const bas = [...DATA].sort((a, b) => maitre(a) - maitre(b))[0];
  if (maitre(bas) < .85) return [`Monter le feu : ${bas.nom}`, `C’est ton chapitre le plus froid : ${Math.round(maitre(bas) * 100)} % réussi.`, [["S’entraîner", "entrainement-" + bas.id], ...(d ? [[`Réviser (${d})`, "revision"]] : [])]];
  return ["Tout est chaud", "Garde le rythme avec un défi, ou teste-toi avec un examen blanc.", [["Défi", "defi"], ["Examen blanc", "examen"]]];
}

function accueil() {
  const ex = examen_(), j = ex ? num(ex) - auj() : null, p = programme(), plein = DATA.filter((t) => feu(t) === 3).length, fa = faibles().length;
  const cd = j === null ? `<a class="date" href="#carnet">Indique ta date d’examen</a>` : j > 1 ? `Service dans <b>${j}</b> jours` : j === 1 ? "Service <b>demain</b>" : j === 0 ? "Service <b>aujourd’hui</b>" : "Service terminé";
  const br = [...new Set(DATA.map((t) => t.b))];
  aff(`<div class="mur"><div class="w"><h1>Coup de feu</h1><p class="cd">${cd}</p>
  <div class="rail"></div><section class="bon" aria-labelledby="bj"><p class="no">Bon du jour</p><h2 id="bj">${esc(p[0])}</h2><p>${esc(p[1])}</p><div class="row">${p[2].map(([n, h], i) => `<a class="btn ${i ? "" : "pri"}" href="#${h}">${esc(n)}</a>`).join("")}</div></section></div></div>
  <div class="piano"><div class="w"><div class="stats"><div><b>${plein}/12</b>à plein feu</div><div><b>${serie()}</b>jour${s(serie())} de suite</div><div><b>${S.j[jour()] || 0}</b>aujourd’hui</div></div>
  ${br.map((b) => `<h2 class="brq">${b}</h2><div class="feux">${DATA.filter((t) => t.b === b).map((t) => { const n = feu(t); return `<a class="four f${n}" href="#chapitre-${t.id}" aria-label="${t.ch}. ${esc(t.nom)} : ${feux(n).toLowerCase()}, ${Math.round(maitre(t) * 100)} % réussi">${bruleur(n)}<span>${t.nom}</span><small>${S.vu.includes(t.id) ? feux(n) : "À découvrir"}</small></a>`; }).join("")}</div>`).join("")}
  ${fa ? `<a class="btn full" href="#carnet">${fa} point${s(fa)} faible${s(fa)} à retravailler</a>` : ""}
  <p class="aide">Petit feu : 30 % des questions réussies. Feu moyen : 60 %. Plein feu : 85 % et l’enquête résolue.</p></div></div>`, "accueil");
}

function chapitre(t) {
  const n = Math.round(maitre(t) * 100), i = DATA.indexOf(t), sui = DATA[i + 1];
  aff(`${haut(t.nom, t.idee, ["accueil", "Cuisine"])}<div class="img"><div class="w"><h2>${t.image[0]}</h2><p>${t.image[1]}</p></div></div>
  <div class="w"><div class="acts"><a class="btn pri" href="#enquete-${t.id}">${t.id in S.enq ? "Rejouer l’enquête" : "Enquête"}</a><a class="btn pri" href="#entrainement-${t.id}">S’entraîner</a>${t.lab ? `<a class="btn" href="#labo-${t.lab}">Labo</a>` : ""}<a class="btn" href="#cartes-${t.id}">Cartes</a></div>
  <div class="bar" role="img" aria-label="${n} % réussi"><i style="width:${n}%"></i></div><p class="mut">${n} % des ${t.q.length} questions réussies${t.id in S.enq ? ` · enquête : ${S.enq[t.id]} sur ${t.enq.et.length} du premier coup` : ""}</p>
  <h2>L’essentiel</h2><ul class="pts">${t.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul><div class="piege"><h3>Le piège</h3><p>${esc(t.piege)}</p></div>
  <label class="tog"><input type="checkbox" id="vu" ${S.vu.includes(t.id) ? "checked" : ""}>J’ai vu ce chapitre (il entre dans les défis)</label>
  ${sui ? `<a class="btn full" href="#chapitre-${sui.id}">Chapitre suivant : ${sui.nom}</a>` : ""}</div>`, "accueil", t.c);
  $("#vu").onchange = (e) => { S.vu = S.vu.filter((x) => x !== t.id); if (e.target.checked) S.vu.push(t.id); sauve(); };
}

// ---------- une question, tous formats ----------
const propre = (x) => x.replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d«»]/g, '"').replace(/—/g, "--").replace(/–/g, "-").replace(/\u00a0/g, " ").trim().replace(/^[$>]\s*/, "").replace(/\s+/g, " ");
const solution = (q) => ({ qcm: () => q.o[0] + ". " + q.e, ordre: () => q.o.join(" → "), relie: () => q.p.map((x) => x.join(" : ")).join(" · "), tri: () => q.i.map((x) => x[0] + " : " + q.c[x[1]]).join(" · "), carte: () => q.r, cmd: () => q.m + ". " + q.e, trou: () => q.b.map((x) => x[0]).join(" · ") + ". " + q.e, bug: () => q.l[q.b].trim() + ". " + q.e, expl: () => q.m, ecr: () => q.m }[q.t]());

function poser(z, q, fini) {
  const plus = q.plus ? `<p class="plus"><b>À noter.</b> ${esc(q.plus)}</p>` : "";
  const exp = (ok, t, apres = "") => {
    note(q, ok);
    const d = document.createElement("div");
    d.innerHTML = `<div class="exp ${ok ? "o" : "n"}" role="status"><b>${ok ? mel(["Chaud devant !", "Bien envoyé !", "C’est servi !"])[0] : "Retour en cuisine"}</b>${apres}<p>${esc(t)}</p>${plus}</div><button class="pri full" data-s>Continuer</button>`;
    z.append(d); const b = $("[data-s]", d); b.onclick = () => fini(ok); b.focus({ preventScroll: true }); d.scrollIntoView({ block: "nearest" });
  };
  z.innerHTML = `${q.gm ? '<span class="tag">Explique-le à ta grand-mère</span>' : ""}<p class="q">${esc(q.q)}</p>${q.t === "trou" ? "" : pre(q.f)}<div class="z"></div>`;
  const r = $(".z", z);
  ({
    qcm() {
      r.className = "opts"; r.innerHTML = mel(q.o.map((x, i) => [x, i])).map(([x, i]) => `<button data-i="${i}">${esc(x)}</button>`).join("");
      r.onclick = (e) => { const b = e.target.closest("button"); if (!b || b.disabled) return; $$("button", r).forEach((x) => { x.disabled = true; if (x.dataset.i === "0") x.classList.add("ok"); }); const ok = b.dataset.i === "0"; if (!ok) b.classList.add("no"); exp(ok, q.e); };
    },
    ordre() {
      let o = mel(q.o.map((_, i) => i)); if (o.every((x, i) => x === i)) o = o.reverse();
      const p = []; let clos = false;
      const d = () => { r.innerHTML = `<div class="opts">${q.o.map((_, i) => `<button class="slot ${i < p.length ? "f" : ""}" data-r="${i}" ${i < p.length && !clos ? "" : "disabled"}><b>${i + 1}</b>${i < p.length ? esc(q.o[p[i]]) : "touche une étape"}</button>`).join("")}</div>${clos ? "" : `<p class="lab2">${p.length < o.length ? "Étapes à placer" : "Vérifie ton ordre"}</p>`}<div class="opts">${o.filter((i) => !p.includes(i)).map((i) => `<button data-p="${i}">${esc(q.o[i])}</button>`).join("")}${p.length === o.length && !clos ? '<button class="pri" data-v>Vérifier</button>' : ""}</div>`; };
      r.onclick = (e) => { const b = e.target.closest("button"); if (!b || clos || b.disabled) return; if (b.dataset.p) p.push(+b.dataset.p); else if (b.dataset.r) p.splice(+b.dataset.r, 1); else { clos = true; d(); const ok = p.every((x, i) => x === i); $$(".slot", r).forEach((x, i) => x.classList.add(p[i] === i ? "good" : "bad")); exp(ok, (ok ? "" : "Bon ordre : " + q.o.join(" → ") + ". ") + q.e); return; } d(); };
      d();
    },
    relie() {
      let a = null, f = 0, n = 0; const G = mel(q.p.map((_, i) => i)), D = mel(G);
      r.innerHTML = `<p class="mut">Touche une case à gauche, puis sa partenaire à droite.</p><div class="duo"><div>${G.map((i) => `<button data-g="${i}" aria-pressed="false">${esc(q.p[i][0])}</button>`).join("")}</div><div>${D.map((i) => `<button data-d="${i}">${esc(q.p[i][1])}</button>`).join("")}</div></div>`;
      r.onclick = (e) => {
        const b = e.target.closest("button"); if (!b || b.disabled) return;
        if (b.dataset.g) { $$("[data-g]", r).forEach((x) => x.setAttribute("aria-pressed", x === b)); a = b; return; }
        if (!a) return;
        if (a.dataset.g === b.dataset.d) { [a, b].forEach((x) => { x.className = "good"; x.disabled = true; x.setAttribute("aria-pressed", "false"); }); n++; a = null; if (n === q.p.length) exp(f === 0, (f ? `${f} mauvais essai${s(f)}. ` : "") + q.e); }
        else { f++; b.classList.add("bad"); setTimeout(() => b.classList.remove("bad"), 600); }
      };
    },
    tri() {
      const l = mel(q.i), f = []; let i = 0;
      const d = () => { r.innerHTML = `<div class="big" aria-live="polite">${esc(l[i][0])}</div><div class="row">${q.c.map((c, k) => `<button data-k="${k}" class="bord">${esc(c)}</button>`).join("")}</div><p class="mut">${i + 1} sur ${l.length}</p>`; };
      r.onclick = (e) => { const b = e.target.closest("[data-k]"); if (!b || i >= l.length) return; f.push(+b.dataset.k === l[i][1]); i++; if (i < l.length) return d(); r.innerHTML = `<div class="opts">${l.map((x, k) => `<div class="slot f ${f[k] ? "good" : "bad"}">${esc(x[0])} : ${esc(q.c[x[1]])}</div>`).join("")}</div>`; exp(f.every(Boolean), q.e); };
      d();
    },
    carte() {
      r.innerHTML = `<button class="flip">Dis la réponse à voix haute, puis touche la carte</button>`;
      $(".flip", r).onclick = () => { r.innerHTML = `<div class="flip r"><div>${esc(q.r)}</div></div>${plus}<div class="row"><button data-n>À revoir</button><button class="pri" data-o>Je savais</button></div>`; $("[data-n]", r).onclick = () => { note(q, false); fini(false); }; $("[data-o]", r).onclick = () => { note(q, true); fini(true); }; };
    },
    cmd() {
      r.innerHTML = `<form><label class="term"><span aria-hidden="true">$</span><input type="text" aria-label="Commande" autocapitalize="none" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="done"></label><div class="row"><button type="button" data-n>Je ne sais pas</button><button class="pri">Lancer</button></div></form>`;
      const f = $("form", r), i = $("input", r), fin = (ok) => { i.disabled = true; $$("button", f).forEach((b) => b.remove()); exp(ok, q.e, ok && propre(i.value) === q.m ? "" : `<pre class="fic">${esc(q.m)}</pre>`); };
      f.onsubmit = (e) => { e.preventDefault(); const v = propre(i.value); if (v) fin(q.a.some((x) => x.test(v))); };
      $("[data-n]", r).onclick = () => fin(false);
    },
    trou() {
      const ch = q.b.map((b) => mel(b)), p = q.b.map(() => null); let n = 0, clos = false;
      const d = () => {
        r.innerHTML = `<pre class="fic trous" tabindex="0">${esc(q.f).replace(/\{(\d)\}/g, (_, i) => `<button data-t="${i}" ${clos ? "disabled" : ""} class="${clos ? (p[i] === q.b[i][0] ? "good" : "bad") : +i === n ? "ici" : ""}" aria-label="Trou ${+i + 1}${p[i] ? " : " + esc(p[i]) : ""}">${p[i] ? esc(p[i]) : "  ?  "}</button>`)}</pre>${clos ? "" : `<p class="lab2">Trou ${n + 1} sur ${q.b.length}</p><div class="chips mono">${ch[n].map((x) => `<button data-x="${esc(x)}" aria-pressed="${p[n] === x}">${esc(x)}</button>`).join("")}</div>${p.every(Boolean) ? '<button class="pri full" data-v>Vérifier</button>' : ""}`}`;
      };
      r.onclick = (e) => { const b = e.target.closest("button"); if (!b || clos) return; if (b.dataset.t) n = +b.dataset.t; else if (b.dataset.x) { p[n] = b.dataset.x; const v = p.indexOf(null); if (v >= 0) n = v; } else { clos = true; d(); const ok = p.every((x, i) => x === q.b[i][0]); return exp(ok, (ok ? "" : "Dans l’ordre : " + q.b.map((x) => x[0]).join(" · ") + ". ") + q.e); } d(); };
      d();
    },
    bug() {
      r.className = "lignes"; r.innerHTML = q.l.map((x, i) => `<button data-i="${i}"><i>${i + 1}</i><code>${esc(x)}</code></button>`).join("");
      r.onclick = (e) => { const b = e.target.closest("button"); if (!b || b.disabled) return; const ok = +b.dataset.i === q.b; $$("button", r).forEach((x, i) => { x.disabled = true; if (i === q.b) x.classList.add("good"); }); if (!ok) b.classList.add("bad"); exp(ok, q.e); };
    },
    expl() { ouverte(); }, ecr() { ouverte(); }
  })[q.t]();
  function ouverte() {
    r.innerHTML = `${champ(q)}<div class="row"><button class="pri" data-c>Comparer</button></div>`;
    $("[data-c]", r).onclick = () => corriger(r, q, $("#rep", r).value, (x) => { const ok = x.c >= .6; note(q, ok); fini(ok); });
  }
}
const champ = (q) => q.t === "ecr" ? `<textarea id="rep" class="mono" rows="12" aria-label="Ton fichier" placeholder="Écris le fichier de mémoire" autocapitalize="none" autocomplete="off" autocorrect="off" spellcheck="false"></textarea>` : `<textarea id="rep" rows="7" aria-label="Ta réponse" placeholder="${q.gm ? "Avec des mots simples et une image du quotidien" : "Explique avec tes mots, comme à l’examen"}"></textarea>`;

// Repère les mots techniques et devine s'ils sont expliqués juste après.
function jargon(txt) {
  return JARGON.map(([m, re, dit]) => { const x = re.exec(txt); if (!x) return null; const ap = txt.slice(x.index + x[0].length, x.index + x[0].length + 70), av = txt.slice(Math.max(0, x.index - 40), x.index); return { m, dit, ok: /\(|c[’']est|autrement dit|comme |qui |, une? |: /i.test(ap) || /appelle|on dit|c[’']est (ça|un|une|la|le)/i.test(av) }; }).filter(Boolean);
}
const CLAIR = ["J’ai donné une image ou un exemple concret", "Chaque mot technique est expliqué", "Quelqu’un qui n’y connaît rien me suivrait"];
// Rend { c : part des idées, v : part de la vulgarisation, ou null pour un fichier }
function corriger(r, q, txt, fini) {
  const code = q.t === "ecr", vide = !txt.trim(), jg = code || vide ? [] : jargon(txt), t2 = txt.replace(/[\u201c\u201d]/g, '"').replace(/[\u2018\u2019]/g, "'").replace(/\r/g, "");
  const l = code ? q.v.map(([n, re]) => [n, !vide && re.test(t2)]) : q.idees.map((n) => [n, false]);
  r.innerHTML = `<div class="exp"><b>Ta réponse</b>${vide ? "<p>Rien d’écrit : on la reverra.</p>" : code ? pre(txt) : `<p class="ecrit">${esc(txt)}</p>`}</div>
  <div class="exp o"><b>Une bonne réponse</b>${code ? pre(q.m) : `<p>${esc(q.m)}</p>`}${q.plus ? `<p class="plus"><b>À noter.</b> ${esc(q.plus)}</p>` : ""}</div>
  <h3>${code ? "Ce que ton fichier contient" : "Coche ce que tu avais dit"}</h3>${code ? '<p class="mut">Le jeu a pré-coché ce qu’il a reconnu. Corrige-le s’il se trompe.</p>' : ""}<div data-i>${l.map(([n, ok]) => `<label class="k"><input type="checkbox" ${ok ? "checked" : ""}>${esc(n)}</label>`).join("")}</div>
  ${code ? "" : `<h3>Est-ce clair pour un débutant ?</h3>${jg.length ? `<ul class="jg">${jg.map((x) => `<li class="${x.ok ? "ok" : ""}"><b>${esc(x.m)}</b> ${x.ok ? "semble expliqué" : `à expliquer : « ${esc(x.dit)} »`}</li>`).join("")}</ul>` : vide ? "" : '<p class="mut">Aucun mot technique repéré.</p>'}<div data-v>${CLAIR.map((n) => `<label class="k"><input type="checkbox">${n}</label>`).join("")}</div>`}
  <div class="row"><button class="pri" data-f>Valider</button></div>`;
  $("[data-f]", r).onclick = () => fini({ c: $$("[data-i] input:checked", r).length / l.length, v: code ? null : $$("[data-v] input:checked", r).length / CLAIR.length });
  scrollTo(0, 0);
}

// ---------- séries ----------
function serieQ(liste, titre, retour, on, c, sec) {
  let i = 0, bien = 0, pts = 0, suite = 0; const rate = [], fin = sec ? Date.now() + sec * 1000 : 0;
  if (!liste.length) return aff(`<div class="w vide"><h1>Rien au menu</h1><p>Aucune question ne doit revenir pour l’instant.</p><a class="btn pri" href="#${retour}">Retour</a></div>`, on, c);
  aff(`<div class="w"><div class="meta"><span id="ti"></span><span id="ho"></span></div><div class="bar"><i id="ba" style="width:0"></i></div><div id="zq"></div></div>`, on, c);
  const bilan = () => {
    const rec = sec && pts > (S.rec[sec] || 0); if (rec) { S.rec[sec] = pts; sauve(); }
    aff(`<div class="w"><p class="score">${sec ? pts : `${bien}/${i}`}</p><h2 class="sous">${sec ? (rec ? "Nouveau record !" : `points · record ${S.rec[sec] || 0}`) : rate.length ? "Encore un peu de cuisson" : "Sans faute !"}</h2>${rate.length ? `<h3>À revoir</h3><div class="list">${rate.map((q) => `<div><b>${esc(q.q)}</b>${q.t === "ecr" ? pre(q.m) : esc(solution(q))}</div>`).join("")}</div>` : ""}<div class="row">${rate.length ? '<button class="pri" id="enc">Refaire celles-là</button>' : ""}<a class="btn" href="#${retour}" id="ret">Terminer</a></div></div>`, on, c);
    if (rate.length) $("#enc").onclick = () => serieQ(mel(rate), "On reprend", retour, on, c);
    $("#ret").onclick = (e) => { if (location.hash === "#" + retour) { e.preventDefault(); route(); } };
  };
  const suiv = () => {
    if (i >= liste.length || (sec && Date.now() > fin)) return bilan();
    const q = liste[i]; $("#ti").textContent = `${titre} · ${q.th.nom}`;
    if (!sec) { $("#ho").textContent = `${i + 1} sur ${liste.length}`; $("#ba").style.width = 100 * i / liste.length + "%"; }
    poser($("#zq"), q, (ok) => { i++; if (ok) { bien++; suite++; pts += 10 + Math.min(suite - 1, 5) * 2; } else { suite = 0; rate.push(q); } scrollTo(0, 0); suiv(); });
  };
  if (sec) {
    const tic = () => { const r = Math.max(0, Math.ceil((fin - Date.now()) / 1000)); $("#ho").textContent = `${Math.floor(r / 60)}:${String(r % 60).padStart(2, "0")} · ${pts} pts${suite > 1 ? ` · ×${suite}` : ""}`; $("#ba").style.width = 100 * r / sec + "%"; };
    const h = setInterval(tic, 250); stop = () => clearInterval(h); tic();
  }
  suiv();
}
function defi() {
  const ch = new Set(S.vu.length ? S.vu : DATA.map((t) => t.id)); let mn = 3;
  aff(`${haut("Défi rapide", "Envoie un maximum de bonnes réponses avant la fin du service. Les séries rapportent plus.")}<div class="w"><h2>Combien de temps ?</h2><div class="chips" id="mn">${[2, 3, 5].map((n) => `<button data-n="${n}" aria-pressed="${n === 3}">${n} minutes</button>`).join("")}</div><p class="mut" id="re"></p><h2>Quels chapitres ?</h2><div class="chips" id="ch">${DATA.map((t) => `<button data-t="${t.id}" aria-pressed="${ch.has(t.id)}">${t.nom}</button>`).join("")}</div><button class="pri full" id="go">Envoyer !</button><p class="mut">Uniquement des questions rapides. Celles que tu as ratées reviennent plus souvent.</p></div>`, "defi");
  const re = () => { $("#re").textContent = `Record : ${S.rec[mn * 60] || 0} points`; }; re();
  $("#mn").onclick = (e) => { const b = e.target.closest("button"); if (b) { mn = +b.dataset.n; $$("#mn button").forEach((x) => x.setAttribute("aria-pressed", x === b)); re(); } };
  $("#ch").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; const t = b.dataset.t; if (ch.has(t)) ch.delete(t); else ch.add(t); b.setAttribute("aria-pressed", ch.has(t)); $("#go").disabled = !ch.size; };
  $("#go").onclick = () => serieQ(choisir(TOUT.filter((q) => ch.has(q.th.id) && !LONG(q) && q.t !== "cmd"), 90), "Défi", "defi", "defi", null, mn * 60);
}

function enquete(t) {
  const E = t.enq; let i = 0, un = 0;
  const vue = () => {
    const x = E.et[i]; let premier = true;
    aff(`<div class="case"><div class="w"><h1>${esc(E.titre)}</h1>${i ? "" : `<p><b>${esc(E.role)}.</b> ${esc(E.intro)}</p>`}</div></div><div class="w"><div class="meta"><span>Étape ${i + 1} sur ${E.et.length}</span><a href="#chapitre-${t.id}">Quitter</a></div><p class="situ">${esc(x.s)}</p><p class="q">${esc(x.q)}</p><div class="opts">${mel(x.o.map((y, k) => [y, k])).map(([y, k]) => `<button data-k="${k}">${esc(y[0])}</button>`).join("")}</div><div id="co" aria-live="polite"></div></div>`, "accueil", t.c);
    $(".opts").onclick = (e) => {
      const b = e.target.closest("button"); if (!b || b.disabled) return; const o = x.o[+b.dataset.k];
      b.classList.add(o[1] ? "ok" : "no"); b.disabled = true;
      if (o[1]) { un += premier; $$(".opts button").forEach((y) => { y.disabled = true; }); }
      premier = false;
      $("#co").innerHTML = `<div class="exp ${o[1] ? "o" : "n"}"><b>${o[1] ? "Bien vu" : "Ça brûle"}</b><p>${esc(o[2])}${o[1] ? "" : " Essaie autre chose."}</p></div>${o[1] ? `<button class="pri full" id="su">${i < E.et.length - 1 ? "Continuer" : "Conclure"}</button>` : ""}`;
      const n = $("#su"); if (n) { n.onclick = () => { i++; if (i < E.et.length) vue(); else fin(); }; n.focus({ preventScroll: true }); }
      $("#co").scrollIntoView({ block: "nearest" });
    };
  };
  const fin = () => {
    voir(t); compte(); S.enq[t.id] = Math.max(S.enq[t.id] || 0, un); sauve();
    aff(`<div class="case"><div class="w"><h1>Affaire réglée</h1><p>${esc(E.fin)}</p></div></div><div class="w"><p class="score">${un}/${E.et.length}</p><h2 class="sous">du premier coup</h2><div class="row"><a class="btn pri" href="#entrainement-${t.id}">S’entraîner</a><a class="btn" href="#chapitre-${t.id}">Retour au chapitre</a></div></div>`, "accueil", t.c);
  };
  vue();
}
function labo(n) {
  const l = LABS[n];
  if (!l) return aff(`${haut("Les labos", "Rien à réciter : tu touches, ça bouge, tu comprends.")}<div class="w list esp">${Object.entries(LABS).map(([k, x]) => `<a href="#labo-${k}"><b>${x.nom}</b>${TH[x.theme].nom}</a>`).join("")}</div>`, "labo");
  const t = TH[l.theme];
  aff(`${haut(l.nom, l.txt, ["labo", "Labos"])}<div class="w"><div class="lab"></div><a class="btn full" href="#chapitre-${t.id}">Voir le chapitre : ${t.nom}</a></div>`, "labo", t.c);
  stop = l.monter($(".lab")) || null;
}

// ---------- examen blanc ----------
const NBQ = 5, PTS = 20 / NBQ, VULG = 1; // chaque question vaut 4 points, dont 1 pour la clarté
function tirer(l) {
  const q = [], prend = (f) => { const x = choisir(l.filter((y) => f(y) && !q.includes(y) && !q.some((z) => z.th === y.th)), 1)[0]; if (x) q.push(x); };
  prend((x) => x.t === "ecr"); prend((x) => x.gm);
  mel([...new Set(l.map((x) => x.th.b))]).forEach((b) => { if (q.length < NBQ && !q.some((x) => x.th.b === b)) prend((x) => x.t === "expl" && x.th.b === b); });
  while (q.length < NBQ) { const n = q.length; prend((x) => x.t === "expl"); if (q.length === n) break; }
  while (q.length < NBQ) { const x = choisir(l.filter((y) => y.t === "expl" && !q.includes(y)), 1)[0]; if (!x) break; q.push(x); }
  return mel(q);
}
const sur20 = (n) => String(Math.round(n * 2) / 2).replace(".", ",");
function examen() {
  const duree = +S.perso.duree || 0, br = S.br && Array.isArray(S.br.q) && S.br.q.length && S.br.q.every((k) => CLE[k]) ? S.br : null, ouv = TOUT.filter(LONG), vues = ouv.filter((q) => S.vu.includes(q.th.id));
  aff(`${haut("Examen blanc", "Cinq questions ouvertes : expliquer, vulgariser, et écrire un fichier de mémoire.")}<div class="w">${br ? `<div class="exp"><b>Copie en cours</b><p>${br.r.filter((x) => x.trim()).length} réponse${s(br.r.filter((x) => x.trim()).length)} sur ${br.q.length}, ${Math.floor(br.t / 60)} min.</p></div><button class="pri full" id="e0">Reprendre ma copie</button>` : ""}<h2>Combien de temps ?</h2><div class="chips" id="du">${[[0, "Sans limite"], [30, "30 min"], [60, "1 h"], [90, "1 h 30"], [120, "2 h"]].map(([n, x]) => `<button data-n="${n}" aria-pressed="${n === duree}">${x}</button>`).join("")}</div><h2>Sur quoi ?</h2><div class="row"><button class="${br ? "" : "pri"}" id="e2">Toute la matière</button><button id="e1" ${vues.length < NBQ ? "disabled" : ""}>Chapitres déjà vus</button></div>
  <h2>Comment c’est noté</h2><p>Chaque question vaut 4 points. Pour une explication : 3 points pour les idées, 1 pour la clarté. Pour un fichier : 4 points pour son contenu. Ce barème et ces questions sont inventés à partir du cours, ce ne sont pas ceux du prof.</p>${S.ex.length ? `<h2>Tes résultats</h2><div class="list">${S.ex.slice(-8).reverse().map((x) => `<div><b>${sur20(x[1])}/20</b>${esc(dit(x[0]))}</div>`).join("")}</div>` : ""}</div>`, "examen");
  $("#du").onclick = (e) => { const b = e.target.closest("button"); if (b) { S.perso.duree = +b.dataset.n; sauve(); $$("#du button").forEach((x) => x.setAttribute("aria-pressed", x === b)); } };
  const neufE = (l) => { const q = tirer(l); S.br = { q: q.map((x) => x.k), r: q.map(() => ""), i: 0, t: 0, l: (+S.perso.duree || 0) * 60 }; sauve(); copie(); };
  $("#e1").onclick = () => neufE(vues); $("#e2").onclick = () => neufE(ouv);
  if (br) $("#e0").onclick = copie;
}
// Le brouillon est gardé à chaque lettre : fermer l'onglet ne perd rien.
function copie() {
  const B = S.br, Q = B.q.map((k) => CLE[k]);
  const ecr = () => {
    const q = Q[B.i], dep = Date.now(), t0 = B.t;
    aff(`<div class="w"><div class="meta"><span>Question ${B.i + 1} sur ${Q.length} · ${PTS} points</span><span id="ho"></span></div><div class="chips num">${Q.map((_, k) => `<button data-n="${k}" aria-pressed="${k === B.i}" aria-label="Question ${k + 1}">${k + 1}${B.r[k].trim() ? " ✓" : ""}</button>`).join("")}</div>${q.gm ? '<span class="tag">Pour quelqu’un qui n’y connaît rien</span>' : ""}<p class="q">${esc(q.q)}</p>${pre(q.f)}${champ(q)}<div class="row"><button class="pri" id="ap">${B.i < Q.length - 1 ? "Question suivante" : "Rendre ma copie"}</button></div></div>`, "examen");
    const a = $("#rep"); a.value = B.r[B.i]; a.oninput = () => { B.r[B.i] = a.value; tic(); };
    const tic = () => {
      B.t = t0 + Math.floor((Date.now() - dep) / 1000); sauve(); const h = $("#ho"); if (!h) return;
      const r = B.l - B.t, m = Math.abs(Math.floor((B.l ? r : B.t) / 60));
      h.textContent = !B.l ? `${m} min` : r > 0 ? `encore ${Math.ceil(r / 60)} min` : "temps écoulé, termine ta phrase"; h.classList.toggle("fini", !!B.l && r <= 0);
    };
    tic(); const h = setInterval(tic, 5000); stop = () => { clearInterval(h); B.t = t0 + Math.floor((Date.now() - dep) / 1000); sauve(); };
    $(".num").onclick = (e) => { const b = e.target.closest("button"); if (b) { B.i = +b.dataset.n; ecr(); } };
    let sur = false;
    $("#ap").onclick = (e) => { if (B.i < Q.length - 1) { B.i++; return ecr(); } if (!sur && B.r.some((x) => !x.trim())) { sur = true; e.target.textContent = "Il reste des réponses vides. Rendre quand même ?"; return; } cor(0, 0, []); };
  };
  const cor = (n, tot, det) => {
    if (n === Q.length) {
      const nt = Math.round(tot * 2) / 2; S.ex.push([jour(), nt]); S.br = null; sauve();
      return aff(`<div class="w"><p class="score">${sur20(nt)}/20</p><h2 class="sous">${nt >= 16 ? "Prêt pour le service" : nt >= 12 ? "Solide, encore un peu de cuisson" : "On sait maintenant quoi retravailler"}</h2><div class="list">${det.map(([q, p]) => `<div><b>${sur20(p)}/${PTS}</b>${esc(q.q)}</div>`).join("")}</div><p class="mut">C’est ta propre correction : elle vaut ce que valent tes coches.</p><div class="row"><a class="btn pri" href="#carnet">Voir mes points faibles</a><a class="btn" href="#accueil">Cuisine</a></div></div>`, "examen");
    }
    const q = Q[n];
    aff(`<div class="w"><div class="meta"><span>Correction ${n + 1} sur ${Q.length}</span></div><p class="q">${esc(q.q)}</p>${pre(q.f)}<div id="co"></div></div>`, "examen");
    corriger($("#co"), q, B.r[n], (x) => { note(q, x.c >= .6); const p = x.v === null ? x.c * PTS : x.c * (PTS - VULG) + x.v * VULG; det.push([q, p]); cor(n + 1, tot + p, det); });
  };
  ecr();
}

// ---------- carnet ----------
function dire() {
  aff(`${haut("Dire simplement", "Une image et une phrase simple pour chaque notion. À dire à voix haute.", ["carnet", "Carnet"])}<div class="w"><h2>Tes douze images</h2><div class="list">${DATA.map((t) => `<a href="#chapitre-${t.id}"><b>${t.nom} : ${t.image[0].toLowerCase()}</b>${esc(t.image[1])}</a>`).join("")}</div><h2>Les mots techniques</h2><dl class="mots">${JARGON.map(([m, , d]) => `<dt>${esc(m)}</dt><dd>${esc(d)}</dd>`).join("")}</dl></div>`, "carnet");
}
function carnet(msg) {
  const f = faibles();
  aff(`${haut("Ton carnet", "Ce qui coince encore, les pièges, et tes réglages.")}<div class="w"><h2>Points faibles</h2>${f.length ? `<button class="pri full" id="tr">Retravailler ${Math.min(f.length, 12)} question${s(Math.min(f.length, 12))}</button><div class="list esp">${f.slice(0, 12).map((q) => `<div><b>${esc(q.q)}</b>${q.th.nom} · ratée ${S.b[q.k].e} fois</div>`).join("")}</div>` : "<p>Rien pour l’instant. Les questions ratées arriveront ici.</p>"}
  <h2>Pour vulgariser</h2><a class="btn full" href="#dire">Images et mots simples</a>
  <h2>Les 12 pièges</h2><div class="list">${DATA.map((t) => `<a href="#chapitre-${t.id}"><b>${t.nom}</b>${esc(t.piege)}</a>`).join("")}</div>
  <h2>Date de l’examen</h2><input type="date" id="dx" aria-label="Date de l’examen" value="${esc(examen_() || "")}"><p class="mut">Elle reste sur cet appareil. Elle sert au compte à rebours et au programme du jour.</p>
  <h2>Ma progression</h2><p>Pour la passer sur un autre appareil, copie ce code et charge-le là-bas.</p><textarea id="code" rows="4" class="mono" aria-label="Code de progression" autocapitalize="none" autocorrect="off" spellcheck="false"></textarea><div class="row"><button id="cp">Copier</button><button id="im">Charger le code collé</button></div><p id="ms" role="status" class="lab2">${msg || ""}</p><button id="rz">Tout effacer</button></div>`, "carnet");
  if ($("#tr")) $("#tr").onclick = () => serieQ(f.slice(0, 12), "Points faibles", "carnet", "carnet");
  const c = $("#code"), m = $("#ms"), maj = () => { c.value = btoa(unescape(encodeURIComponent(JSON.stringify(S)))); }; maj();
  $("#dx").onchange = (e) => { S.perso.exam = e.target.value; sauve(); maj(); };
  $("#cp").onclick = async () => { try { await navigator.clipboard.writeText(c.value); m.textContent = "Code copié."; } catch (e) { c.select(); m.textContent = "Sélectionné : copie-le à la main."; } };
  $("#im").onclick = () => { let x = null; try { x = bon(JSON.parse(decodeURIComponent(escape(atob(c.value.replace(/\s/g, "")))))); } catch (e) { x = null; } if (!x) { m.textContent = "Ce code n’est pas valide. Ta progression n’a pas bougé."; return; } S = x; sauve(); carnet("Progression chargée."); };
  let sur = false; $("#rz").onclick = (e) => { if (!sur) { sur = true; e.target.textContent = "Toucher encore pour tout effacer"; return; } S = { ...neuf(), perso: S.perso }; sauve(); carnet("Progression effacée. Ta date d’examen est gardée."); };
}

function route() {
  const h = decodeURIComponent(location.hash.slice(1)) || "accueil", k = h.indexOf("-"), a = k < 0 ? h : h.slice(0, k), b = k < 0 ? "" : h.slice(k + 1), t = TH[b];
  if (t) {
    if (a === "chapitre") return chapitre(t);
    if (a === "enquete") return enquete(t);
    if (a === "entrainement") { voir(t); sauve(); return serieQ(choisir(t.q, 10, true), "Entraînement", "chapitre-" + t.id, "accueil", t.c); }
    if (a === "cartes") return serieQ(mel(t.q.filter((q) => q.t === "carte")), "Cartes", "chapitre-" + t.id, "accueil", t.c);
  }
  if (a === "revision") return serieQ(choisir(dues(), 12, true), "Révision", "accueil", "accueil");
  const P = { defi, examen, dire, carnet: () => carnet(), labo: () => labo(b) };
  (P[a] || accueil)();
}
addEventListener("hashchange", route); route();
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
}
