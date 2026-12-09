/*
  Ligne Posée — thème clair/sombre (docs/DIRECTION.md, décision du 9 décembre 2026 et « Direction artistique —
  thème clair/sombre Ligne Posée »).

  Script classique chargé dans l'en-tête des sept pages, AVANT la feuille de style : il s'exécute avant le premier
  rendu, donc sans changement de thème visible après l'affichage.

  - Sans choix manuel, aucun attribut n'est posé : le CSS suit la préférence du système
    (prefers-color-scheme), y compris si elle change pendant la visite.
  - Un choix manuel (« Clair » ou « Sombre ») pose data-theme sur <html> et est mémorisé dans localStorage sous
    une clé propre au thème, distincte du panier (sessionStorage) ; aucune autre donnée n'est lue ni écrite.
  - Sans JavaScript, la classe theme-js n'existe pas : la commande reste masquée (elle ne pourrait pas agir) et le
    thème du système s'applique par le CSS seul. Sans stockage, le choix vaut pour la page affichée.
*/
(function () {
  "use strict";
  var CLE = "ligne-posee-theme";
  var racine = document.documentElement;

  var lire = function () {
    try {
      var v = window.localStorage.getItem(CLE);
      return v === "clair" || v === "sombre" ? v : null;
    } catch (e) {
      return null;
    }
  };
  var ecrire = function (v) {
    try { window.localStorage.setItem(CLE, v); } catch (e) { /* stockage indisponible : choix limité à la page */ }
  };
  var requete = null;
  try { requete = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null; } catch (e) { requete = null; }

  var choix = lire();
  if (choix) racine.setAttribute("data-theme", choix);
  racine.classList.add("theme-js");

  // Thème effectivement affiché : choix manuel, sinon préférence du système.
  var effectif = function () {
    if (choix) return choix;
    return requete && requete.matches ? "sombre" : "clair";
  };
  var boutons = function () {
    return Array.prototype.slice.call(document.querySelectorAll("[data-theme-choix]"));
  };
  var exposer = function () {
    var t = effectif();
    boutons().forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-theme-choix") === t ? "true" : "false");
    });
  };

  document.addEventListener("click", function (ev) {
    var b = ev.target && ev.target.closest ? ev.target.closest("[data-theme-choix]") : null;
    if (!b) return;
    var v = b.getAttribute("data-theme-choix");
    if (v !== "clair" && v !== "sombre") return;
    choix = v;
    racine.setAttribute("data-theme", v);
    ecrire(v);
    exposer();
  });

  if (requete) {
    var suivre = function () { if (!choix) exposer(); };
    if (requete.addEventListener) requete.addEventListener("change", suivre);
    else if (requete.addListener) requete.addListener(suivre);
  }
  // Retour par l'historique : un choix fait sur une autre page entre-temps est repris.
  window.addEventListener("pageshow", function (ev) {
    if (!ev || !ev.persisted) return;
    var v = lire();
    if (v && v !== choix) { choix = v; racine.setAttribute("data-theme", v); }
    exposer();
  });

  // Fin de l'analyse du document : état des deux boutons exposé.
  if (document.readyState === "loading") {
    document.addEventListener("readystatechange", function attendre() {
      if (document.readyState === "loading") return;
      document.removeEventListener("readystatechange", attendre);
      exposer();
    });
  } else {
    exposer();
  }
})();
