/*
  Thème clair/sombre de Ligne Posée (docs/DIRECTION.md, décision du 9 décembre 2026 et « Direction artistique —
  thème clair/sombre Ligne Posée »). Tests statiques du balisage, du manifeste et du CSS, puis comportement de
  js/theme.js dans un faux document. Ils ne remplacent pas la recette navigateur (rendu, contrastes réels, flash).
*/
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const racineSite = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const lire = (f) => fs.readFileSync(path.join(racineSite, f), "utf8");
const PAGES = ["index.html", "catalogue.html", "produit.html", "panier.html", "commande.html", "confirmation.html", "404.html"];
const css = lire("css/style.css");

test("sept pages : theme.js classique avant la feuille de style ; commande « Thème » Clair/Sombre après « Menu »", () => {
  for (const f of PAGES) {
    const html = lire(f);
    const p = f === "404.html" ? "/" : "";
    const tete = html.slice(0, html.indexOf("</head>"));
    const script = tete.indexOf(`<script src="${p}js/theme.js"></script>`);
    assert.ok(script > 0, `${f} : script de thème dans l'en-tête`);
    assert.ok(script < tete.indexOf(`<link rel="stylesheet" href="${p}css/style.css">`), `${f} : avant le CSS, donc avant le premier rendu`);
    const entete = html.slice(html.indexOf('<header class="site-header">'), html.indexOf("</header>"));
    assert.match(entete, /<div class="theme" role="group" aria-labelledby="theme-titre">\s*<span class="theme__titre" id="theme-titre">Thème<\/span>\s*<button class="theme__choix" type="button" data-theme-choix="clair" aria-pressed="false">Clair<\/button>\s*<button class="theme__choix" type="button" data-theme-choix="sombre" aria-pressed="false">Sombre<\/button>\s*<\/div>/, f);
    assert.ok(entete.indexOf('class="marque"') < entete.indexOf('id="menu-bouton"') && entete.indexOf('id="menu-bouton"') < entete.indexOf('class="theme"') && entete.indexOf('class="theme"') < entete.indexOf('id="volet-nav"'), `${f} : ordre marque, menu, thème, volet (CR-LP-THEME-01)`);
  }
});

test("manifeste : js/theme.js publié", () => {
  assert.ok(JSON.parse(lire("publication.json")).publicFiles.includes("js/theme.js"));
});

const bloc = (re) => { const m = css.match(re); assert.ok(m, String(re)); return m[1].replace(/\s+/g, " ").trim(); };

test("CSS : palette claire conservée, palette sombre de la direction, identique pour le choix manuel et le système", () => {
  for (const j of ["--c-fond: #fbfbfa", "--c-surface: #ffffff", "--c-aplat: #f1f0ec", "--c-encre: #1b1f24", "--c-sombre: #1b1f24"]) assert.ok(css.includes(j), j);
  const manuel = bloc(/:root\[data-theme="sombre"\] \{([^}]*)\}/);
  const systeme = bloc(/@media \(prefers-color-scheme: dark\) \{\s*:root:not\(\[data-theme="clair"\]\) \{([^}]*)\}/);
  assert.equal(manuel, systeme, "les deux blocs sombres portent les mêmes valeurs");
  for (const j of ["--c-fond: #171b1f", "--c-surface: #22282d", "--c-aplat: #2d3336", "--c-texte: #f7f6f2", "--c-texte-doux: #c4cdd2", "--c-bord: #89949c", "--c-focus: #9dc7ff", "--c-sombre: #101417", "--c-avis-fond: #373327", "--c-avis-bord: #d7b674", "--c-avis-texte: #fff2cf", "--c-alerte: #ffb5ae", "--c-succes: #a9e3be", "--c-bouton-fond: #f1f0ec", "--c-bouton-texte: #1b1f24", "color-scheme: dark"]) {
    assert.ok(manuel.includes(j), j);
  }
});

test("CSS : la commande suit l'ordre du document (aucun order), sur sa propre rangée sous « Menu »", () => {
  const sans = css.replace(/\/\*[\s\S]*?\*\//g, "");
  assert.ok(!/\.theme[^{]*\{[^}]*\border:/.test(sans), "aucune propriété order sur la commande");
  assert.match(sans, /\.menu-js \.theme \{ flex-basis: 100%; \}/);
});

test("CSS : commande masquée sans script ; images sans filtre ; contraste forcé laissé au système", () => {
  assert.match(css, /\.theme \{ display: none; \}\s*\.theme-js \.theme \{ display: flex;/);
  assert.match(css, /\.theme__choix\[aria-pressed="true"\]::before \{ content: "✓" \/ ""; \}/, "état courant aussi marqué par une forme");
  const sans = css.replace(/\/\*[\s\S]*?\*\//g, "");
  assert.ok(!/filter:|mix-blend-mode|forced-color-adjust:\s*none/.test(sans));
  assert.match(css, /\.theme__choix \{[^}]*min-width: var\(--cible\);[^}]*min-height: var\(--cible\);/, "cibles de 44 px");
});

/* ---------- Comportement de js/theme.js ---------- */

function charger({ stocke = null, stockage = "ok", systemeSombre = false, analyse = "terminee" } = {}) {
  const attrs = new Map();
  const classes = new Set();
  const racine = {
    setAttribute: (a, v) => attrs.set(a, String(v)), getAttribute: (a) => (attrs.has(a) ? attrs.get(a) : null),
    classList: { add: (c) => classes.add(c), contains: (c) => classes.has(c) },
  };
  const bouton = (v) => {
    const a = new Map([["data-theme-choix", v], ["aria-pressed", "false"]]);
    const b = { getAttribute: (k) => a.get(k) ?? null, setAttribute: (k, x) => a.set(k, String(x)), closest: (s) => (s === "[data-theme-choix]" ? b : null) };
    return b;
  };
  const clair = bouton("clair");
  const sombre = bouton("sombre");
  const ecritures = [];
  const lectures = [];
  const donnees = new Map(stocke === null ? [] : [["ligne-posee-theme", stocke]]);
  const localStorage = {
    getItem: (k) => { lectures.push(k); if (stockage === "panne") throw new Error("SecurityError"); return donnees.has(k) ? donnees.get(k) : null; },
    setItem: (k, v) => { if (stockage !== "ok") throw new Error("QuotaExceededError"); ecritures.push([k, v]); donnees.set(k, v); },
  };
  const ecouteursMq = [];
  const mq = { matches: systemeSombre, addEventListener: (t, f) => ecouteursMq.push(f) };
  const ecouteursDoc = {};
  const ecouteursWin = {};
  const doc = {
    documentElement: racine, readyState: "loading",
    querySelectorAll: (s) => (s === "[data-theme-choix]" && doc.readyState !== "loading" ? [clair, sombre] : []),
    addEventListener: (t, f) => { (ecouteursDoc[t] ??= []).push(f); },
    removeEventListener: (t, f) => { ecouteursDoc[t] = (ecouteursDoc[t] ?? []).filter((g) => g !== f); },
  };
  const window = {
    matchMedia: (q) => { assert.equal(q, "(prefers-color-scheme: dark)"); return mq; },
    addEventListener: (t, f) => { (ecouteursWin[t] ??= []).push(f); },
    get sessionStorage() { throw new Error("le thème ne doit pas toucher sessionStorage (panier)"); },
  };
  Object.defineProperty(window, "localStorage", { get: () => { if (stockage === "absent") throw new Error("SecurityError"); return localStorage; } });
  vm.runInNewContext(lire("js/theme.js"), { document: doc, window });
  const avantAnalyse = { theme: racine.getAttribute("data-theme"), classe: classes.has("theme-js") };
  const finAnalyse = () => { doc.readyState = "interactive"; for (const f of ecouteursDoc.readystatechange ?? []) f(); };
  if (analyse === "terminee") finAnalyse();
  const cliquer = (b) => { for (const f of ecouteursDoc.click ?? []) f({ target: b }); };
  const presse = () => [clair.getAttribute("aria-pressed"), sombre.getAttribute("aria-pressed")];
  return { racine, clair, sombre, presse, cliquer, ecritures, lectures, avantAnalyse, mq, ecouteursMq, ecouteursWin, donnees };
}

test("theme.js : sans choix, aucun attribut (le CSS suit le système) ; état exposé selon le système", () => {
  const c = charger();
  assert.deepEqual(c.avantAnalyse, { theme: null, classe: true });
  assert.deepEqual(c.presse(), ["true", "false"]);
  const s = charger({ systemeSombre: true });
  assert.equal(s.racine.getAttribute("data-theme"), null);
  assert.deepEqual(s.presse(), ["false", "true"]);
  s.mq.matches = false; s.ecouteursMq.forEach((f) => f());
  assert.deepEqual(s.presse(), ["true", "false"], "changement du système suivi tant qu'aucun choix manuel n'existe");
});

test("theme.js : choix mémorisé appliqué dès l'exécution dans l'en-tête, avant l'analyse du corps", () => {
  const c = charger({ stocke: "sombre", analyse: "en cours" });
  assert.equal(c.avantAnalyse.theme, "sombre");
  const d = charger({ stocke: "clair", systemeSombre: true });
  assert.equal(d.racine.getAttribute("data-theme"), "clair");
  assert.deepEqual(d.presse(), ["true", "false"], "le choix manuel prime sur le système");
  const e = charger({ stocke: "violet" });
  assert.equal(e.racine.getAttribute("data-theme"), null, "valeur inconnue ignorée");
});

test("theme.js : clic → thème posé, mémorisé sous sa seule clé, état exposé ; le système ne l'écrase plus", () => {
  const c = charger({ systemeSombre: false });
  c.cliquer(c.sombre);
  assert.equal(c.racine.getAttribute("data-theme"), "sombre");
  assert.deepEqual(c.presse(), ["false", "true"]);
  assert.deepEqual(c.ecritures, [["ligne-posee-theme", "sombre"]]);
  c.mq.matches = true; c.ecouteursMq.forEach((f) => f()); c.mq.matches = false; c.ecouteursMq.forEach((f) => f());
  assert.deepEqual(c.presse(), ["false", "true"]);
  c.cliquer(c.clair);
  assert.equal(c.racine.getAttribute("data-theme"), "clair");
  assert.deepEqual(c.ecritures.at(-1), ["ligne-posee-theme", "clair"]);
  assert.ok(c.lectures.every((k) => k === "ligne-posee-theme"));
});

test("theme.js : stockage absent, en panne ou plein → le choix s'applique quand même à la page", () => {
  for (const stockage of ["absent", "panne", "plein"]) {
    const c = charger({ stockage, systemeSombre: true });
    assert.equal(c.racine.getAttribute("data-theme"), null, stockage);
    c.cliquer(c.clair);
    assert.equal(c.racine.getAttribute("data-theme"), "clair", stockage);
    assert.deepEqual(c.presse(), ["true", "false"], stockage);
  }
});

test("theme.js : retour par l'historique → reprend un choix fait entre-temps sur une autre page", () => {
  const c = charger();
  c.donnees.set("ligne-posee-theme", "sombre");
  for (const f of c.ecouteursWin.pageshow ?? []) f({ persisted: false });
  assert.equal(c.racine.getAttribute("data-theme"), null, "premier chargement : rien à reprendre");
  for (const f of c.ecouteursWin.pageshow ?? []) f({ persisted: true });
  assert.equal(c.racine.getAttribute("data-theme"), "sombre");
  assert.deepEqual(c.presse(), ["false", "true"]);
});

test("theme.js : ni innerHTML, ni sessionStorage, ni cookie, ni URL externe", () => {
  const src = lire("js/theme.js").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
  assert.ok(!/innerHTML|outerHTML|insertAdjacentHTML|document\.write|eval\(|new Function|sessionStorage|document\.cookie|indexedDB|fetch\(|https?:\/\//.test(src));
});
