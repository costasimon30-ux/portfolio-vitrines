# QA — Ligne Posée / boutique-setup

## Contre-recette clavier CR-LP-THEME-01 — 9 décembre 2026 — source `ac9f050`

**Verdict ciblé : CR-LP-THEME-01 / P3 clos localement pour l'ordre de focus exercé sur `ac9f050cb5662ddd60868d54361a7ab54f2ad93c`, à 375 et 1440 px CSS.** Ce verdict ne rejoue pas la recette complète du thème au SHA précédent et ne qualifie pas une publication.

- Worktree propre avant essai ; checkout du SHA exact après actualisation de `origin/main`. Assemblage `node scripts/assemble-site.mjs boutique-setup --environment production` sous Node 22.23.2 : **89 fichiers, 1 151,8 Kio, 88 règles MIME** ; sortie servie sur `127.0.0.1:8834`. Tests ciblés `theme.test.mjs` et `menu.test.mjs` : **25 réussites, 0 échec**. Les observations ci-dessous sont celles de Chrome sur le paquet local, distinctes des tests du dépôt.
- Sur **catalogue à 375 px**, menu fermé : Tab depuis la marque → **Menu → Clair → Sombre**, puis champ de recherche ; Maj+Tab revient par **Sombre → Clair → Menu → marque**. Menu ouvert : focus initial sur Accueil ; Tab depuis la marque → **Fermer → Clair → Sombre → Accueil → Catalogue → Panier**. En sens inverse, Maj+Tab remonte ce même ordre ; depuis la marque, le bouclage atteint Panier. `aria-expanded=true`, aucun débordement horizontal mesuré. Choisir Clair pendant l'ouverture garde le volet ouvert ; Échap le ferme et rend le focus à Menu ; Clair demeure après rechargement.
- Sur **catalogue à 1440 px**, le même ordre Tab et Maj+Tab est observé menu fermé. Menu ouvert, Tab donne **Fermer → Clair → Sombre → Accueil → Catalogue → Panier** ; Maj+Tab depuis Panier revient par **Catalogue → Accueil → Sombre → Clair → Fermer → marque**. Les trois liens du volet ont été activés : les H1 chargés sont respectivement « Panier », « Ligne Posée » et « Catalogue ». Choisir Sombre dans le volet, puis Échap : fermeture, focus rendu à Menu ; Sombre reste sélectionné après rechargement. Aucun débordement horizontal mesuré dans l'état ouvert.
- **Portée :** seuls le catalogue et ces deux largeurs ont été rejoués dans cette contre-recette ; ni les six autres pages, ni le zoom navigateur natif qui avait révélé le P3 chez le Reviewer, ni les modes de contraste forcé/mouvement réduit n'ont été retestés ici. La correction aligne le trajet observé sur le placement visuel de l'en-tête à ces largeurs ; les réserves et limites du rapport précédent restent inchangées. Aucun Cloudflare touché.

---

## Recette indépendante ciblée du thème — 9 décembre 2026 — source `50ab99b`

**Verdict : favorable pour les parcours locaux et états de thème effectivement exercés sur `50ab99b6098f1e484c70a67cfcfe9a6498ec8d54` ; aucun défaut nouveau reproductible relevé dans ces scénarios.** Le zoom navigateur natif à 200 %, le contraste forcé et la préférence de mouvement réduit n'ont pas pu être activés dans ce navigateur : ce verdict ne les couvre pas. Il ne valide pas non plus une publication Cloudflare.

### Source, assemblage et version servie

- Worktree propre avant essai ; `origin/main` actualisé puis checkout du SHA exact. Le diff du candidat est limité à `sites/boutique-setup/` : sept HTML, CSS, `js/theme.js`, menu, manifeste et tests. `node scripts/assemble-site.mjs boutique-setup --environment production` sous **Node 22.23.2** : code 0, **89 fichiers**, **1 151,6 Kio**, `noindex, follow` pour les pages et la 404, **88 règles MIME** ; `js/theme.js` figure dans le paquet. `node --test sites/boutique-setup/tests/theme.test.mjs sites/boutique-setup/tests/menu.test.mjs` : **24 réussites, 0 échec**. Ces tests du dépôt complètent les observations navigateur, sans s'y substituer.
- Le paquet a été servi localement en HTTP sur `127.0.0.1:8830`. Vérification publique ciblée le 9 décembre : `/js/theme.js` répond encore **404** sur le Worker Ligne Posée. Le nouveau thème est donc identifié comme **source Git et paquet local**, sans revendication de recette hébergée de ce lot. Le serveur statique Python n'applique ni `_headers` ni le routage 404 Cloudflare : le statut HTTP d'une vraie URL absente et les MIME du nouvel artefact sur Workers restent à contrôler après une publication autorisée. Aucune action Cloudflare par QA.

### Sept pages, couleurs et formats

| Contrôle indépendant dans Chrome | Observation |
| --- | --- |
| Accueil, catalogue, fiche `produit.html?modele=sup-03`, panier, commande, confirmation et `404.html` à **320, 375, 768, 1440 px CSS**, en **Clair et Sombre** | **56 états** parcourus : H1 attendu, fond calculé `rgb(251, 251, 250)` en Clair et `rgb(23, 27, 31)` en Sombre, choix annoncé par `aria-pressed`, aucune largeur `scrollWidth > clientWidth`. Les boutons Clair/Sombre mesurent chacun **44 px de haut**. Le thème s'applique aussi aux pages vides de panier/commande et à la 404 locale. |
| Préférence initiale et persistance | Sur une origine locale neuve, la préférence système observée était **Sombre** (`matchMedia` vrai) : aucun `data-theme` manuel, fond sombre et bouton Sombre pressé. Choix explicite Clair : fond clair et état pressé mis à jour ; après navigation et rechargement, Clair demeure. Choix Sombre sur le panier : la commande et la confirmation restent sombres. Le changement de préférence système en cours de visite, l'absence de stockage et l'absence de flash au premier rendu n'ont pas été provoqués dynamiquement ; la source place le script classique avant la feuille CSS. |
| Contrastes recalculés sur les jetons sombres livrés | Texte/fond **16,01:1**, texte/surface **13,78:1**, texte doux/surface **9,23:1**, bande de fiction **11,32:1**, texte/bouton principal **14,52:1**, alerte/surface **8,85:1**, focus/surface **8,55:1**. Calcul sRGB indépendant ; ce n'est pas une mesure de tous les pixels ou de tous les composants. Les WebP n'ont pas de filtre CSS ajouté par ce lot. |

### Menu, clavier, catalogue, panier et erreurs

- **Menu sur catalogue Sombre, 320 × 568 :** clic sur « Ouvrir le menu » → `aria-expanded=true`, focus sur Accueil ; volet stabilisé visible avec Accueil, Catalogue et Panier, commande de thème encore visible. `Maj+Tab` depuis Accueil place le focus sur « Fermer le menu » avec contour `solid`. Clic sur Clair pendant l'ouverture : volet toujours ouvert et thème Clair appliqué. `Échap` referme, `aria-expanded=false`, focus rendu au bouton ; Clair persiste après rechargement. Capture visuelle du volet mobile contrôlée après transition.
- **Catalogue et parcours :** 20 cartes sur catalogue chargé. Recherche d'un terme absent : « 0 modèle sur 20 : aucun résultat » et message de repli lisibles. Fiche `sup-03` : sélection de la variante « Aspect aluminium brossé » → `LP-SUP-03-04`, **169 €** ; ajout confirmé, panier à une unité. Dans le panier Sombre, `ArrowUp` sur la quantité passe de 1 à 2 et actualise le total produits à **338,00 €**. Commande Express **9,90 €** → total **347,90 €** ; confirmation de la même référence, quantité et somme, avec annonce explicite d'absence de commande et de paiement. La saisie automatisée directe du champ de quantité par `fill` n'a pas déclenché sa mise à jour ; le contrôle au clavier natif a fonctionné. Ce point n'est pas qualifié de défaut du site sans reproduction par saisie utilisateur ordinaire.
- **Erreur du JSON :** second serveur local identique au paquet, sauf `GET /data/catalogue.json` forcé à **503**. Le catalogue Sombre montre « Catalogue indisponible », explique l'absence de recherche/filtres/fiches et présente les **20 noms** en liste de repli, sur une surface sombre au texte clair. Cet essai ne reproduit ni un retard JSON de 10 s ni le bouton de relance associé à ce retard.
- **Sans scripts :** troisième serveur local ajoute `Content-Security-Policy: script-src 'none'` aux réponses, sans changer les fichiers. Catalogue à 320 px avec préférence système sombre : commande de thème masquée, bouton de menu masqué, liens Accueil/Catalogue/Panier visibles et atteignables, liste de repli des vingt noms et aucun débordement horizontal. Ce blocage CSP n'est pas un réglage natif « JavaScript désactivé ».

### Réserves de méthode et suivi

- **Zoom natif 200 % non vérifié.** Trois raccourcis `Ctrl+plus` n'ont changé ni `devicePixelRatio` (1), ni `innerWidth` (320), ni `visualViewport.scale` (1). À **160 px CSS** sur catalogue avec menu ouvert, `scrollWidth=clientWidth=145` et les deux choix de thème ainsi que les trois destinations existent dans la mise en page ; ce proxy n'est pas assimilé à un zoom natif.
- **Contraste forcé et mouvement réduit non activés en navigateur.** Inspection statique seulement : `@media (forced-colors: active)` conserve traits d'état, sélection et focus via couleurs système ; aucune règle `forced-color-adjust: none` trouvée. `@media (prefers-reduced-motion: reduce)` coupe transitions et animations. Aucune conformité en ces modes n'est conclue à partir de la seule source.
- Pas de lecteur d'écran, d'appareil physique, d'autre navigateur, de panne réelle du stockage, de test exhaustif des messages et focus d'erreur, ni de nouvelle recette JSON retardé. Les clôtures antérieures de LP-QA-01/02/03 et PUB-11-01 gardent leurs versions et limites propres ; le candidat thème ne les étend pas automatiquement à un nouvel artefact hébergé.

---

## Contrôle HTTP ciblé de LP-QA-02 — 8 décembre 2026

GET indépendant de `https://ligne-posee.costa-simon30.workers.dev/assets/produits/NOTICE.md` : **HTTP 200**, `Content-Type: text/plain; charset=utf-8`, **1 455 octets**. La réponse contient la notice des illustrations générées. **LP-QA-02 : clos pour l'accessibilité de cette URL publique et son type HTTP à cette date**, en complément de sa clôture sur l'artefact local du rapport `bb2dec5` ci-dessous. Le constat public antérieur de 404 concernait l'ancienne URL `/NOTICE-VISUELS.md` et reste conservé comme historique. Aucun autre parcours Ligne Posée, inventaire exhaustif du Worker ou Dashboard n'a été rejoué ici ; ce GET ne clôt pas PUB-11-01 ni les autres réserves.

---

## Contre-recette indépendante du correctif `01fedd1` — artefact local non publié — 4 novembre 2026

**Verdict ciblé : CR-LP-MENU-02 / P2 clos localement sur `01fedd19cc99b52cd6880f1a260070062373c0ab` pour le premier `pageshow` et le retour bfcache.** Cette clôture ne s'applique **pas** à la version Cloudflare `178a70e3`, qui sert encore le précédent `2705fb5` au moment de la mission selon Simon ; aucun nouveau dépôt, rollback ou contrôle hébergé du correctif n'a été effectué. Le rapport de la version publiée ci-dessous conserve donc son constat historique de P2 ouvert **en ligne**.

### Paquet et protocole

- Paquet figé remis par l'Implémentation : `artefact-01fedd1`, **87 fichiers, 1 160 569 octets** de texte normalisé LF, empreinte canonique SHA-256 `92f12142c9d5a4b2014422b84be56007ca52a886d3951896908fa209dcfa5095`. QA a recalculé cette empreinte sur la copie fournie, puis a assemblé indépendamment le SHA `01fedd1` sous **Node 22.23.2** en mode `production` : mêmes **87 fichiers**, mêmes octets normalisés et même empreinte. La suite Node de ce SHA donne **143 réussites, 0 échec, 0 ignoré** ; les tests fournis sont un contrôle complémentaire et non la preuve navigateur ci-dessous.
- Serveur QA temporaire sur `127.0.0.1`, servant les fichiers du paquet sans les modifier. Pour la fiche `produit.html?modele=sup-03`, **seul** `js/page-produit.js` est retardé de **10 s** ; le JSON et les autres fichiers arrivent normalement. Dans Chrome, avant l'arrivée du module, `document.readyState=interactive`, le bouton « Ouvrir le menu » fonctionne : `menu-ouvert=true`, `aria-expanded=true`, volet visible, focus sur Accueil. Après la réponse du module et `readyState=complete`, sans autre clic : **volet toujours visible et ouvert, `aria-expanded=true`, focus toujours sur Accueil**. Le serveur horodate la demande et l'envoi du module à 10 s d'écart. Le repli « Fiche indisponible » dû au minuteur préexistant de 2 s peut apparaître pendant cette attente ; il ne ferme pas le menu et n'a pas été traité comme une nouvelle anomalie de ce lot.
- Pour lire **directement** le drapeau `pageshow.persisted`, un deuxième serveur QA ajoute à la réponse HTML de la fiche un témoin passif qui inscrit cette valeur dans `data-qa-pageshow` ; les fichiers du paquet et `js/menu.js` restent intacts sur disque et les autres réponses ne sont pas changées. Seul le même module est retenu **5 s**. Pendant `interactive`, ouverture : focus Accueil. Après chargement complet, le témoin vaut **`false`** (premier `pageshow`) ; menu ouvert, `aria-expanded=true`, focus Accueil. Clic sur Catalogue dans le volet, puis Retour navigateur : le témoin de la fiche vaut **`true`** (restauration bfcache), le menu est fermé et `aria-expanded=false`. Le focus est alors sur `BODY`, état d'une page restaurée ; la fermeture n'est pas attribuée à un rechargement. Un premier essai distinct avec `Cache-Control: no-store` avait rechargé la fiche au Retour et n'a **pas** été retenu comme preuve bfcache.

### Régression ciblée, parcours et publication

- Sur l'artefact local exact, **sept pages × deux largeurs CSS** (375×667 et 1440×900) : accueil, catalogue, fiche `sup-03`, panier, commande, confirmation, 404. Dans les 14 cas, ouverture/fermeture par bouton, `aria-expanded`, focus initial sur Accueil, contenu principal `inert` à l'ouverture puis focus rendu au bouton à la fermeture sont cohérents. Pas de `scrollWidth > innerWidth`. `aria-current=page` est limité aux trois destinations exactes Accueil, Catalogue et Panier. À 375 px, parcours rejoué par clics sur le paquet : catalogue → fiche `sup-03` → variante 04 `LP-SUP-03-04` à **169,00 €** → panier quantité 1 → commande Standard **173,90 €** → confirmation du même SKU et total, avec mention explicite d'absence de commande et de paiement. Aucun défaut nouveau reproduit dans ces scénarios.
- **MIME et 404 : absence de changement du paquet sur ce point, preuve locale seulement.** Entre `2705fb5` et `01fedd1`, seuls `sites/boutique-setup/js/menu.js` et son test changent ; les sept HTML, `404.html`, `publication.json`, `wrangler.jsonc` et CSS sont inchangés. L'assemblage émet toujours la règle globale `X-Robots-Tag: noindex, follow`, **86 règles Content-Type**, la notice en `text/plain`, ainsi que la 404 personnalisée ; cette dernière a été ouverte avec son menu dans la matrice locale. Le serveur de développement ne reproduit pas le routage Cloudflare ni ses vrais statuts 404 : **aucune 404/MIME hébergée n'est attribuée au correctif non publié**. Les 86 réponses publiques identiques vérifiées dans la section précédente restent celles de `2705fb5`.
- Le contrôle bfcache instrumente légèrement **la réponse HTML temporaire** ; il n'est donc pas présenté comme un chargement byte pour byte identique de cette seule page. Le contrôle lent de 10 s et la matrice utilisent le paquet exact. Zoom navigateur natif 200 %, mouvement réduit, JavaScript désactivé, autres navigateurs et nouvelle version Cloudflare non rejoués dans cette passe ciblée. **CR-LP-MENU-02 est clos pour la source/artefact local `01fedd1` uniquement** ; une éventuelle publication et sa recette HTTP sont des décisions et contrôles distincts.

---

## Recette hébergée du menu — source `2705fb5`, version déclarée `178a70e3` — 4 novembre 2026

**Verdict QA : parcours nominal et paquet hébergé conformes dans les contrôles ci-dessous, mais réserve P2 ouverte sur la fermeture tardive du menu.** La version Cloudflare `178a70e3` active à 100 % est l'identifiant communiqué par Simon ; QA n'a pas consulté le Dashboard. En revanche, les **86 ressources publiques** reçues depuis `https://ligne-posee.costa-simon30.workers.dev/` sont identiques, octet pour octet, à l'artefact local de `2705fb5cdc050946568b1143efa082a74eae4617` après normalisation LF des textes. Le défaut `CR-LP-MENU-02` est démontré localement par la contre-revue Code sur ce même script ; je n'ai pas obtenu de chargement public assez lent pour le reproduire directement en ligne. Ce verdict ne clôt donc pas ce P2 et ne demande ni rollback ni déploiement par QA.

### Identité de l'artefact et réponses HTTP publiques

- Assemblage indépendant de la source exacte `2705fb5` sous **Node 22.23.2**, mode `production` : **87 fichiers**, **1 160 324 octets** en texte normalisé LF, empreinte canonique `d01f9d79e33cd617c798a9ef99c0c9415a3538d04c1dac91403f92162aa9246e`. Le checkout Windows produit des fins de ligne CRLF ; la comparaison des corps HTTP a normalisé uniquement ces fichiers texte, sans modifier les binaires. **86/86 fichiers publics** reçus en HTTP 200 et identiques aux octets normalisés du paquet ; `_headers` est consommé par la plateforme et ne fait pas partie des fichiers publics. Total des corps publics reçus : **1 154 990 octets**. Chaque réponse de ces 86 fichiers porte `X-Robots-Tag: noindex, follow`.
- Types observés sur les 86 réponses : **7 `text/html`**, **14 `text/javascript`**, **1 `text/css`**, **1 `application/json`**, **60 `image/webp`**, **1 `image/svg+xml`**, **2 `text/plain`**. Les sept pages canoniques `/`, `/catalogue`, `/produit?modele=sup-03`, `/panier`, `/commande`, `/confirmation`, `/404` répondent 200 `text/html; charset=utf-8` avec les octets attendus. Les chemins `.html` contrôlés redirigent en 307 vers leur forme canonique ; le paramètre `modele=sup-03` est conservé. `js/menu.js`, le CSS, le JSON, un WebP et la notice ont été revérifiés individuellement. La notice est servie en `text/plain; charset=utf-8` ; aucune ressource attendue n'a été téléchargée par le navigateur dans le parcours.
- **Vraies 404 :** URL inconnue simple, imbriquée, sous `/css/`, `/js/` et `/assets/produits/`, puis `/publication.json` et `/_headers` : **7/7 réponses HTTP 404**, `text/html`, corps identique aux **2 587 octets** de `404.html` normalisé LF, `X-Robots-Tag: noindex, follow`, sans `Content-Disposition` de téléchargement. L'URL inconnue ouverte dans Chrome affiche « Cette page n’existe pas » avec les retours Accueil/Catalogue et le menu, sans téléchargement. Ces vérifications ferment le contrôle 404/MIME pour **cet artefact publié**, sans réattribuer les résultats d'une autre version.

### Menu et parcours observés dans Chrome public

- Les **sept pages × quatre viewports CSS** (320×568, 375×667, 768×1024, 1440×900) ont été ouvertes sur l'URL publique. Dans chaque couple : bouton « Ouvrir le menu » fermé (`aria-expanded=false`), ouverture au clic (`true`) avec focus sur Accueil, contenu principal `inert`, puis fermeture au clic (`false`) avec focus rendu au bouton. Aucun `scrollWidth` n'a dépassé `innerWidth` dans ces relevés. La mention « Boutique fictive — aucun achat possible. » et la meta `noindex, follow` sont présentes sur les sept pages. `aria-current=page` ne marque que la destination exacte Accueil, Catalogue ou Panier ; fiche, commande, confirmation et 404 n'attribuent pas à tort une page courante.
- Depuis le volet ouvert à 375 px, le lien **Catalogue** a été activé et a chargé `/catalogue` avec **20 modèles sur 20**. Un lien de carte a ouvert `sup-03` ; choix réel de la variante « Aspect aluminium brossé » puis ajout de **LP-SUP-03-04 à 169 €**. Le panier public affiche une ligne, quantité 1 et **169,00 €**. La commande simulée affiche Standard **173,90 €** ; après sélection Express puis « Terminer la simulation », la confirmation conserve le même SKU et donne **169,00 € + 9,90 € = 178,90 €**, en précisant qu'aucune commande ni aucun paiement n'a eu lieu.
- Sur la **vraie 404 à 375 px**, ouverture du menu puis touches `Maj+Tab`/`Tab` : focus limité aux liens, à la marque et à « Fermer » dans le trajet échantillonné. `Échap` ferme le volet et rend le focus au bouton. Ce trajet ne certifie pas un lecteur d'écran réel ni tous les cycles possibles.

### Réserve P2 et limites distinctes

- **CR-LP-MENU-02 / P2 — ouvert sur le paquet en ligne, preuve de comportement locale attribuée à la contre-revue Code.** Le `js/menu.js` servi est identique à celui de `2705fb5` ; ses lignes 122–125 ferment le menu à **tout** `pageshow`, sans vérifier `event.persisted`, avec `fermer(p, false)`. La contre-revue a retardé localement `js/page-produit.js` de 30 s, ouvert le menu pendant `readyState=interactive`, puis observé au premier `pageshow` sa fermeture involontaire et le focus tombant sur `BODY`. En ligne, les modules ont terminé leur chargement avant l'ouverture dans mes essais : **je n'ai ni reproduit ni infirmé le scénario lent sur le Worker**. L'identité des octets établit que le code concerné est publié ; la sévérité et la reproduction dynamique restent celles de la contre-revue. Une correction ciblée puis une preuve navigateur sur premier chargement lent et retour d'historique sont requises avant clôture.
- Les **142 tests Node passent, 0 échec, 0 ignoré** sur `2705fb5`, sans couvrir ce premier `pageshow` : le test d'historique ne simule que `persisted:true`. Le zoom navigateur **natif** 200 %, `prefers-reduced-motion`, JavaScript réellement désactivé, lecteur d'écran et injection de réseau lent **n'ont pas été rejoués dans cette recette hébergée**. Les quatre largeurs sont des viewports CSS, pas un zoom natif. La recette JSON 10 s du rapport antérieur reste bornée à sa source locale ; elle n'est pas revendiquée ici sur l'URL publique. Aucun fichier du site ni réglage Cloudflare modifié par QA.

---

## Recette indépendante ciblée du menu — source `35a0501` — 4 novembre 2026

**Verdict : partiel, sans feu vert QA pour le menu ni pour une publication.** Aucun défaut fonctionnel certain n'a été reproduit dans les interactions effectivement observées, mais le zoom navigateur natif à 200 %, le mouvement réduit, l'absence réelle de JavaScript, les bascules rapides, la navigation des trois liens et le parcours commercial n'ont pas été menés à terme. L'automatisation de Chrome s'est interrompue en essayant le zoom ; il serait trompeur de convertir les tests du développeur ou la lecture du code en preuve indépendante. La bêta actuellement hébergée n'a pas été modifiée ni recettée à nouveau.

### Cible et preuves acquises

- Source exacte : `35a05019fc3a6fa9fb28a7ccfa46e1d3b7aa3015`, alors tête de `origin/main`, dans le worktree QA détaché. Assemblage indépendant sous **Node 22.23.2**, mode `production` : **87 fichiers**, environ **1 135,6 Kio**. `node --test sites/boutique-setup/tests/*.test.mjs` : **140 réussites, 0 échec, 0 test ignoré**. Ces 140 tests incluent ceux écrits avec l'implémentation et ne prouvent pas à eux seuls le rendu ni l'accessibilité.
- Chrome sur l'artefact assemblé servi localement depuis `127.0.0.1:8812`, à **320×568, 375×667, 768×1024 et 1440×900 px CSS** : accueil, catalogue, fiche `sup-03`, panier, commande, confirmation et `404.html` ouverts dans chaque format, soit **28 couples page/format**. Pour chacun, bouton fermé annoncé « Ouvrir le menu » avec `aria-expanded=false` ; clic d'ouverture, `aria-expanded=true`, focus sur « Accueil » ; clic « Fermer le menu », `aria-expanded=false`, focus rendu au bouton. Les trois entrées restent Accueil, Catalogue, Panier. `aria-current=page` apparaît uniquement sur la route correspondante pour accueil, catalogue et panier ; aucun lien du volet n'est déclaré courant sur fiche, commande, confirmation ou 404. L'en-tête conserve la mention de boutique fictive. Aucune largeur de document mesurée ne dépasse le viewport au repos ou pendant l'ouverture (mesures 305/320, 360/375, 753/768 et 1425/1440 avant ouverture ; largeur égale au viewport lorsque la barre de défilement disparaît).
- Sur **catalogue à 320 px**, volet stabilisé : panneau de `y=124` à `568`, trois cibles de `x=12` à `308`, première cible `y=156–224` ; contenu derrière marqué `inert`, lien d'évitement également inerte. Le cycle réel au clavier, depuis « Accueil », donne `Maj+Tab` → Fermer → marque → Panier → marque, puis `Tab` → Fermer → Accueil → Catalogue ; `Échap` referme et rend le focus au bouton. Ces actions prouvent ce trajet précis, pas toutes les séquences possibles sur les sept pages. Les premières positions lues immédiatement après clic montraient les liens hors champ pendant la transition ; un relevé ultérieur les trouve en place. Ces instantanés intermédiaires ne constituent pas un défaut final confirmé.
- Le script `js/menu.js` et la feuille `css/style.css` sont bien inclus dans la sortie ; le menu apparaît réellement dans Chrome. Le serveur Python de QA donne en GET local `200 text/html` pour les HTML, `200 text/javascript` pour `js/menu.js`, `200 text/css` pour le CSS, `200 application/json` pour le catalogue, `200 image/webp` pour un visuel. Deux URL absentes reçoivent **404 text/html** du **serveur Python**, dont une sous `/js/`. Ce repli est générique : il ne démontre **ni** le corps 404 personnalisé **ni** les en-têtes Cloudflare. Le même serveur livre la notice Markdown en `text/markdown`, alors que `_headers` assemblé prescrit `text/plain; charset=utf-8` ; cette différence est propre au serveur QA, qui n'applique pas `_headers`, et n'est pas attribuée au site ou au Worker.

### Contrôles non clos et réserves

- **Zoom natif 200 % : non vérifié.** Une tentative de raccourci dans l'onglet n'a modifié ni `innerWidth` ni `devicePixelRatio`. L'essai d'accès à la fenêtre native Chrome a ensuite été interrompu par le contrôle du navigateur. Les quatre largeurs CSS ci-dessus ne sont pas du zoom natif, notamment le cas critique d'une fenêtre de 320 px ramenée à environ 160 px CSS.
- **Mouvement réduit, JavaScript désactivé et bascules rapides : non vérifiés en navigateur QA.** La feuille contient une règle `prefers-reduced-motion: reduce` supprimant transitions et animations ; sans la classe `menu-js`, le CSS affiche les trois liens dans l'en-tête. Ces constats de source, ainsi que les scénarios automatisés de l'Implémentation, sont des indices, non une recette indépendante. La fermeture par Échap est vérifiée une fois sur catalogue 320 px ; les autres formats et pages n'ont eu que le bouton de fermeture.
- **Parcours et destinations : non rejoués dans cette passe.** Les URLs, données, panier et commande n'ont pas été modifiés par le commit du menu, mais il reste à cliquer les trois destinations depuis le volet et à rejouer fiche → panier → commande → confirmation avec le nouveau shell. Il faut aussi observer le défilement derrière le volet, le retour d'historique, la sortie complète de l'animation et les commandes pendant transition sur plusieurs formats. La suite d'assemblage globale donne **89 réussites, 8 échecs** sous Windows (sept tests de liens symboliques refusés et un test de concurrence) ; les contrôles locaux de règles MIME passent, mais la suite globale n'est pas verte.
- Les contrôles publics antérieurs, notamment la vraie 404/MIME de la bêta alors publiée, restent dans leur périmètre et ne valident pas ce **nouvel artefact non publié**. Aucun accès Cloudflare ni déploiement. Avant verdict favorable sur `35a0501`, une reprise ciblée des scénarios non clos ci-dessus est nécessaire dans un navigateur disponible ; les 208 contrôles navigateur annoncés par l'Implémentation ne sont pas repris comme preuve QA indépendante.

---

## Recette publique indépendante de la bêta — 27 octobre 2026

**Verdict QA hébergé : maintien en ligne de la bêta, aucun défaut motivant un retour arrière observé.** La source annoncée pour l'artefact est `50e1e1d` ; le Chef de projet a relevé la version Cloudflare `28bd89da` du Worker existant `ligne-posee`, avec `cca19c6e` conservée pour un éventuel retour. Ces identifiants de déploiement sont ceux du Chef de projet ; les observations ci-dessous portent sur l'URL publique [Ligne Posée](https://ligne-posee.costa-simon30.workers.dev/), lue après publication.

### Contrôles directement réalisés dans Chrome

- Les sept pages demandées — accueil, catalogue, fiche valide `sup-01`, panier, commande simulée, confirmation et `/404.html` — s'ouvrent en `document.contentType = text/html`, avec un H1 pertinent, la mention « Boutique fictive — aucun achat possible » et la métadonnée `noindex, follow`. Une vraie URL absente `/__qa_absent_20261027` affiche « Cette page n’existe pas » en `text/html`, sans téléchargement.
- Le catalogue affiche **20 cartes** dynamiques. La fiche `sup-01` donne quatre variantes et `LP-SUP-01-01` à **69 €** ; son illustration porte un texte alternatif et la mention des variantes non représentées. Parcours réel dans un même onglet : ajout d'une unité → panier **69,00 €** → livraison fictive Standard **4,90 €** → total **73,90 €** → « Terminer la simulation » → confirmation du même SKU et du même total, avec l'annonce explicite qu'aucune commande ni aucun paiement n'a eu lieu.
- Navigation directe : `/data/catalogue.json` s'affiche en `application/json`, `/assets/produits/sup-01-640.webp` en `image/webp` avec image **640×640**, `/assets/produits/NOTICE.md` en `text/plain`. Le CSS est effectivement appliqué (fond calculé `rgb(251, 251, 250)`) et les modules JavaScript font fonctionner catalogue, fiche et panier.
- À des largeurs CSS de **720 px** (approximation de l'espace d'une fenêtre 1440 px zoomée à 200 %) et **320 px**, les sept pages et la vraie 404 n'ont pas de débordement horizontal mesuré : `documentElement.scrollWidth === documentElement.clientWidth`. Ce contrôle **ne vaut pas zoom natif du navigateur à 200 %**.

### Contrôle HTTP séparé et limites

- Le Chef de projet a vérifié séparément les réponses HTTP brutes : une vraie 404 sans extension et une vraie 404 sous `/js/` répondent **404, `text/html`, `X-Robots-Tag: noindex, follow`** ; pages **200 `text/html`**, CSS **200 `text/css`**, scripts réels **200 `text/javascript`**, JSON **200 `application/json`**, WebP **200 `image/webp`**, notice **200 `text/plain`**. Ces mesures ne sont **pas** attribuées à la présente session QA : son navigateur ne livre pas les en-têtes bruts et son shell ne résout pas le domaine Cloudflare.
- La navigation directe du navigateur QA vers les fichiers CSS et JS est bloquée par le contrôle du navigateur (`ERR_BLOCKED_BY_CLIENT`) ; leur type HTTP est donc rapporté uniquement depuis la vérification distincte du Chef de projet, tandis que leur effet en page est vérifié ici.
- Le retard artificiel du seul JSON à **10 s**, le zoom **natif** à 200 %, le mouvement réduit en cours de visite et l'annonce d'un état lent aux technologies d'assistance n'ont pas été rejoués sur la version hébergée. La contre-recette locale de `33b1005` ci-dessous démontre le correctif du saut tardif, mais ne remplace pas ces contrôles publics. Le verdict « maintien » porte sur les parcours et réponses effectivement observés ; il ne ferme pas ces limites d'accessibilité et de robustesse.

---

## Contre-recette indépendante du correctif `33b1005` — 27 octobre 2026

**Verdict ciblé : LP-QA-03 / P2 CLOS sur la bêta locale de ce SHA, pour le saut tardif sous JSON retardé de 10 s.** La contre-recette ne transforme pas le verdict défavorable de `bb2dec53` ci-dessous : celui-ci reste l'état constaté **avant** correction. Sur `33b1005`, le pied demeure exactement à la même position de 9 à 13 s sur les quatre pages et aux quatre largeurs ; l'état « catalogue trop lent » reste visible quand la réponse arrive, puis « Réessayer » permet de retrouver les données. Il s'agit d'une clôture **locale et ciblée**, sans validation de publication : PUB-11-01 et les limites de zoom natif, mouvement réduit et hébergement restent distincts.

### Source et protocole de la reprise

- Code audité : `33b1005b8f70974f2084ce9c7462d26b0c8cd8cc`, parent direct de `bb2dec53ffc2256bf480e28ff8bc870b92880de1`. Le worktree QA contenait ensuite le rapport documentaire `2a28336` ; aucun fichier d'exécution de `sites/boutique-setup/` ne différait de `33b1005`. La sortie locale a été réassemblée sous **Node 22.23.2** en mode `production` : **86 fichiers**, notice et règles MIME présentes, sans dépôt Cloudflare. Les commits de revue ou de tests arrivés sur `origin/main` pendant cette contre-recette ne sont pas un nouveau candidat de rendu.
- Serveur QA temporaire sur `127.0.0.1` : seule la requête de `data/catalogue.json` était retenue **10 000 ms** ; les autres ressources arrivaient normalement. Ports séparés par scénario et largeur. Pour panier et commande, un `LP-SUP-03-04` avait été ajouté par clic réel avant le ralentissement, dans le même onglet. Le chronomètre des relevés commence **après l'ouverture de la page** ; la position du début du pied (`footer.getBoundingClientRect().top`) et sa visibilité calculée sont lues à environ **9 s et 13 s**. Les états et relances ont été lus dans le navigateur, sans manipulation de classes ou de contenu pour fabriquer le résultat.
- **Contrôle du moment réel de réponse :** pour les huit cas à 375 et 1440 px, le serveur local a horodaté séparément la requête JSON et l'envoi de sa réponse. Les premiers relevés ont lieu **9,15 à 9,31 s après la requête, avant l'envoi à 10,00 s** ; les seconds **13,25 à 13,41 s après la requête, après l'envoi**. Exemple catalogue 375 px : requête `1793118763881`, pied à **1 963 px** à `1793118773107`, réponse à `1793118773893`, pied encore à **1 963 px** à `1793118777231` (horodatages Unix en millisecondes). La même relation avant/après est confirmée dans le journal pour fiche, panier et commande à ces deux largeurs. À 320 et 768 px, la stabilité 9→13 s est mesurée dans le navigateur avec le même retard configuré, sans corrélation individuelle au journal du serveur.

### Pied à 9 s → 13 s, en pixels de viewport

| Page | 320×568 | 375×667 | 768×1024 | 1440×900 |
| --- | ---: | ---: | ---: | ---: |
| Catalogue | **2 078 → 2 078** | **1 963 → 1 963** | **1 502 → 1 502** | **1 596 → 1 596** |
| Fiche `sup-03` | **854 → 854** | **797 → 797** | **686 → 686** | **735 → 735** |
| Panier rempli | **909 → 909** | **827 → 827** | **684 → 684** | **773 → 773** |
| Commande remplie | **925 → 925** | **821 → 821** | **684 → 684** | **739 → 739** |

Aux **seize couples page/largeur**, le pied est déjà `visible` et le marqueur `data-page-lent` ou `data-fiche-lent` est présent à 9 s ; ces états et les positions restent identiques à 13 s. Sur catalogue, aucune carte interactive ne surgit après la réponse tardive : la liste textuelle et la relance volontaire demeurent. Sur panier et commande, ni total ni validation tardive ne remplacent le message d'attente ; la fiche garde son repli stable déjà acquis au SHA précédent. La hausse mesurée sur `bb2dec53` (+11 624 px sur catalogue, +804 px sur panier et +805 px sur commande à 375 px) est donc **absente dans les mêmes scénarios** sur `33b1005`. Les horodatages ci-dessus prouvent directement le passage de la réponse JSON entre les deux relevés pour les huit couples à 375/1440 px ; les autres largeurs confirment la stabilité de mise en page sans cette preuve temporelle supplémentaire.

### « Réessayer » et statut

- À **375 et 1440 px**, après chacun des quatre états lents, le lien **« Réessayer » a été cliqué réellement** ; le serveur répondait alors immédiatement au JSON. Le catalogue est revenu à **20 liens de fiche**, la fiche `sup-03` à sa référence, le panier à `LP-SUP-03-04` et **169,00 €**, et la commande à la même référence, son bouton de fin de simulation et un total Standard de **173,90 €** pour une quantité 1. Aucun de ces écrans n'a conservé le marqueur d'attente lente après relance. À 320 et 768 px, la stabilité 9→13 s est vérifiée mais le clic de relance n'a pas été répété.
- **LP-QA-03 / P2 : CLOS localement pour le remplacement tardif et le déplacement du pied**, sur `33b1005`, selon le critère de stabilité ci-dessus et avec relance fonctionnelle dans les deux formats extrêmes du premier contrôle. Le code de réduction du mouvement ne change pas la logique d'attente du JSON, mais le navigateur de cette session n'offre toujours pas d'émulation fidèle de `prefers-reduced-motion: reduce` : aucun passage en mouvement réduit n'est revendiqué. Le zoom navigateur natif 200 % et la recette hébergée n'ont pas été refaits. **PUB-11-01 reste OUVERT** jusqu'aux vraies réponses 404/MIME d'un artefact précis, après autorisation distincte ; aucun Cloudflare n'a été touché.

---

## Recette indépendante de la bêta locale — source `bb2dec53` — 27 octobre 2026

**Verdict : défavorable pour ce candidat exact.** Le parcours nominal, les données et les sept pages restent utilisables dans les scénarios joués, mais **LP-QA-03 (majeur)** est reproduit : avec le JSON retardé de 10 s, le catalogue, le panier et la commande rendent leur pied de page visible vers 8 s, puis le repoussent brutalement quand les données arrivent. **LP-QA-01 est clos sur cette source locale** pour la fiche ; **LP-QA-02 est clos sur l'artefact local** par la notice publique liée. Ces clôtures ne valent pas recette hébergée. Le gate **PUB-11-01 (vraies 404/MIME sur le Worker)** demeure ouvert ; aucune action Cloudflare n'a été effectuée.

### Cible et méthode

- Source figée et réellement ouverte : `bb2dec53ffc2256bf480e28ff8bc870b92880de1`, obtenue depuis `origin/main`, dans un worktree QA propre. Assemblage indépendant `node scripts/assemble-site.mjs boutique-setup --environment production` sous **Node 22.23.2** : **86 fichiers, 1 146 529 octets** dans `sites/boutique-setup/dist/`. Le serveur de recette temporaire servait exclusivement cette sortie sur `127.0.0.1`, avec des ports isolés pour le JSON retardé de 10 000 ms, le JSON en erreur, les scripts bloqués et les images absentes ou retardées de 3 000 ms. Les mesures portent sur le navigateur local, pas sur l'URL publique.
- Navigateur intégré Chromium : interactions réelles (clic, saisie, Tab, Entrée, flèche), lecture de `document.activeElement`, des dimensions et de la visibilité calculées. Largeurs CSS **320×568, 375×667, 768×1024, 1440×900**. Le navigateur ne permettait pas de régler le zoom natif ni d'émuler la préférence de mouvement réduit ; le contrôle à **720×450** n'est qu'une approximation de l'espace CSS d'une fenêtre 1440 px zoomée à 200 %. Les scripts bloqués simulent leur indisponibilité, sans prétendre constituer une désactivation native de JavaScript.
- Le lancement de `node --test sites/boutique-setup/tests/*.test.mjs` donne **125 réussites, 0 échec, 3 tests ignorés** ; ces tests de l'Implémentation complètent les contrôles indépendants ci-dessous, sans s'y substituer. La suite de l'assembleur `node scripts/verif-assemblage.mjs` donne **89 réussites et 8 échecs** sous Windows : sept scénarios de liens symboliques refusés par le système et un scénario de concurrence. Les contrôles PUB-11 locaux de correspondance des types des URL attendues passent, mais la suite globale n'est donc pas déclarée verte. Ces huit échecs correspondent à la limite Windows déjà documentée ; ils ne prouvent ni ne réfutent le comportement du Worker.
- Pendant la recette, `origin/main` a avancé vers `33b1005` (correctif des attentes) puis `523d4b0` (revue UI/UX). **Ces commits postérieurs n'ont pas été audités dans ce verdict** : toutes les observations de rendu et de retard ci-dessous concernent `bb2dec53` et sa sortie assemblée.

### Sept pages, données et parcours

- Accueil, catalogue, fiche valide `sup-03`, panier, commande simulée, confirmation et 404 directe ont été ouverts aux quatre largeurs. La mention « Boutique fictive — aucun achat possible. », les trois liens permanents « Accueil / Catalogue / Panier », un H1 propre à chaque écran et les retours demeurent présents. `documentElement.scrollWidth` reste inférieur ou égal à `innerWidth` dans ces observations ; aucune image cassée en régime nominal. Les captures inspectées à 320 px (fiche, carte du catalogue) et 1440 px (accueil, catalogue) ne montrent pas de texte ou de contrôle tronqué. Les sept écrans contrôlés aussi à 720×450 n'ont pas de débordement horizontal ; cela ne clôt **pas** le zoom natif 200 %.
- Lecture indépendante de `data/catalogue.json` : **20 modèles, 80 SKU uniques**, quatre familles de cinq modèles et vingt références chacune, quatre variantes par modèle. Contrôles ponctuels des prix : `LP-SUP-03-04` **169 €**, `LP-TAP-03-03` **84 €**, `LP-RAN-05-03` **111 €**. Dans le navigateur, le catalogue rend **20 images et 20 liens de fiche** ; une recherche sans résultat annonce « 0 modèle sur 20 » et le bouton d'effacement restaure les vingt cartes.
- Parcours réellement joué à 375 px : accueil → catalogue → fiche `sup-03` → variante 04 → panier → quantité 2 → commande → livraison Express → fin de démonstration. La référence `LP-SUP-03-04` et le prix unitaire **169 €** restent cohérents ; produits **338,00 €**, livraison Express **9,90 €**, total **347,90 €** sur la confirmation. La quantité `0` est refusée avec explication et la quantité enregistrée `2` est conservée. La confirmation dit explicitement qu'aucune commande ni aucun paiement n'a eu lieu.
- Premier Tab sur l'accueil : « Aller au contenu », contour calculé bleu solide **3 px** et décalage **3 px** ; Entrée place réellement le focus sur `main#contenu`. Sur la fiche, la tabulation atteint les variantes dans l'ordre ; flèche droite sélectionne `variante-02`, met à jour le SKU affiché, puis Tab atteint « Ajouter au panier ». Les couples de couleurs relevés donnent **15,11:1** sur la barre de fiction, **15,99:1** pour l'encre principale sur fond clair et **7,65:1** pour la légende secondaire sur fond clair. Échantillon ciblé, pas de certification RGAA/WCAG.
- Scripts bloqués : les sept pages gardent navigation, pied, mention de fiction et absence de débordement à 375 px ; le catalogue présente la liste textuelle des vingt modèles, et panier/commande/confirmation expliquent que la simulation n'est pas utilisable. JSON en erreur avec panier non vide : aucun total ni bouton de finalisation, message explicite et données conservées. Image bloquée : l'accueil conserve son cadre, son alt et son CTA ; la fiche dit « Visuel indisponible » tout en gardant choix et prix. Image de l'accueil retardée de 3 s à 375 px : cadre **328×246 px** et hauteur de document **2 803 px** identiques avant et après son chargement. Aucune erreur de console n'a été relevée dans la session nominale échantillonnée ; les erreurs des pannes injectées sont attendues.
- **LP-QA-02, clos localement :** `assets/produits/NOTICE.md` figure dans le manifeste et dans `dist/`, s'ouvre depuis le lien « Provenance et limites des visuels générés » du pied et décrit les vingt illustrations et les variantes non représentées. SHA-256 de la notice assemblée : `0F5CC747269853FD350DA3D5012F30FF46BD809F7F55B899242BB9467840E3E9`. L'accessibilité et le type de cette notice sur un futur Worker restent à contrôler après dépôt autorisé.

### JSON retardé de 10 s : mesures déterminantes

Protocole : requête de `data/catalogue.json` seule retardée de **10 000 ms** par le serveur local ; pages et autres ressources servies immédiatement. Pour panier et commande, une variante `LP-SUP-03-04` avait été ajoutée par clic réel avant le retard. Position verticale du début du pied (`footer.getBoundingClientRect().top`), sans défilement, relevée vers **8,5 s** (pied déjà `visible`) puis après arrivée du JSON, vers **12 s** :

| Page | 375 px, avant → après | 1440 px, avant → après | État |
| --- | ---: | ---: | --- |
| Catalogue | **1 664 → 13 288 px** (+11 624) | **1 398 → 3 932 px** (+2 534) | **LP-QA-03 ouvert** |
| Fiche `sup-03` | **797 → 797 px** | **735 → 735 px** | **LP-QA-01 clos localement** |
| Panier rempli | **579 → 1 383 px** (+804) | **601 → 1 035 px** (+434) | **LP-QA-03 ouvert** |
| Commande remplie | **573 → 1 378 px** (+805) | **566 → 1 093 px** (+527) | **LP-QA-03 ouvert** |

Sur la **fiche**, à 8 s, un message définitif « catalogue trop lent » et une relance volontaire remplacent l'attente ; quand le JSON arrive ensuite, la fiche ne surgit pas et le pied ne bouge pas. Sur les **trois autres pages**, la classe d'attente est levée à 8 s alors que le JSON reste en cours. Le pied devient lisible, puis les cartes ou le récapitulatif sont insérés et le déplacent. Ce résultat confirme la contre-revue par une panne réseau reproduite dans un navigateur, sur deux largeurs, et non par une simple lecture du code.

### Anomalie ouverte et gate de publication

**LP-QA-03 — majeur — contenu tardif après repli visible sur catalogue, panier et commande.** Reproduction : charger l'une de ces pages avec un JSON retardé de 10 s ; pour panier/commande, ajouter d'abord un article ; attendre que le pied soit rendu visible vers 8 s, puis observer l'arrivée des données. Impact : un lecteur qui a commencé à lire ou atteindre les retours et le pied voit la page s'allonger après coup et perd son repère. Le très grand ajout de cartes sur le catalogue accentue le défaut. Critère de clôture : après qu'un état de secours et ses retours sont devenus visibles, aucune arrivée tardive du JSON ne doit les remplacer ou déplacer ; offrir une relance volontaire, puis revérifier aux quatre largeurs, avec mouvement normal et réduit. Le correctif postérieur `33b1005` paraît viser ce point par son intitulé, **sans résultat QA attribué à ce commit**.

**PUB-11-01 — ouvert comme gate hébergée.** Localement, les sept HTML portent `noindex, follow` ; `_headers` contient la règle globale `X-Robots-Tag: noindex, follow`, la notice exacte en `text/plain; charset=utf-8`, et des règles MIME explicites pour les pages et ressources attendues. Le SHA-256 du `404.html` assemblé est `D8A67A3CA5FB77DA5A62E10B7099C2CC44E2540D23FE1685D4EA9E62DE068EB7`. Cela ne prouve pas les **vraies 404** du Worker : aucun dépôt, GET public, contrôle de cache ou comparaison d'octets hébergés n'a eu lieu. Avant publication, exiger un artefact exact autorisé, puis statut 404 réel, corps personnalisé, un seul `Content-Type: text/html`, absence de téléchargement et retours fonctionnels sur chemins absents simples, imbriqués et sous CSS/JS/médias, ainsi que types des ressources, `noindex` et concordance octet à octet.

### Ce qui n'a pas été vérifié, ou seulement partiellement

- Pas de Worker ni de Dashboard Cloudflare, pas de navigateur Safari/Firefox, téléphone physique ou lecteur d'écran réel ; aucune publication ni comparaison avec le site public.
- Pas de **zoom navigateur natif 200 %** ni de contexte navigateur émulant réellement `prefers-reduced-motion: reduce`. Le CSS possède une règle de réduction et le script d'apparition la consulte ; leur rendu dans ce mode reste à vérifier. Les mesures 720×450 et les scripts bloqués sont des substituts explicitement distincts.
- Pas de rejeu des 80 SKU chacun jusqu'à la confirmation, ni de toutes les combinaisons de filtres. Pas de mesure LCP/CLS ou de poids réseau transféré avec cache contrôlé, ni de comparaison avant/après exhaustive. Les dimensions du pied ci-dessus sont des positions réelles, **pas** des scores CLS ou Lighthouse.
- Le serveur QA fabrique lui-même sa réponse locale 404 et ses en-têtes : ses résultats ne sont pas une preuve des MIME/404 du Worker. La suite d'assemblage reste en échec global sous Windows, comme détaillé plus haut. L'état de `origin/main` après `bb2dec53` n'entre pas dans ce verdict.

---

## Bilan QA et GET publics ciblés — 19 octobre 2026

**Verdict borné : pages et ressources échantillonnées accessibles avec des types cohérents ; l'accueil public correspond à l'ancien accueil de `a03b365`. LP-QA-02 reste ouvert, son URL de notice répond encore 404 ; LP-QA-01 reste ouvert, non retesté.** Aucune nouvelle recette navigateur ni validation du candidat MIME n'est prononcée.

### Version, méthode et traçabilité

- URL : `https://ligne-posee.costa-simon30.workers.dev`. GET indépendants le **19 octobre, 05 h 52–05 h 54 Europe/Paris** (UTC+02) ; première série horodatée `2026-10-19T03:52:44.9586380+00:00`, complément terminé à `03:53:22.9519337+00:00`.
- PowerShell / `System.Net.Http.HttpClient`, GET HTTPS avec validation TLS normale. Corps conservés en mémoire ; SHA-256 calculé par `SHA256.HashData` sur les octets reçus avant décodage UTF-8. Première série avec suivi des redirections, complément sans suivi. Aucun fichier de preuve créé, aucun assemblage ni suite de tests exécuté.
- Le premier essai a échoué en DNS dans le bac à sable ; l'outil web était inaccessible. **Accès réseau hors bac à sable autorisé, limite levée et réponses obtenues** : l'échec initial n'est pas le verdict final et ne démontre aucune panne du site.
- Simon rapporte une restauration vers **cca19c6e** après l'incident du 18 octobre et le retrait de versions dont b7291ef2. Aucun identifiant de Dashboard n'a été inspecté par QA. L'accueil reçu fait **4 171 octets**, SHA-256 `9a2d643f57fed31b4d925d4ee835a227286fdb093ce40d2f97a523702574eb52`, identique aux octets HTML de `a03b365` lus depuis Git ; le nouvel accueil « Le bureau prend forme » de `7e4032b` est absent. Cela concorde avec le relevé de restauration, sans identifier la version Cloudflare ni l'artefact complet.
- `/` et `/?qa-bilan=20261019` servent le même hash. Le complément demande `Cache-Control: no-cache`, mais reçoit `CF-Cache-Status: HIT` : aucun cache CDN froid revendiqué.
- Le candidat `f66274fa0c9915846722824421284716358a8e1a`, contenant le nouvel accueil et les règles MIME, est rapporté non déployé : **84 fichiers, 1 122 438 octets**, agrégat `9895d746ffba78768d4eb281868e9938772bcc930e8e5a666d9381ce90a0bff5`. Cet agrégat n'a pas été recalculé par QA et n'est pas attribué à la publication actuelle.

### Chemins réellement demandés et résultats

Toutes les réponses contrôlées de cette série portent `X-Robots-Tag: noindex, follow`. Les pages HTML finales et les 404 portent aussi la meta `noindex, follow`.

| Chemin GET | Résultat observé |
| --- | --- |
| `/`, `/?qa-bilan=20261019`, `/catalogue`, `/panier`, `/commande`, `/confirmation` | 200 ; `text/html` |
| `/produit.html?modele=sup-03` | 307 vers `/produit?modele=sup-03`, puis 200 `text/html` ; paramètre conservé. Redirection sans suivi : corps vide, aucun Content-Type |
| `/css/style.css` | 200 ; `text/css` |
| `/js/page-produit.js` | 200 ; `text/javascript` |
| `/data/catalogue.json` | 200 ; `application/json` |
| `/robots.txt` | 200 ; `text/plain` ; corps `User-agent: *` puis `Allow: /` |
| `/inexistant-qa-bilan/niveau` | **404 réelle** ; `text/html` ; titre « Page introuvable — Ligne Posée (démonstration) » |
| `/NOTICE-VISUELS.md`, `/publication.json`, `/_headers` | 404 ; même corps HTML que la 404 imbriquée |

Empreintes complémentaires des corps reçus :

| Ressource | Octets | SHA-256 |
| --- | ---: | --- |
| `/catalogue` | 6 506 | `55042230f5586c792e9128bb056198a487951dc6bc4da5b6d328da926815a277` |
| Fiche après redirection | 3 288 | `a64e2cf4b481bd994317e0615336b49cf4407724354128411fe90b86352d6638` |
| `/css/style.css` | 18 417 | `4f5a6a2d5bb26a6f20e153d18fe9ec8c65929b47d27ace2efddfb2890a3c3bae` |
| `/js/page-produit.js` | 10 639 | `0ece8bdce58a252fe28b361d07fade2041cd3c0c6a6eaedc357bc7fd0cd0cece` |
| `/data/catalogue.json` | 13 754 | `036969a50f0acd7e668036aaf01f7f276f97bf6eb837c4a6108f1cba0a081d8a` |
| 404 imbriquée / notice absente | 1 846 | `85213a71d35fdef3eca7851defe488971e28e8450e32cdce7223a3742032b8e8` |

### Clôtures conservées, réserves et suite nécessaire

- **Acquis historiques :** lots BQ-01 à BQ-04 et L2-01 à L2-03 clos dans leurs périmètres ; recette nominale hébergée du 12 octobre sur `a03b365` favorable avec réserves, 20 modèles/80 variantes et parcours panier/livraison/confirmation vérifiés. Le zoom natif avait été testé sur une fenêtre desktop (1680 vers 840 px CSS), pas sur quatre appareils. Aucun de ces parcours n'est déclaré rejoué aujourd'hui.
- **LP-QA-01, majeur : ouvert, non retesté.** La preuve historique du JSON retardé de 10 s et des déplacements de 537 à 937 px reste applicable à son périmètre ; pas de nouvelle injection de panne. La tolérance pour la démo provisoire ne clôt pas ce point.
- **LP-QA-02, mineur : ouvert.** Le GET indépendant du 19 octobre confirme que `/NOTICE-VISUELS.md` répond 404. L'absence de notice publique reste au suivi ; pas de nouvel inventaire exhaustif ni inspection des liens de l'interface pour cette passe.
- **Avant un verdict final :** correction ou arbitrage explicite de LP-QA-01, et notice publique adaptée pour LP-QA-02, selon les décisions de DIRECTION. Ne pas rouvrir les lots techniques clos pour ces seuls constats hérités.
- Le Reviewer a établi **PUB-11-01, P2**, sur les URL absentes du candidat MIME (`CODE-REVIEW-portfolio.md`, bilan du 19 octobre, et `CODE-REVIEW-boutique-setup.md`). Cette preuve locale est attribuée au Reviewer, non à QA. Après correction et dépôt autorisé d'un artefact identifié : contrôler notamment `/css/inexistant.html`, `/js/inexistant.html`, `/assets/produits/inexistant.html`, `/css/inexistant.css`, ainsi que les vrais replis simples/imbriqués, les types des ressources et les octets servis. Ces chemins supplémentaires n'ont pas été demandés par QA aujourd'hui.
- Puis recette navigateur bornée au nouvel accueil/en-tête s'il est publié : quatre formats, zoom natif, image et replis, navigation/focus, accès catalogue et un parcours jusqu'à confirmation, console. Le GET de l'ancien accueil ne valide pas le nouveau rendu.

### Ce qui n'a pas été vérifié

Aucune interaction navigateur, console, responsive, zoom, image décodée ou mesure de performance nouvelle ; aucun rejeu des 80 variantes ni des pannes de stockage/réseau. Pas de comparaison complète des 83 fichiers publics ni d'identification Cloudflare. Les réponses correctes échantillonnées ne certifient pas le déploiement du correctif MIME. Aucun code, réglage ou déploiement effectué ; seuls les rapports QA sont modifiés dans le créneau documentaire.

---

## Verdict sur la version publiée — 12 octobre 2026

**Recette nominale favorable avec réserves pour la démo provisoire publiée. Aucun défaut bloquant du parcours nominal reproduit.** Le catalogue, les 80 références sélectionnables, le panier, les deux livraisons fictives et la confirmation unique passent dans les scénarios ci-dessous. Deux constats restent ouverts : **LP-QA-01, majeur, déjà connu** (fiche avec JSON retardé de 10 s) et **LP-QA-02, mineur** (notice détaillée des visuels non publiée). Ce résultat ne valide pas la direction artistique encore provisoire et ne constitue aucune autorisation de republication ou de mise en avant finale.

### Cible, date et correspondance effectivement vérifiée

- URL : https://ligne-posee.costa-simon30.workers.dev/ ; contrôles du **12 octobre 2026, environ 19 h 32–19 h 45, Europe/Paris**.
- Source auditée : **a03b365d34d61f8a56febea05af8d26f0f756a7e**, extraite dans une copie indépendante. Aucune différence sous `sites/boutique-setup/` entre cette copie et le SHA ; le main documentaire **fa9c06fc59c9ffe0fe50100bda5bd2761360ff94** ne diffère de cette source que dans `docs/DIRECTION.md`.
- Lectures : conventions actuelles, brief QA § 4, décisions des lots 1/2 et visuels/publication de Ligne Posée dans DIRECTION, contrats utiles des §§ 5–6 d'ARCHITECTURE. Les anciennes propositions architecturales sont subordonnées aux décisions produit plus récentes. Aucun rapport de l'Implémentation n'a servi de preuve de passage.
- Assemblage indépendant : `node scripts/assemble-site.mjs boutique-setup --environment production`, **Node 22.23.2**. Résultat : **84 fichiers, 1 120 258 octets**, empreinte agrégée **a16eb092e62207a6d1ffc51c317c28e8eaed7dd4f819dfbdc796a5da8c7ff631**, méthode annoncée `find . -type f | LC_ALL=C sort | xargs shasum -a 256 | shasum -a 256`. Un premier assemblage sous Node 24.21.0 avait donné la même empreinte ; le résultat retenu est celui réassemblé sous la version prescrite.
- Comparaison complète avec le dossier local destiné au dépôt : **84 chemins identiques, mêmes octets, aucun fichier supplémentaire**.
- Vérification HTTP indépendante de chaque chemin : les **83 fichiers publics récupérables**, après redirection normale des HTML, sont **identiques octet pour octet** à l'assemblage. `_headers`, 84e fichier, répond 404 comme prévu pour une configuration non consultable ; son contenu n'est pas récupérable depuis l'URL, mais les en-têtes observés portent bien `X-Robots-Tag: noindex, follow`.
- Version Cloudflare **cca19c6e : déclarée**, non relue dans le Dashboard par QA. L'identité des contenus publics est prouvée par leurs SHA-256 ; cela ne prouve pas indépendamment cet identifiant de gestion ni une absence absolue de tout chemin public non inventorié.

## Méthode et preuves

Chrome/Chromium **154**, contextes séparés, viewport CSS mesuré, clics, taps émulés, touches Tab/Entrée/flèches et lecture de `document.activeElement`. Les scénarios nominaux sont exécutés sur **l'URL HTTPS publique**, pas sur un serveur local. L'assemblage et la comparaison de paquet sont locaux. Les pannes sont injectées dans des contextes de navigateur QA isolés : interception des requêtes, fixtures de sessionStorage et refus contrôlé de lecture/écriture ; elles ne modifient ni le serveur ni les fichiers du site.

Preuves locales non versionnées : `/private/tmp/ligne-posee-qa-qYc3XN/`, dont `http-results.json`, `browser-results.jsonl`, scripts de mesure indépendants, 35 captures de la matrice et `contact-20-modeles.png`. Les résultats utiles sont transcrits ci-dessous pour rester lisibles lorsque les fichiers temporaires auront disparu. Seul ce rapport est ajouté au dépôt.

## Fonctionnel — testé et passé

### Catalogue, recherche, URL et fiches

- Inventaire indépendant : **20 modèles, 80 SKU uniques, 5 modèles et 20 SKU par famille** SUP/TAP/LUM/RAN ; quatre variantes par modèle. Les 80 prix ont été comparés aux bases et suppléments fixés dans le lot 1, sans écart.
- Catalogue public : **20 cartes, 20 images et 20 liens de fiche**, sans duplication. Recherche `  ECRAN   ` : **3 modèles** ; rechargement conserve les résultats. Supports : 5 modèles ; Supports + univers Signature OU Industriel : 3 ; ajout du plafond 50 € : **2**. Recherche sans résultat, effacement et restauration des 20 modèles passent.
- Les quatre tris ont été actionnés et leurs listes relevées : ordre éditorial, prix croissant/décroissant, nom. Les égalités de prix restent ordonnées par ID. Retour navigateur restaure l'étape de filtrage précédente. Paramètres de famille/univers/tri inconnus : avis visible, valeurs ignorées et résultats correspondant aux contrôles affichés.
- **20 fiches directes et 80 sélections réelles de radio** : SKU et prix affichés conformes à la référence choisie ; image du bon modèle chargée sur chacune. Exemples : LP-SUP-03-04 = 169 €, LP-TAP-03-03 = 84 €, LP-RAN-05-03 = 111 €.
- Rechargement de Graphite conserve LP-SUP-03-02 / 159 € ; départ vers le catalogue puis Retour conserve LP-SUP-03-04 / 169 €. Modèle inconnu, SKU inconnu et variante 99 donnent une explication sans ajout possible ni référence substituée silencieusement.

### Panier, livraison, simulation

Parcours rejoué à **320, 375, 768 et 1440 px** :

1. Ajouter LP-SUP-03-04 deux fois puis LP-TAP-03-03 : **deux lignes**, quantités 2 et 1, total produits **422,00 €**.
2. Quantités **1 et 99 admises** ; **0, 100, 1.5 et champ vide refusés avec message**, quantité enregistrée conservée. Rechargement conserve le panier. Le contrôle number empêche la saisie libre de texte ; ce test ne prétend pas avoir saisi une chaîne alphabetique dans un champ qui la refuse.
3. Standard : **4,90 €**, total **426,90 €** ; Express : **9,90 €**, total **431,90 €**, différence **5,00 €**. Modifier ensuite le panier et revenir au récapitulatif recalcule les produits et remet Standard par défaut : 3 × 169 € + 4,90 € = **511,90 €**.
4. Double activation de « Terminer la simulation » : une seule capture, panier vidé, mêmes SKU/finition/prix dans le récapitulatif. Recharger conserve la capture ; Retour sur commande présente le panier vide sans nouvelle validation possible. Arrivée directe en session neuve : « Aucune simulation terminée dans cet onglet ».
5. Retrait d'une ligne, panier vide, vidage annulé puis confirmé, réparation d'un panier illisible et retrait des lignes invalides passent. Une clé QA indépendante `qa-sentinel` est conservée : les actions n'ont pas effacé les autres données du contexte.

Mention de démonstration présente sur les sept pages ; récapitulatif et confirmation disent qu'aucune commande n'est envoyée et aucun paiement effectué. Aucun champ de nom/adresse/e-mail/téléphone/paiement, aucune requête non-GET pendant les parcours, aucun cookie observé ; une seule clé propre au site, `lignePosee.v2.etat`, dans les sessions nominales. Cela porte sur les comportements observés, pas sur les journaux de l'hébergeur.

## Résilience — résultats observés

| Scénario injecté | Résultat |
| --- | --- |
| JavaScript réellement désactivé | Sept pages × quatre largeurs : navigation et footer disponibles, 0 px de débordement ; catalogue statique des 20 noms, actions commerciales indisponibles, aucune réussite affichée. |
| Modules de page bloqués, JS global actif | Catalogue de repli et pages commerciales explicatives ; fiche indisponible, retours/footer disponibles. Fiche valide et invalide également rejouées avec mouvement réduit à 375 px. |
| Catalogue JSON en erreur réseau, mal typé (`modeles:null` puis `null`) | Liste de repli et explication ; sans catalogue fiable, pas de fiche/ajout ni de total/validation. Également testé avec un panier non vide. |
| sessionStorage refusé | Catalogue consultable ; ajout désactivé ; panier/commande indisponibles avec explication, pas de confirmation. |
| JSON de stockage illisible, quantité 100, SKU disparu/inconnu | Avis explicite, pas de total fiable ni de bouton de validation ; réparation/repartir d'un panier vide fonctionne sans toucher la clé témoin. |
| setItem refusé lors de la finalisation | Reste sur commande, erreur visible, panier inchangé, aucun succès. Retirer la panne et retenter produit une seule confirmation. |
| Images bloquées | « Visuel indisponible » sur catalogue et fiche, texte/actions restent utilisables. |
| Image retardée de 3 s | À 320 et 1440 px, cadre avant/après inchangé : respectivement 288×288 et 500×500 px, même position ; CLS global environ 0,0043 / 0,0027. |
| JSON retardé de 10 s | **En défaut : LP-QA-01**, mouvement connu reproduit aux quatre largeurs, avec mouvement normal et réduit. |

Le retard du module de fiche de 20 s n'a pas été rejoué dans cette recette ; les scénarios historiques BQ-04 clos ne sont pas déclarés revérifiés par substitution. Les erreurs console/réseau attendues dues aux pannes injectées ne sont pas classées comme erreurs spontanées de l'URL.

## Responsive et accessibilité

- **35 observations nominales** : sept pages à **320×568, 375×667, 768×1024, 1440×900**, plus **1920×1080**. Page panier/récapitulatif avec deux lignes en fixture ; fiche valide longue ; confirmation sans capture dans la matrice et avec capture dans les parcours. **0 px de débordement horizontal** dans les 35 cas ; pas de champ essentiel sans étiquette ni erreur console/réseau nominale.
- **Lien d'évitement** : premier Tab sur les sept pages aux cinq formats, Entrée transfère le focus réel à `main#contenu`. Contrôle complémentaire au premier plan : anneau bleu **3 px**, lien visible Y=8–57,6 px, focus réel au main après Entrée.
- **Parcours complet au clavier aux quatre largeurs** : Tab jusqu'au groupe de variantes, flèches 04→03→04, ajout par Entrée, quantité, lien panier/récapitulatif, livraison par flèche et fin de simulation par Entrée. Aucun piège reproduit.
- Retours d'ajout, quantité et livraison présents dans les zones d'annonce : notamment « Quantité mise à jour … 2 … 338,00 € » et « Livraison Express … 347,90 € ». Rôles status/aria-live et labels/radios/fieldset visibles contrôlés. L'écoute effective dans un lecteur d'écran n'a pas été testée.
- **Toucher émulé** : variantes → ajout → panier → livraison Express → confirmation à 320/375 px, total 178,90 € pour un SKU à 169 €. Ce ne sont pas des essais sur téléphone physique.
- Cibles essentielles échantillonnées : labels de variantes et bouton d'ajout **44 px de haut**, cases d'univers et bouton d'effacement également mesurés ; liens longs et cartes restent lisibles.
- Contrastes calculés sur couleurs réellement rendues des textes, aides, légendes et boutons de catalogue/fiche : **7,65:1 à 16,56:1** ; avis de fiction 15,11:1. Aucun défaut de contraste textuel dans cet échantillon. Cela n'est pas une certification WCAG/RGAA exhaustive.

### Zoom navigateur natif 200 % — effectivement testé

Chrome au premier plan, menu natif : **100 % → 200 % affiché par Chrome**, DPR **2 → 4**, fenêtre inchangée ; viewport CSS **1680 → 840 px** (hauteur observée environ 388 px avec les barres du navigateur). Ce test n'utilise pas un viewport émulé pour prétendre au zoom.

Accueil, catalogue, fiche, panier, récapitulatif, confirmation et vraie 404 imbriquée : **0 px de débordement**. Clics au premier plan : ajout du SKU à 169 €, quantité 2, récapitulatif Standard puis Express, fin de simulation **347,90 €**, retour depuis la 404 vers le catalogue. Contenus et actions restent atteignables. Zoom ensuite remis à 100 %, DPR 2 et largeur 1680 confirmés. Les quatre formats physiques distincts au zoom 200 % ne sont pas couverts par cette seule fenêtre desktop.

## Visuels et performance

- Contact-sheet des 20 modèles inspectée : les catégories d'objets correspondent aux modèles ; les 20 liens de fiche affichent le fichier attendu. Les images ne sont pas présentées comme une preuve des quatre variantes ; légendes « illustration générée / variantes non représentées » et alt décrivant l'objet vérifiés.
- Défilement du catalogue au clavier/molette navigateur : les **20 images** finissent chargées, dont les 14 dernières en lazy ; images carrées, tailles réservées. La mention d'illustration reste lisible à 320 px. Limite de la notice détaillée : LP-QA-02.
- Échantillon à **375×667, DPR 1**, contextes neufs/cache navigateur vide, HTTPS réel, **sans bridage CPU/réseau**, une lecture par page, observation environ 1,8 s après le chargement. D'autres contrôles QA tournaient sur le Mac : ce ne sont pas des mesures terrain ni un score Lighthouse.
  - Catalogue : **LCP 212 ms, CLS 0**, 13 entrées Resource Timing, somme transferSize **51 467 octets**, hors document HTML ; seules les six premières images chargées dans cette observation.
  - Fiche sup-03 : **LCP 284 ms, CLS 0,00454**, 11 entrées, **45 148 octets**, hors HTML ; favicon demandé deux fois dans ce passage.
- Ces résultats passent les cibles locales instrumentées, sans garantir le résultat sous réseau mobile lent. Polices système dans cette version : aucune police distante observée. Aucun runtime, image ou catalogue tiers nécessaire au parcours.

## Hébergement et SEO — HTTP réellement vérifié

- HTTPS accessible avec validation TLS standard des clients ; sept pages directes récupérées, MIME HTML. `.html` et slash final → **307** vers chemin sans extension, puis **200**, sans boucle ; paramètres de fiche conservés. Les ancres de contenu et liens de retour fonctionnent dans le navigateur.
- Vraies 404 sur `/inexistant-qa` et `/inexistant-qa/niveau` : **HTTP 404**, page personnalisée. Retour vers catalogue réellement cliqué depuis le chemin imbriqué.
- `robots.txt` : **200**, `User-agent: * / Allow: /`. Métas de toutes les pages de la matrice : **noindex, follow**. Tous les fichiers de la comparaison HTTP, ainsi que les erreurs/redirections contrôlées, servent **X-Robots-Tag: noindex, follow**.
- MIME observés cohérents : text/html, text/css, text/javascript, application/json, image/webp, image/svg+xml, text/plain.
- Cibles internes répondant toutes 404 : `/publication.json`, `/_headers`, `/docs/`, `/docs/DIRECTION.md`, `/sources/`, `/tests/catalogue.test.mjs`, `/CLAUDE.md`, `/.git/config`, `/sites/coiffeur-mixte/index.html`. Ce contrôle ciblé ne vaut pas inventaire exhaustif de tous les chemins possibles.
- Titres et descriptions propres aux pages, français déclaré, H1 et structure de titres des écrans contrôlés ; aucun besoin de balises d'offres marchandes ajouté à cette boutique fictive. L'absence de fichier public de notice est consignée ci-dessous.

## Anomalies ouvertes et recommandations

### LP-QA-01 — majeur — fiche : saut de contenu après un JSON très lent (déjà connu)

**Statut : reproduit, suivi antérieur maintenu ; aucune régression nouvelle alléguée.** Réserve mentionnée dans DIRECTION à la clôture du lot 1 puis aux publications provisoires.

**Reproduction :** contexte neuf, ouvrir `/produit?modele=sup-03`, module autorisé, retarder uniquement `data/catalogue.json` de **10 000 ms**. Relever le footer à 8,5 s puis après rendu de la fiche ; recommencer avec mouvement réduit.

| Viewport | Footer avant → après, Y viewport sans scroll | Déplacement | CLS normal/réduit |
| --- | --- | ---: | ---: |
| 320×568 | 742 → 1679 px | +937 px | 0,00348 |
| 375×667 | 652 → 1582 px | +930 px | 0,00454 |
| 768×1024 | 533 → 1070 px | +537 px | 0,00441 |
| 1440×900 | 517 → 1054 px | +537 px | 0,00267 |

**Impact :** à 375/768/1440 px, le pied déjà dans la zone de lecture change fortement de position ; à 320 px, il est devenu accessible par défilement avant de se déplacer. Le faible CLS ne prouve pas la stabilité des éléments déjà révélés. Pas de fausse commande ou perte de panier constatée.

**Recommandation :** définir un état d'attente/d'échec stable pour les données très lentes, puis éviter le remplacement tardif automatique d'un état déjà lisible ; conserver les sorties de navigation et offrir une relance volontaire. Le choix interne revient à l'Implémentation. Ce point reste non bloquant pour le maintien de la publication provisoire déjà autorisée et suivie dans DIRECTION ; il exige correction ou réserve explicitement acceptée pour un verdict final sans réserve.

### LP-QA-02 — mineur — notice détaillée des visuels absente de l'artefact public

**Reproduction :** comparer le manifeste et les 84 chemins assemblés ; aucune notice des visuels n'y figure. `/NOTICE-VISUELS.md` retourne **404** ; aucun lien de notice sur catalogue/fiche. La notice existe dans les sources, mais est omise de la sortie.

**Impact :** l'utilisateur voit bien que les illustrations sont générées et que les variantes ne sont pas représentées, mais ne peut consulter la provenance et les limites détaillées demandées au lot visuels. Aucun défaut des 20 images ni revendication d'affiliation constaté.

**Recommandation :** prévoir une notice publique courte, débarrassée des informations de suivi interne, déclarée dans le manifeste et liée depuis l'interface ; garder le document interne hors du paquet si nécessaire. **Non bloquant pour le parcours nominal de portfolio**, à traiter au prochain lot de publication autorisé.

## Limites et réserves explicitement non bloquantes

- Pas de Safari/Firefox, appareil tactile physique, lecteur d'écran réel, audit WCAG/RGAA exhaustif, mesure terrain ou réseau/CPU mobile bridé.
- Les variantes et tous les prix ont été contrôlés, mais pas les 80 SKU chacun dans un parcours complet jusqu'à confirmation ; celui-ci couvre deux références puis un parcours clavier/touch supplémentaire.
- Pas de permutation exhaustive de tous les filtres, ni de fuzzing exhaustif des URL/stockages ; cas nominal, erreurs identifiées et principales limites couverts.
- Module bloqué testé ; module pendant 20 s historique non rejoué. JSON à 10 s et images à 3 s réellement retardés ; aucune extrapolation à toute combinaison de pannes.
- La version Dashboard Cloudflare reste déclarative ; la correspondance des 83 contenus publics récupérables est, elle, démontrée.
- Identité graphique neutre et validation esthétique finale toujours différées ; ce rapport ne rouvre aucun arbitrage des autres sites et ne les a pas audités.
- Aucune correction, configuration Cloudflare ou publication effectuée pendant cette recette.

**Conclusion actuelle : démo publiée fonctionnelle et utilisable dans le périmètre testé, avec deux réserves tracées ; validation finale de mise en avant au portfolio toujours distincte.**
