// Labos à manipuler. Chaque labo : nom, theme, txt, monter(element). monter peut rendre une fonction de nettoyage.
const LABS = {};
{
const h = (x) => String(x).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const hasard = (l) => l[Math.floor(Math.random() * l.length)];

LABS.cache = { nom: "La lasagne en cache", theme: "dockerfile", txt: "Déplace les lignes, choisis ce qui change, puis reconstruis. Regarde ce qui est refait. (Durées d’exemple.)",
  monter(r) {
    // cle : le fichier dont dépend l'étape
    const L = [["FROM python:3.12-slim", "base", 20], ["WORKDIR /app", "", 1], ["COPY . .", "code", 1], ["COPY requirements.txt .", "deps", 1], ["RUN pip install -r requirements.txt", "", 60], ["CMD [\"python\", \"app.py\"]", "", 0]];
    let o = [0, 1, 2, 3, 4, 5], ch = "code", fait = null;
    const calc = () => {
      let casse = false, t = 0; const pip = o.indexOf(4), dispo = o.indexOf(2) < pip || o.indexOf(3) < pip;
      const l = o.map((i) => { const [, cle, s] = L[i]; if (!casse && (cle === ch || (cle === "code" && ch === "deps"))) casse = true; if (casse) t += s; return casse; });
      return { l, t, dispo };
    };
    const d = () => {
      const c = fait && calc();
      r.innerHTML = `<p class="lab2">Qu’est-ce qui a changé ?</p><div class="chips">${[["code", "Une ligne de code"], ["deps", "Une dépendance"], ["base", "L’image de base"], ["rien", "Rien"]].map(([k, n]) => `<button data-c="${k}" aria-pressed="${k === ch}">${n}</button>`).join("")}</div>
      <ol class="couches">${o.map((i, p) => `<li class="${c ? (c.dispo || o.indexOf(4) > p ? (c.l[p] ? "refait" : "garde") : "") : ""}"><code>${h(L[i][0])}</code>${p > 1 && p < 5 ? `<button data-u="${p}" ${p === 2 ? "disabled" : ""} aria-label="Monter : ${h(L[i][0])}">↑</button>` : ""}${c && c.dispo ? `<small>${c.l[p] ? `refait, ${L[i][2]} s` : "CACHED"}</small>` : ""}</li>`).join("")}</ol>
      <button class="pri full" data-b>Reconstruire</button><p class="out" role="status">${!c ? "Dans quel ordre ce build sera-t-il le plus rapide ?" : !c.dispo ? "Échec : pip ne trouve pas requirements.txt. Il faut le copier avant de l’installer." : `${c.t} seconde${c.t > 1 ? "s" : ""}. ` + (ch === "rien" ? "Rien n’a changé : tout sort du cache." : ch === "base" ? "La couche du fond a changé : tout est refait." : ch === "deps" ? "Une dépendance a changé : pip doit vraiment retravailler." : c.t < 10 ? "Seul le code est recopié. Bravo, c’est le bon ordre !" : "Tout ça pour une ligne de code ! Descends COPY . . après pip install.")}</p>`;
    };
    r.onclick = (e) => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.c) { ch = b.dataset.c; fait = null; } else if (b.dataset.u) { const p = +b.dataset.u; [o[p - 1], o[p]] = [o[p], o[p - 1]]; fait = null; } else fait = true; d(); };
    d();
  } };

LABS.compose = { nom: "Qui garde les réservations ?", theme: "compose", txt: "Règle le fichier, lance l’application, ajoute des réservations, puis essaie de les perdre.",
  monter(r) {
    let vol = true, hote = "localhost", E, msg;
    const zero = () => { E = { c: "absent", couche: 0, volume: 0, hote }; msg = "Rien ne tourne. Commence par docker compose up."; };
    const nb = () => (vol ? E.volume : E.couche);
    const act = {
      up() { const cree = E.c === "absent", ancien = !cree && E.hote !== hote; if (cree && !vol) E.couche = 0; E.c = "marche"; E.hote = hote; msg = cree ? (vol && E.volume ? `Conteneurs recréés. Les ${E.volume} réservations étaient au chaud dans le volume.` : "Réseau et conteneurs créés.") : ancien ? "L’API est recréée avec sa nouvelle adresse." : "Les mêmes conteneurs repartent."; },
      add() { if (E.c !== "marche") msg = "L’application ne tourne pas."; else if (E.hote === "localhost") msg = "Erreur : connexion refusée à localhost:5432. L’API cherche la base dans son propre conteneur ! Change DB_HOST, puis relance up."; else { if (vol) E.volume++; else E.couche++; msg = "Réservation enregistrée."; } },
      stop() { if (E.c === "absent") msg = "Aucun conteneur à arrêter."; else { E.c = "arrete"; msg = "Conteneurs arrêtés, mais toujours là. Rien n’est perdu."; } },
      down() { const n = nb(); E.c = "absent"; E.couche = 0; msg = !n ? "Conteneurs supprimés." : vol ? "Conteneurs supprimés. Le volume, lui, reste." : `Conteneurs supprimés, et ${n} réservation${n > 1 ? "s" : ""} avec. Il fallait un volume.`; },
      downv() { const n = nb(); E.c = "absent"; E.couche = E.volume = 0; msg = n ? `Le -v a tout emporté : ${n} réservation${n > 1 ? "s" : ""} perdue${n > 1 ? "s" : ""}.` : "Conteneurs et volumes supprimés."; }
    };
    const d = () => {
      const et = { absent: "n’existe pas", arrete: "arrêté", marche: "en marche" }[E.c], cl = E.c;
      r.innerHTML = `<pre class="fic">api:
  build: ./api
  environment:
    DB_HOST: <b>${hote}</b>
database:
  image: postgres:17-alpine${vol ? "\n  volumes:\n    - <b>db-data</b>:/var/lib/postgresql/data" : ""}</pre>
      <div class="chips"><button data-h="localhost" aria-pressed="${hote === "localhost"}">DB_HOST: localhost</button><button data-h="database" aria-pressed="${hote === "database"}">DB_HOST: database</button></div><label class="tog"><input type="checkbox" ${vol ? "checked" : ""}>Volume db-data</label>
      <div class="scene"><div class="${cl}"><b>api</b>${et}</div><div class="${cl}"><b>database</b>${et}${!vol && E.c !== "absent" ? `<br>${E.couche} résa` : ""}</div>${vol ? `<div class="vol"><b>db-data</b>${E.volume} résa</div>` : ""}</div>
      <p class="out" role="status">${msg}</p>
      <div class="cmds"><button data-a="up">compose up -d</button><button class="pri" data-a="add">Ajouter une réservation</button><button data-a="stop">compose stop</button><button data-a="down">compose down</button><button data-a="downv">compose down -v</button></div>`;
    };
    r.onclick = (e) => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.h) { hote = b.dataset.h; if (E.c !== "absent") msg = "Fichier modifié. Il faut relancer up pour que l’API le voie."; } else act[b.dataset.a](); d(); };
    r.onchange = (e) => { if (e.target.type === "checkbox") { vol = e.target.checked; zero(); msg = "Fichier modifié, on repart de zéro."; d(); } };
    zero(); d();
  } };

LABS.version = { nom: "Quel numéro sur la carte ?", theme: "versions", txt: "Ajoute des commits, et regarde la prochaine version se calculer. Puis teste-toi.",
  monter(r) {
    const T = { docs: ["docs: explain setup", 0], fix: ["fix: reject empty email", 1], feat: ["feat: add user roles", 2], rupt: ["feat!: rename user API", 3] };
    let v = [1, 4, 2], l = [], jeu = null;
    const f = (x) => x.join("."), sui = (x, n) => (n === 3 ? [x[0] + 1, 0, 0] : n === 2 ? [x[0], x[1] + 1, 0] : n === 1 ? [x[0], x[1], x[2] + 1] : x), max = (c) => Math.max(0, ...c.map((k) => T[k][1]));
    const P = ["aucun changement de version", "PATCH : une correction", "MINOR : une nouveauté compatible", "MAJOR : une rupture"];
    const liste = (c) => `<ul class="commits">${c.map((k) => `<li><code>${h(T[k][0])}</code></li>`).join("")}</ul>`;
    const d = () => {
      if (jeu) {
        r.innerHTML = `<p class="lab2">Dernier tag : v${f(jeu.v)}. Depuis :</p>${liste(jeu.l)}<p class="lab2">Prochaine version ?</p><div class="chips mono">${jeu.o.map((x) => `<button data-o="${x}" ${jeu.rep ? "disabled" : ""} class="${jeu.rep ? (x === jeu.ok ? "good" : x === jeu.rep ? "bad" : "") : ""}">${x}</button>`).join("")}</div><p class="out" role="status">${jeu.rep ? (jeu.rep === jeu.ok ? "Exact. " : "Non. ") + `Le plus fort l’emporte : ${P[max(jeu.l)]}.` : ""}</p><div class="row"><button data-libre>Mode libre</button>${jeu.rep ? '<button class="pri" data-jeu>Encore</button>' : ""}</div>`;
        return;
      }
      const n = max(l);
      r.innerHTML = `<p class="lab2">Dernier tag : v${f(v)}</p>${l.length ? liste(l) : '<p class="mut">Aucun commit depuis.</p>'}<div class="cmds">${Object.entries(T).map(([k, x]) => `<button data-k="${k}">+ ${k === "rupt" ? "feat!" : k}</button>`).join("")}</div><p class="vers" role="status"><b>${f(sui(v, n))}</b>${P[n]}</p><div class="row"><button data-tag ${n ? "" : "disabled"}>Poser le tag</button><button data-vide ${l.length ? "" : "disabled"}>Vider</button></div><button class="pri full" data-jeu>Me tester</button><p class="mut">Règle Conventional Commits du cours. Avec GitVersion, on écrit +semver: none pour ne rien augmenter.</p>`;
    };
    const nouveau = () => {
      const x = [1 + Math.floor(Math.random() * 3), 1 + Math.floor(Math.random() * 6), 1 + Math.floor(Math.random() * 6)], c = [...Array(2 + Math.floor(Math.random() * 3))].map(() => hasard(["docs", "fix", "fix", "feat", "rupt"])); if (!max(c)) c.push("fix");
      const ok = f(sui(x, max(c))), pieges = [f(sui(x, 1)), f(sui(x, 2)), f(sui(x, 3)), f([x[0], x[1] + 1, x[2]])];
      jeu = { v: x, l: c, ok, o: [...new Set(pieges)].sort(() => Math.random() - .5), rep: null };
    };
    r.onclick = (e) => { const b = e.target.closest("button"); if (!b) return; const s = b.dataset; if (s.k) { l.push(s.k); if (l.length > 8) l.shift(); } else if ("tag" in s) { v = sui(v, max(l)); l = []; } else if ("vide" in s) l = []; else if ("jeu" in s) nouveau(); else if ("libre" in s) jeu = null; else if (s.o) jeu.rep = s.o; d(); };
    d();
  } };

LABS.rules = { nom: "Le job part ou pas ?", theme: "pipelines", txt: "Choisis ce qui déclenche la pipeline. GitLab lit les règles de haut en bas et s’arrête à la première qui correspond.",
  monter(r) {
    const EV = { feat: ["Push sur feature/x", { source: "push", b: "feature/x" }], main: ["Push sur main", { source: "push", b: "main" }], rel: ["Push sur release/2.4", { source: "push", b: "release/2.4" }], mr: ["Merge request", { source: "merge_request_event" }], tag: ["Tag v1.0.0", { source: "push", tag: "v1.0.0" }], nuit: ["Planifiée, sur main", { source: "schedule", b: "main" }] };
    const J = {
      test_backend: [[`if: source == "merge_request_event"\n  et changes: backend/**/*`, (x) => x.source === "merge_request_event" && x.ch === "backend", "on_success"], ["(sans condition)", () => true, "never"]],
      deploy: [[`if: branche =~ /^release\\/.+$/`, (x) => /^release\/.+$/.test(x.b || ""), "on_success"], [`if: branche == "main"`, (x) => x.b === "main", "manual"], ["(sans condition)", () => true, "never"]],
      tests_longs: [[`if: source == "schedule"`, (x) => x.source === "schedule", "on_success"]],
      nettoyage: [["(sans condition)", () => true, "always"]]
    };
    let ev = "feat", ch = "frontend", ko = false;
    const eff = (w) => w === "never" ? ["absent", "Absent de la pipeline"] : ko && w !== "always" ? ["saute", "Ajouté, mais ne part pas : une étape avant a échoué"] : { on_success: ["part", "Démarre automatiquement"], manual: ["clic", "Attend un clic"], always: ["part", "Démarre, même après un échec"] }[w];
    const d = () => {
      const x = { ...EV[ev][1], ch };
      r.innerHTML = `<div class="chips">${Object.entries(EV).map(([k, [n]]) => `<button data-e="${k}" aria-pressed="${k === ev}">${n}</button>`).join("")}</div><p class="lab2">Fichiers modifiés</p><div class="chips">${["frontend", "backend"].map((k) => `<button data-f="${k}" aria-pressed="${k === ch}">${k}/</button>`).join("")}</div><label class="tog"><input type="checkbox" ${ko ? "checked" : ""}>Une étape précédente a échoué</label>
      <div class="jobs" aria-live="polite">${Object.entries(J).map(([n, R]) => { const g = R.findIndex((q) => q[1](x)), e = g < 0 ? ["absent", "Absent : aucune règle ne correspond"] : eff(R[g][2]); return `<div class="job ${e[0]}"><b>${n}</b><ol>${R.map((q, i) => `<li class="${i === g ? "oui" : i < g || g < 0 ? "non" : "pas"}"><code>${h(q[0])}\n  when: ${q[2]}</code><small>${i === g ? "correspond" : i < g || g < 0 ? "ne correspond pas" : "pas lue"}</small></li>`).join("")}</ol><p>${e[1]}</p></div>`; }).join("")}</div>`;
    };
    r.onclick = (e) => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.e) ev = b.dataset.e; else ch = b.dataset.f; d(); };
    r.onchange = (e) => { ko = e.target.checked; d(); }; d();
  } };

LABS.apply = { nom: "Le voyage d’un apply", theme: "cluster", txt: "Tu viens de taper kubectl apply -f deployment.yaml. À chaque étape, touche celui qui agit.",
  monter(r) {
    const C = { api: ["API server", "reçoit et vérifie les demandes, et sert d’unique porte d’entrée"], etcd: ["etcd", "garde l’état du cluster, sans jamais agir"], ctrl: ["Controller Manager", "compare ce qui est voulu et ce qui existe"], sched: ["Scheduler", "choisit un nœud pour les Pods qui n’en ont pas"], kubelet: ["kubelet", "s’occupe des Pods attribués à son nœud"], run: ["Runtime", "lance les conteneurs quand on le lui demande"] };
    const E = [["kubectl envoie ta demande. Qui la reçoit ?", "api", "Il vérifie qui tu es, tes droits, et si le fichier est valide."], ["La demande est acceptée. Où est-elle notée ?", "etcd", "Ton Deployment est enregistré. kubectl t’a déjà répondu !"], ["Un Deployment demande 3 Pods, et il n’y en a aucun. Qui le remarque ?", "ctrl", "Ses contrôleurs créent un ReplicaSet, puis trois Pods. Sur le papier seulement."], ["Trois Pods n’ont pas encore de machine. Qui leur en trouve une ?", "sched", "Il choisit un nœud et note son choix par l’API. Il ne démarre rien."], ["Un Pod est attribué au nœud B. Qui, sur ce nœud, le prend en charge ?", "kubelet", "Il surveillait l’API et a vu passer son nom."], ["Qui lance vraiment le conteneur ?", "run", "Containerd, par exemple. Le conteneur tourne enfin."], ["Le Pod est prêt. À qui le kubelet le dit-il ?", "api", "Tout repasse par lui. kubectl get pods affiche maintenant Running."]];
    let i = 0, f = 0, m = null, bon = false;
    const d = () => {
      const fin = i >= E.length, bt = (k) => `<button data-k="${k}" ${fin || bon ? "disabled" : ""} class="${bon && E[i][1] === k ? "good" : ""}">${C[k][0]}</button>`;
      r.innerHTML = `<p class="mut">${fin ? "Terminé" : `Étape ${i + 1} sur ${E.length}`}</p><p class="q">${fin ? (f ? `Arrivé, avec ${f} erreur${f > 1 ? "s" : ""}.` : "Sans une erreur !") : E[i][0]}</p><div class="boite"><h3>Control Plane</h3><div class="duo2">${["api", "etcd", "ctrl", "sched"].map(bt).join("")}</div></div><div class="boite"><h3>Nœud B</h3><div class="duo2">${["kubelet", "run"].map(bt).join("")}</div></div><p class="out" role="status">${m || ""}</p>${fin ? '<button class="pri full" data-z>Recommencer</button>' : bon ? '<button class="pri full" data-s>Étape suivante</button>' : ""}`;
    };
    r.onclick = (e) => { const b = e.target.closest("button"); if (!b || b.disabled) return; if ("s" in b.dataset) { i++; bon = false; m = i >= E.length ? "Vérifier, noter, créer, placer, lancer, rapporter. À raconter comme ça à l’examen." : null; } else if ("z" in b.dataset) { i = f = 0; m = null; bon = false; } else { const k = b.dataset.k; bon = k === E[i][1]; if (!bon) f++; m = bon ? E[i][2] : `Pas lui : ${C[k][0]} ${C[k][1]}.`; } d(); };
    d();
  } };

LABS.pods = { nom: "Toujours trois serveurs", theme: "kubectl", txt: "Touche un Pod pour le supprimer et regarde qui réagit. Puis change le nombre de copies. (En vrai, c’est moins rapide quand un nœud tombe.)",
  monter(r) {
    const nom = () => "api-" + [...Array(5)].map(() => hasard([..."bcdfghjkmnpqrstvwxz2456789"])).join("");
    let rep = 3, seul = false, panne = false, P = [], J = ["Un Deployment garde le nombre de Pods demandé."];
    const dit = (x) => { J.unshift(x); J.length = Math.min(J.length, 4); };
    const place = () => panne ? "A" : P.filter((p) => p.n === "A").length <= P.filter((p) => p.n === "B").length ? "A" : "B";
    const zero = () => { P = seul ? [{ id: "api", n: "A", ok: true }] : [...Array(rep)].map((_, i) => ({ id: nom(), n: panne || i % 2 === 0 ? "A" : "B", ok: true })); };
    const d = () => {
      const nd = (n) => `<div class="noeud ${n === "B" && panne ? "ko" : ""}"><h3>Nœud ${n}</h3>${n === "B" && panne ? "<p>en panne</p>" : P.filter((p) => p.n === n).map((p) => `<button data-p="${p.id}" class="${p.ok ? "good" : "att"}" aria-label="Supprimer ${p.id}">${p.id}<small>${p.ok ? "Running" : "création…"}</small></button>`).join("")}</div>`, ok = P.filter((p) => p.ok).length;
      r.innerHTML = `<div class="chips"><button data-m="0" aria-pressed="${!seul}">Avec un Deployment</button><button data-m="1" aria-pressed="${seul}">Un Pod tout seul</button></div>${seul ? "" : `<div class="compteur"><button data-r="-1" ${rep === 1 ? "disabled" : ""} aria-label="Une copie de moins">−</button><b>replicas: ${rep}</b><button data-r="1" ${rep === 6 ? "disabled" : ""} aria-label="Une copie de plus">+</button></div>`}
      <p class="svc"><b>Service api</b> même adresse, ${ok ? `${ok} Pod${ok > 1 ? "s" : ""} prêt${ok > 1 ? "s" : ""}` : "personne pour répondre !"}</p><div class="noeuds">${nd("A")}${nd("B")}</div><label class="tog"><input type="checkbox" ${panne ? "checked" : ""}>Le nœud B tombe en panne</label><ul class="journal" aria-live="polite">${J.map((x) => `<li>${x}</li>`).join("")}</ul>${seul && !P.length ? '<button class="pri full" data-z>Le relancer à la main</button>' : ""}`;
    };
    const tic = () => {
      const att = P.find((p) => !p.ok);
      if (att) { att.ok = true; dit(`${att.id} est prêt.`); }
      else if (seul) return;
      else if (P.length < rep) { const p = { id: nom(), n: place(), ok: false }; P.push(p); dit(`${rep} demandés, ${P.length - 1} présent${P.length > 2 ? "s" : ""} : création de ${p.id} sur le nœud ${p.n}.`); }
      else if (P.length > rep) { const p = P.pop(); dit(`${rep} demandé${rep > 1 ? "s" : ""}, ${P.length + 1} présents : ${p.id} est retiré.`); }
      else return;
      d();
    };
    r.onclick = (e) => {
      const b = e.target.closest("button"); if (!b) return; const x = b.dataset;
      if (x.m) { seul = x.m === "1"; zero(); J = [seul ? "Un Pod seul : personne ne surveille." : "Un Deployment garde le nombre de Pods demandé."]; }
      else if (x.r) { rep += +x.r; dit(`Tu demandes maintenant ${rep} Pod${rep > 1 ? "s" : ""}.`); }
      else if (x.p) { P = P.filter((p) => p.id !== x.p); dit(seul ? "Le Pod est supprimé. Et rien ne se passe." : `${x.p} est supprimé.`); }
      else { zero(); dit("Tu l’as recréé toi-même. À 3 h du matin, ce serait moins drôle."); }
      d();
    };
    r.onchange = (e) => { panne = e.target.checked; if (panne) { P = P.filter((p) => p.n !== "B"); dit("Le nœud B ne répond plus. Ses Pods sont perdus."); } else dit("Le nœud B est revenu. Les prochains Pods pourront y aller."); d(); };
    zero(); d(); const t = setInterval(tic, 1300); return () => clearInterval(t);
  } };
}
