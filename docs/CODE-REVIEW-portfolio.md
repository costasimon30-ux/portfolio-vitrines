# Code review — portfolio

## Livraison examinée

Commit : 004218b9fcfcc49ec6fdee056d116c29b01af11d (main). Périmètre : mouvement du portfolio dans sites/portfolio, suppression de l’ancien script et référencement dans publication.json. Revue indépendante du diff GitHub et du code à cette révision ; aucun code corrigé ni déploiement.

## Corrections indispensables

### P1 — La navigation par ancre interne anime encore le groupe de destination

- Fichier/lignes : sites/portfolio/js/mouvement-sections.js:85, 95–112, 186–194.
- Fait démontré : le hash n’est consulté qu’à l’initialisation. Sur la page chargée sans fragment, après un défilement à scrollY=78 puis un clic sur le lien principal « Discutons de votre projet » (#contact), le groupe contact reste armé durant le défilement natif. Quand il entre dans le viewport (rect.top=639 pour une hauteur de 778 px), il passe à mouvement--revele avec une opacité calculée de 0,963884, donc en cours d’animation. Contrôle : un chargement direct avec #contact laisse ce groupe non armé et à opacité 1.
- Conséquence : le parcours par CTA principal ne respecte pas docs/DIRECTION.md §10, qui exige l’état final immédiat après accès par ancre ; mouvement et visibilité de la cible deviennent dépendants du chemin de navigation.
- Correction attendue : traiter aussi les changements de fragment et les clics d’ancres internes avant le défilement ; mettre immédiatement le groupe cible à son état final, y compris si la cible est un descendant du groupe, sans attendre l’IntersectionObserver. Vérifier les liens au clavier et la navigation retour/avant.

## Améliorations recommandées

### P2 — Le retard des cartes retarde aussi les couleurs de thème

- Fichier/lignes : sites/portfolio/css/style.css:760–774.
- Fait démontré : mouvement--retard-1 applique transition-delay: 60ms sans liste de propriétés ; dans Chrome, les deuxième et quatrième cartes de prestations héritent donc de 0,06s aussi pour background-color, border-color et color. Les première et troisième cartes restent à 0s. La durée de couleur de 0,14s donne une fenêtre théorique de 0,20s pour les cartes retardées ; le décalage est visible lors d’une bascule de thème.
- Conséquence : les cartes d’une même rangée ne changent pas de thème ensemble et dépassent la fenêtre couleur de 120–160 ms indiquée dans docs/DIRECTION.md §10.
- Correction attendue : réserver le retard à opacity/transform du mouvement d’entrée ; maintenir un délai nul pour les propriétés de thème.

## Contrôles et limites

Le diff ciblé et les conventions de main ont été lus. Assemblage de contrôle effectué sur une copie temporaire du commit : scripts/assemble-site.mjs portfolio --environment production s’achève avec code 0 et 18 fichiers ; dist/index.html référence le nouveau script, déclaré dans publication.json, et le fichier copié a le même SHA-256 que la source. Aucun ancien script n’est présent dans dist/js. Ce contrôle a utilisé Node 24.19.0, pas la version figée 22.23.2 : il ne démontre pas la compatibilité sous cette dernière. Reproduction navigateur sous Chrome en viewport de bureau ; pas de validation exhaustive mobile, zoom, lecteur d’écran ou hébergement.

Verdict : livraison non validée en l’état à cause du P1, qui contrevient à un critère explicite du périmètre. Le P2 n’est pas bloquant isolément. Aucun autre défaut n’est affirmé sur la base des contrôles réalisés.

---

## Revue ciblée du commit 4f9f192fcde5b68cd87de3b687537518cfc582d7 — 5 octobre 2026

Périmètre : remplacement du mouvement par seuil réversible, uniquement sites/portfolio/css/style.css, sites/portfolio/index.html et sites/portfolio/js/mouvement-sections.js. Le constat ci-dessous porte sur ce commit, pas sur le rapport historique ci-dessus. Référence : décision produit et § 10 de docs/DIRECTION.md à cette révision.

### Défaut démontré — P2 : le resize masque un groupe avec une animation de sortie

- Fichier/lignes : sites/portfolio/js/mouvement-sections.js:210–225 (resynchroniser appelle masquer), 148–155 ; sites/portfolio/css/style.css:782–786 (opacity 0 et transition de sortie 300 ms).
- Reproduction : servir la copie isolée du commit comme racine du site ; dans Chrome à 1680 × 778, descendre à scrollY=778 : Réalisations est révélé, son titre est à environ 273 px du haut. Ne plus défiler et réduire seulement la hauteur du viewport à 300 px. La classe defilement--armee est ajoutée ; l’opacité calculée a été observée à 0,953892 pendant la sortie puis à 0. Le titre est encore au bord du viewport (environ 274 px avant translation, 297 px après) ; aucun nouveau scroll n’a déclenché cette sortie.
- Impact : un changement de hauteur/zoom peut faire disparaître progressivement un groupe que l’utilisateur vient d’atteindre, indépendamment d’un franchissement par défilement. Cela contredit le principe de déclenchement par scrollY du § 10 et le commentaire même de resynchroniser, qui promet un état immédiat sans animation sur resize. Le groupe n’est pas supprimé du DOM et redevient accessible en défilant : gravité P2, non bloquante isolément.
- Correction attendue : lors de la resynchronisation, appliquer aussi l’armement sans transition, ou conserver provisoirement visible un groupe déjà atteint et attendre un véritable franchissement en remontant ; préserver le verrouillage du focus.

### Vérifications et limites de cette passe

- Diff GitHub et fichiers au commit exact vérifiés : trois fichiers modifiés dans sites/portfolio/, aucun changement à shared/, au manifeste ou à Créa’Tif. Les quatre groupes attendus sont bien portés par les conteneurs ; Hero et À propos restent sans classe de mouvement. Syntaxe du script validée par node --check. Assemblage de la copie temporaire en production : code 0, 18 fichiers ; Node 24.21.0, pas la version figée 22.23.2.
- Chrome local, 375 × 667 : les groupes hors champ sont initialement armés ; clic réel sur le CTA #contact, groupe contact immédiatement sans classe armée et à opacité 1, avant la fin du défilement natif ; en fin de navigation, footer également visible. Par Tab, « Voir la démo » passe à l’état final au focus ; le lien e-mail aussi. En remontant depuis le bas, les groupes sont réarmés ; un second passage les révèle. Ces observations ne prouvent pas tous les seuils ou navigateurs.
- Repli sans JS et mouvement réduit : la règle CSS de base est opaque et la media query reduce impose opacity 1, transform none, transition none ; inspection statique seulement, sans désactivation réelle du script ni bascule de préférence système pendant cette passe. Pas de validation exhaustive à 320/768/1440 px, zoom natif 200 %, restauration d’historique ou hébergement. Aucun défaut significatif supplémentaire n’est affirmé sans reproduction.

Verdict de code review pour 4f9f192 : un P2 confirmé, aucune anomalie bloquante démontrée dans le périmètre testé. Correction recommandée avant de déclarer l’effet pleinement conforme au § 10 ; validation visuelle finale et scénarios non testés restent à QA/Simon. Aucun code corrigé, aucun déploiement.


---

## Bilan et revue ciblée MIME — 19 octobre 2026 — source f66274f

**Verdict borné : un P2 démontré dans les règles MIME des URL inconnues ; correctif non entièrement validé pour les véritables 404. Aucun P0/P1 nouveau démontré.** Source exacte examinée : f66274fa0c9915846722824421284716358a8e1a, contre son parent. Ce rapport principal couvre aussi l'outillage utilisé par Ligne Posée ; son bilan propre figure dans CODE-REVIEW-boutique-setup.md. Aucune correction du code, aucun déploiement ni réglage Cloudflare effectué par le Reviewer.

### État livré, historique et publication

Git contient le portfolio à trois onglets, dont Ligne Posée, et l'activation contentTypeRules dans son manifeste. Les constats historiques d'ancre et de délai des couleurs ne sont pas rouverts : QA les a clos sur a51f11a. Le P2 de sortie animée au redimensionnement documenté sur 4f9f192 reste au suivi : aucune clôture indépendante retrouvée et script mouvement-sections.js inchangé entre cette source et f66274f. Ce comportement n'a pas été rejoué en navigateur pendant ce bilan ; il n'est pas présenté comme une nouvelle reproduction. Réserves de zoom natif, CLS initial, Preview URLs, HTTP sans redirection et MIME WOFF2 : conserver les décisions existantes, sans nouvelle condition générale de clôture. Références : présent rapport historique ; QA-portfolio.md, recette du 5 octobre et contre-vérification du 25 septembre.

Le relevé du 18 octobre transmis par Simon rapporte une restauration du portfolio vers la version Cloudflare 4ef728e4 et le retrait des versions efe27a81/b7291ef2/7b4663b4 concernant l'incident des deux sites. Il ne prouve pas l'état actuel. Le Chef de projet a ensuite transmis un contrôle HTTP de QA : le HTML du portfolio contient TROIS onglets et correspond à 506211f/f66274f ; l'accueil Ligne Posée correspond à a03b365. Ces contrôles sont attribués à QA, non exécutés par le Reviewer. Ni version Cloudflare actuelle ni identité complète de l'artefact servi ne sont identifiées par ces seuls éléments. Le HTML commun ne démontre pas que les règles MIME de f66274f sont déployées. Aucune reproduction HTTP du candidat MIME n'est prouvée. Les journaux DIRECTION doivent conserver ces distinctions et dater les restaurations comme un relevé historique.

### P2 — PUB-11-01 : des motifs MIME se recouvrent sur les URL de 404

**Localisation à f66274f :** scripts/assemble-site.mjs:917 ajoute /*.html ; lignes 926–938 ajoutent des motifs de dossier tels que /css/* et /js/* ; lignes 948–955 ne vérifient l'unicité que sur urlsAttendues, dérivées du plan des fichiers déclarés. Les tests ajoutés dans scripts/verif-assemblage.mjs:994–1166 contrôlent les URL déclarées, pas cette matrice d'URL absentes.

**Reproduction indépendante :** extraire les objets Git de f66274f dans une copie temporaire hors dépôt, assembler portfolio et boutique-setup en production, lire les blocs Content-Type des fichiers dist/_headers. Pour un motif exact, comparer la chaîne à l'URL ; pour un motif contenant *, comparer le préfixe et le suffixe, sans appeler motifCorrespond du générateur. Les chemins contenant « inexistant » sont absents des deux inventaires ; /404 et /404.html servent de contrôles positifs. Résultats observés :

| URL demandée | Portfolio | Ligne Posée |
| --- | --- | --- |
| /css/inexistant.html | Deux règles : HTML et CSS | Deux règles : HTML et CSS |
| /js/inexistant.html | Deux règles : HTML et JavaScript | Deux règles : HTML et JavaScript |
| /assets/produits/inexistant.html | Une règle HTML | Deux règles : HTML et WebP |
| /css/inexistant.css | Une règle CSS | Une règle CSS |
| /inexistant | Aucune règle Content-Type | Aucune règle Content-Type |
| /inexistant/imbrique | Aucune règle Content-Type | Aucune règle Content-Type |
| /404 et /404.html | Une règle HTML chacune | Une règle HTML chacune |

**Impact et portée de preuve :** l'ambiguïté du fichier généré est démontrée. Selon la documentation Cloudflare, les règles suivent la requête entrante, plusieurs correspondances se cumulent et les valeurs d'un même en-tête sont jointes par une virgule. En mode 404-page, un chemin absent sert le contenu du 404.html le plus proche. Les motifs ci-dessus peuvent donc typer ce contenu HTML comme CSS/JavaScript/WebP, ou avec plusieurs types. L'effet final HTTP et navigateur n'a pas été reproduit sur un déploiement de f66274f : ce n'est pas une panne actuellement observée sur les sites publics. Sources officielles consultées le 19 octobre : [en-têtes Workers](https://developers.cloudflare.com/workers/static-assets/headers/), [404 personnalisées](https://developers.cloudflare.com/workers/static-assets/routing/static-site-generation/#custom-404-pages).

**Correction attendue :** éliminer les recouvrements pour les URL absentes, notamment les motifs englobants de ressources, puis vérifier ces URL avec une vraie réponse 404. Préserver le typage des ressources existantes et l'isolation des sites sans activation. Ne pas ajouter un Content-Type HTML global sur /* : il se cumulerait avec les types des ressources.

**Limite distincte — 404 sans règle :** les règles /404 et /*.html ne couvrent pas /inexistant ou /inexistant/imbrique. Le correctif n'y impose aucun type ; il dépend encore des métadonnées du fichier 404 téléversé. Cela ne prouve pas que ces réponses téléchargent actuellement la page : le MIME effectif de ce candidat n'a pas été contrôlé sur hébergement. Sécuriser le type de l'asset 404 lors du dépôt et vérifier le repli réel ; ne pas présenter le seul accès direct /404 comme une preuve suffisante.

### Assemblages indépendants, non-régression et conditions exactes

Windows, Node v24.19.0 ; .node-version fixe 22.23.2. Tous les builds ont été exécutés dans des copies temporaires hors du dépôt. Les comparaisons retenues utilisent git -c core.autocrlf=false archive pour extraire les octets sources sans conversion des fins de ligne. Un premier export avec le réglage local core.autocrlf=true avait produit des poids différents ; il n'est pas utilisé pour identifier les candidats. Parent et correctif ont été assemblés chacun en production et preview, soit 16 assemblages réussis pour les quatre sites. Les SHA-256 individuels ont été comparés pour chaque mode ; seules les deux sorties _headers des sites activés changent.

| Site, source f66274f | Production : fichiers / octets | Diff avec le parent, production ET preview |
| --- | --- | --- |
| Portfolio | 21 / 308673 | _headers uniquement |
| Ligne Posée | 84 / 1122438 | _headers uniquement |
| Créa'Tif | 42 / 1274859 | Aucun octet différent |
| La Tablée des Forges | 31 / 880174 | Aucun octet différent |

Empreintes de production indépendamment retrouvées, méthode : SHA-256 de chaque fichier, liste triée par chemin avec lignes « empreinte  ./chemin » terminées par LF, puis SHA-256 de cette liste. Portfolio : 4e254e681495302a9638691c5cbe388cfb995fdbf8dd2b098bad0566fe7227c5 ; Ligne Posée : 9895d746ffba78768d4eb281868e9938772bcc930e8e5a666d9381ce90a0bff5. Elles correspondent aux candidats rapportés, sans preuve de leur publication. Le preview du portfolio diffère normalement du mode production par sa politique d'indexation : 21 fichiers, 308583 octets, empreinte 86dfc2d248f376fc72991fbe7852caf0e85c59beb7e30549cff12d83ffb78bcb. Ligne Posée est identique dans les deux modes.

### Suite fournie : 89/97, et limites

La suite non modifiée a été lancée dans une copie temporaire issue de git archive avec le réglage local core.autocrlf=true, sous Node 24.19.0 avec --runtime-alternatif. Résultat : 89 réussites, 8 échecs, code 1. Les sept nouveaux contrôles MIME passent. Sept échecs concernent les fixtures de liens symboliques ; une sonde indépendante de création de lien dans le temporaire renvoie EPERM dans ce sandbox Windows. Le huitième est l'auto-test concurrent, dont les deux enfants rendent 1. **Sa cause n'a pas été isolée : elle n'est pas attribuée aux liens symboliques.** Les injections d'assembleur en échec, muet et muet après succès sont déclarées réussies par la suite, mais le seul code non nul d'un enfant déjà en défaut ne suffit pas à établir indépendamment toute leur efficacité.

Ce passage n'est ni un 97/97 ni un rejeu de référence sur Node 22.23.2. Les échecs ne démontrent pas à eux seuls une régression des protections historiquement closes. Rejouer la suite sur le runtime figé dans un environnement permettant ses fixtures, puis isoler toute anomalie qui persiste. Aucun test fonctionnel navigateur, aucune campagne multi-navigateurs, aucun contrôle HTTP ou Dashboard par le Reviewer pendant cette passe. Les temporaires ne sont pas des preuves durablement versionnées ; les scénarios et résultats utiles sont consignés ici.

### Actions nécessaires par priorité

1. Avant clôture de PUB-11 : corriger le P2 de recouvrement MIME, sécuriser et contre-vérifier le véritable repli 404 ; rejouer les contrôles sous le runtime figé. Aucun déploiement implicite.
2. Réconcilier les journaux avec le relevé de restauration du 18 octobre et les observations HTTP ultérieures de QA, sans déduire une version Cloudflare ni un paquet complet depuis le seul HTML.
3. Garder le P2 historique de redimensionnement et les réserves acceptées au suivi. Aucune nouvelle revue générale des sites déjà clos n'est demandée par ce bilan.

---

## Contre-vérification PUB-11-01 — 23 octobre 2026 — source 0934de3

**Verdict local ciblé : le P2 de recouvrement MIME est corrigé dans l'artefact ; la publication et la clôture HTTP restent conditionnelles.** Source exacte `0934de3ff666047f5efdde8f6fa17dcb3efde49c`, comparée à son parent `caf367fce2fda6dc5550ee7870b4622802715061` et au contrat de `docs/ARCHITECTURE.md` § 5.5 (décision du 23 octobre). Cette conclusion actualise le constat du 19 octobre sans effacer son historique. Aucun autre fonctionnement des sites n'a été réaudité.

### Assemblages et règles, vérification indépendante

Copies temporaires hors dépôt obtenues par `git -c core.autocrlf=false archive` ; Node **v22.23.2**, version exacte de `.node-version`. Parent et correctif, quatre sites, production et preview : **16 assemblages réussis**. Comparaison par chemins et SHA-256 individuels dans les deux modes : seul `_headers` change pour portfolio et boutique-setup ; les sorties de Créa'Tif et de La Tablée des Forges sont identiques octet pour octet au parent, `_headers` compris.

| Site, production à 0934de3 | Fichiers / octets | Blocs `_headers` | SHA-256 agrégé |
| --- | ---: | ---: | --- |
| Portfolio | 21 / 308833 | 21 | `1e507fbedea0cc4039c394a0e514232f1c1080a3a4e040670175baec491191a8` |
| Ligne Posée | 84 / 1126826 | 85 | `7c53ca21f2668d713acb7b926d52b28632cfaf5db6f948c1aef31247ebdff1df` |
| Créa'Tif | 42 / 1274859 | Hors opt-in | Identique au parent dans les deux modes |
| La Tablée des Forges | 31 / 880174 | Hors opt-in | Identique au parent dans les deux modes |

Méthode d'agrégation : SHA-256 de chaque fichier, chemins triés, lignes `<sha256>  ./<chemin>\n` concaténées, puis SHA-256 de cette liste UTF-8. SHA-256 de `_headers` seul : portfolio `4b8dc27f78c9535fcea98d022be95ced55bda35e93c5866f509e0d5749fd086a`, Ligne Posée `0165ea0ed57849615efabc17108606849a7c5d9fa1e36ce741ed412f07072a74`. Ces empreintes identifient les **candidats locaux**, pas une version Cloudflare servie.

Un lecteur de blocs `_headers` et de correspondances indépendant des fonctions du générateur a contrôlé chaque URL de fichier publié, pages avec et sans extension et notices incluses : **une seule règle `Content-Type` de la bonne valeur par URL**. Parmi les règles MIME, le seul motif à astérisque est `/*.html` ; CSS, JS, JSON, images et fontes ont des règles exactes. Le plus grand `_headers` a 85 blocs, sous la limite Cloudflare de 100 ; lignes maximales : 51 caractères pour portfolio et 47 pour Ligne Posée, sous 2000. L'indexation de production demeure distincte : pas de `noindex` global sur le portfolio ; `X-Robots-Tag: noindex, follow` global sur Ligne Posée.

| URL absente sondée, sur les deux sorties | Règles MIME correspondantes |
| --- | --- |
| `/inexistant.html`, `/css/inexistant.html`, `/js/inexistant.html`, `/assets/produits/inexistant.html` | Une seule : `text/html; charset=utf-8`, par `/*.html` |
| `/css/inexistant.css`, `/js/inexistant.js`, `/assets/produits/inexistant.webp`, `/assets/images/inexistant.webp`, `/data/inexistant.json` | Aucune |
| `/inexistant`, `/inexistant/imbrique` | Aucune |
| `/404`, `/404.html` (contrôles d'accès direct) | Une seule règle HTML chacun |

Les chemins « inexistant » ne figurent pas aux inventaires. Les anciens cumuls HTML+CSS, HTML+JS et HTML+WebP ne se produisent plus ; aucune URL absente sondée n'hérite d'un type de dossier. Pour les URL sans extension ou portant une extension de ressource, le type de la **vraie** réponse 404 dépend encore du type enregistré pour l'asset `404.html` lors du dépôt, limite acceptée sous conditions par le contrat du 23 octobre. Le type HTTP et le rendu navigateur du candidat `0934de3` **n'ont pas été mesurés** ; `/404` direct ne les prouve pas pour une adresse inconnue.

### Suite prescrite : 89/97 sous Node 22.23.2

La suite non modifiée `node scripts/verif-assemblage.mjs`, lancée dans une copie temporaire extraite sans conversion des fins de ligne, donne **89 réussis, 8 échecs, code 1**. Ses contrôles PUB-11 passent. Sept échecs apparaissent à la **création** des liens symboliques des fixtures : `EPERM: operation not permitted` dans ce sandbox Windows. Une sonde indépendante de création de lien y donne aussi `EPERM` ; les sept tests n'atteignent donc pas la vérification du refus attendu et ne sont pas validés ici.

Le huitième échec est l'auto-test de concurrence, dont les deux enfants rendent 1. Pour qualifier leur résultat, deux exécutions `--self-test-enfant` ont été relancées indépendamment et en parallèle depuis la même copie : chacune emploie un bac temporaire distinct et obtient **85 réussis, 7 échecs**, exclusivement les sept mêmes `EPERM`. Aucune collision supplémentaire n'apparaît dans leurs résultats. Cela explique les codes 1 observés ici, sans faire passer le contrôle de concurrence pour réussi. Aucun défaut du nouveau code MIME n'est démontré par ces huit échecs ; **la suite complète reste rouge dans cet environnement**.

**Décision de revue :** les critères locaux ciblés PUB-11-01 sont satisfaits dans les artefacts examinés, sans défaut restant démontré dans ce périmètre. Avant de proposer l'artefact au dépôt, obtenir le passage complet de la suite sous Node 22.23.2 dans un environnement qui permet ses fixtures symboliques, puis figer le paquet destiné à la cible précise ; ne pas présenter 89/97 comme 97/97. Après un dépôt autorisé, QA doit relever par HTTP les vraies 404 simples, imbriquées et sous CSS/JS/médias, avec et sans extension : statut 404, `Content-Type: text/html` unique, corps personnalisé, affichage sans téléchargement et liens de retour. **PUB-11-01 ne sera clos sur l'hébergement qu'après cette preuve.** Un type `application/octet-stream`, cumulé ou un rendu inutilisable y bloque la recette et appelle le retour arrière prévu au contrat. Aucun compte, code produit, réglage Cloudflare ou déploiement modifié par le Reviewer.

---

## Revue indépendante du portfolio pilote — 26 octobre 2026 — source af3127f

**Verdict ciblé : deux P2 reproductibles, aucun P0/P1 démontré.** Source exacte `af3127fbdb1c05404121207bc9936f2389bf606f`, comparée à son parent `0cc78da` et à la direction produit/UI/UX de `docs/DIRECTION.md` § 12. Le diff ne touche que `sites/portfolio/css/style.css` et un commentaire de `sites/portfolio/js/mouvement-sections.js`. L'ancien rapport Wrangler local `5aa0226`, non publié, est exclu de cette base et de cette revue. Seul le résultat a été jugé ; aucun compte rendu d'autoévaluation de l'Implémentation n'a servi de preuve.

### P2 — Le redimensionnement masque encore Réalisations sans défilement

**Localisation :** `js/mouvement-sections.js`, fonction `resynchroniser` qui appelle `masquer` ; `css/style.css` § 14, transition de sortie à 180 ms. Le JavaScript de cette logique est inchangé dans `af3127f` hormis son commentaire de durée. Ce constat actualise le P2 historique du rapport sur `4f9f192` ; il ne prétend pas être une nouvelle régression introduite par le pilote.

**Reproduction sur la page locale servie dans Chrome :** à 1440 × 900, `scrollY = 844`, titre Réalisations à 269,7 px du haut, groupe visible, opacité calculée 1. Le focus est retiré du groupe en cliquant le contenu précédent. En réduisant seulement la hauteur à 300 px, sans défilement, le titre reste vers 269–282 px ; après le cycle de redimensionnement, le conteneur reçoit `defilement--armee` et son opacité calculée devient 0. La règle de sortie lui applique une transition de 180 ms. La section déjà atteinte disparaît donc sur un changement de fenêtre alors que le § 12 demande de conserver le comportement de seuil lié au défilement. **Correction attendue :** éviter de réarmer un groupe visible lors d'un resize seul, ou appliquer un état cohérent sans sortie animée ; vérifier le focus et la remontée ensuite.

### P2 — La grille des prestations déborde à 160 px CSS

**Localisation :** `css/style.css:659-667,757-761`. À une largeur CSS de 160 px et une hauteur de 568 px, dans les thèmes Sombre et Clair, `documentElement.clientWidth = 145` et `scrollWidth = 148` : une barre horizontale apparaît. La grille disponible mesure 121 px entre les marges de 12 px, mais sa colonne implicite `auto` garde une largeur minimale calculée de 136,03 px ; les quatre cartes ont leur bord droit à 148,03 px. À 187 px CSS, aucun débordement n'est observé. Le § 12 demande de resserrer les marges sous 320 px CSS sans masquer de contenu et de conserver l'absence de défilement horizontal. La combinaison grille à minimum intrinsèque et `overflow-wrap: break-word` ne permet pas à cette colonne de se réduire assez. Les règles essentielles de cette grille et du padding sous 320 px existaient déjà au parent ; le défaut est rapporté sur le résultat du pilote, sans l'attribuer au diff. **Correction attendue :** autoriser explicitement la colonne et ses cartes à se contracter et préserver la lisibilité des mots longs ; rejouer le cas à 160 px CSS et au zoom natif 200 % sur petit écran.

### Contrôles qui passent et limites

Une copie propre de `af3127f`, extraite sans conversion des fins de ligne, a été assemblée en production sous Node **22.23.2** : code 0, **21 fichiers**. Les artefacts des trois autres sites ont été comparés au parent en production **et** preview, chemin par chemin et SHA-256 individuel : Créa’Tif 42/42, La Tablée des Forges 31/31, Ligne Posée 84/84, **aucune différence** dans les six comparaisons. Le contrat d'assemblage et `shared/` ne changent pas dans le diff.

Dans Chrome local, à 320, 375, 768, 1024 et 1440 px CSS, la page n'a pas de débordement horizontal ; les onglets conservent une seule carte visible, `aria-selected` et le parcours Tab. Flèche gauche depuis Ligne Posée déplace le focus vers La Tablée sans la sélectionner ; Entrée sélectionne ensuite La Tablée, avec contour `:focus-visible` calculé bleu plein de 3 px en Clair. Le bouton de thème change son libellé de destination et les couleurs calculées ; Inter et IBM Plex Mono locales sont chargées. Contact et mentions restent présents en fin de page à 320 px. La page `404.html` à 320 et 768 px Sombre conserve son texte et son retour, sans débordement. Ces sondes bornées ne valident pas chaque paire largeur × thème × interaction.

**Non vérifié ou seulement statique :** le zoom **natif** du navigateur à 200 % (la sonde à 160 px CSS n'en est pas une preuve), le repli avec JavaScript réellement désactivé, le changement de préférence `prefers-reduced-motion` en cours de visite, les autres navigateurs et l'URL hébergée. Les règles CSS de mouvement réduit et les trois cartes présentes sans script ont été inspectées, pas rejouées dans ces états. Aucun changement de code produit, d'autre rapport, de réglage externe ou déploiement par le Reviewer.

---

## Contre-vérification des deux P2 du portfolio pilote — 26 octobre 2026 — source 35b1056

**Verdict ciblé : les deux P2 sont corrigés dans les scénarios reproduits localement.** Source exacte `35b1056ba9bcb53e2c907c5f63d3da42a0211dbf`, comparée à son parent `f4e79b4b1172511045a33cdf94073776b6efa050`. Le diff ne change que `sites/portfolio/js/mouvement-sections.js` et `sites/portfolio/css/style.css`. Cette contre-vérification actualise les deux constats de la revue de `af3127f` sans effacer leur historique ; elle n'est pas une nouvelle revue générale.

### P2 redimensionnement — corrigé dans le scénario ciblé

Dans Chrome local à 1440 × 900, Réalisations est révélée par un vrai défilement : le groupe n'a plus `defilement--armee` et son opacité calculée vaut 1, sans focus dans le groupe. En réduisant **seulement** la hauteur du viewport à 300 px, sans commande de défilement, le groupe reste sans cette classe et à opacité 1, y compris après la durée de transition de sortie de 180 ms. Au relevé stabilisé avant et après le redimensionnement, `scrollY = 804` et le titre est à 309,7 px du haut. À cette position, le rapport titre/hauteur aurait dépassé le seuil de sortie et l'ancien `resynchroniser` masquait le groupe. Le nouveau `resynchroniser` ne masque plus un groupe déjà révélé.

La réversibilité reste observée : à 300 px de hauteur, une vraie remontée jusqu'à `scrollY = 201` réarme Réalisations (`defilement--armee`, opacité 0) ; en redescendant à `scrollY = 880`, le titre revient à 233,7 px et le groupe redevient visible, sans classe armée, opacité 1. La sonde valide ce chemin précis de remontée et de revisite, pas toutes les combinaisons de seuils ou de focus.

### P2 débordement des prestations — corrigé à 160 px CSS

Dans Chrome local à 160 × 568, thèmes clair et sombre, `documentElement.clientWidth = scrollWidth = 145` : aucun débordement horizontal mesuré. La grille et la première carte occupent chacune 121 px, de `x = 12` à `x = 133`, et la colonne calculée vaut 121 px. À `af3127f`, la colonne implicite atteignait 136,03 px et le document débordait de 3 px. Le correctif déclare une colonne `minmax(0, 1fr)` et `min-width: 0` sur les cartes. Contrôle complémentaire à 375 × 812 en thème sombre : `clientWidth = scrollWidth = 360`, colonne calculée 328 px, aucun débordement.

Le script modifié passe `node --check` sous Node 22.23.2. **Limite conservée :** la largeur CSS de 160 px ne remplace pas un essai de zoom **natif** du navigateur à 200 % sur petit écran ; ce zoom n'a pas été testé. Ni autre navigateur, ni URL hébergée, ni déploiement n'ont été contrôlés dans cette passe. Aucun code produit n'a été modifié par le Reviewer.

---

## Revue indépendante des lots éditoriaux et documentaires — 8 décembre 2026 — source `6e9bc81`

**Verdict borné : aucun défaut nouveau bloquant dans les deux pages ou la carte Ligne Posée ; deux imprécisions documentaires P3 à corriger.** Source exacte `6e9bc816aa3a74e1d5c7bf8b481d5d0da199ae1d`, avec les lots `ec728e13b0e220d8dbbdcacddf8ffdc149a587c5` (texte), `c1a48222cce9afd5a20390736c385d67e5af2050` (capture) et `6e9bc81` (README/CLAUDE). Base éditoriale : `docs/DIRECTION.md`, décisions du 8 décembre. La revue porte sur le résultat Git ; elle ne vaut ni validation visuelle générale ni recette de la version Cloudflare.

### P3 — README attribue à Ligne Posée des polices qu'elle n'embarque pas

**Localisation :** `README.md:23-25`. **Reproduction :** la phrase « les trois autres embarquent leurs propres polices » inclut Ligne Posée parmi les trois sites hors Créa’Tif. Or `sites/boutique-setup/css/style.css:7,51-52` annonce et définit uniquement des piles de polices système ; `sites/boutique-setup/publication.json` ne liste aucun fichier de police, contrairement aux manifestes du portfolio et de La Tablée. **Impact :** un mainteneur cherchera ou ajoutera à tort des ressources de police à l'artefact Ligne Posée. **Correction attendue :** préciser que le portfolio et La Tablée embarquent leurs polices, tandis que Ligne Posée emploie les polices système. Cette inexactitude est introduite par `6e9bc81`, sans effet sur les paquets assemblés.

### P3 — Le réglage Git Windows est présenté comme une propriété du dépôt

**Localisation :** `CLAUDE.md:76-78`. **Reproduction :** la phrase « la copie Windows est en `core.autocrlf=true` » ne nomme aucun clone ni date. Dans le worktree examiné, `git config --show-origin --get core.autocrlf` rend `true` depuis `C:/Program Files/Git/etc/gitconfig`, et `git config --local --get core.autocrlf` ne rend aucune valeur : il s'agit d'un réglage hérité de cette installation, non d'une propriété versionnée du dépôt. `git ls-files --eol` indique ici `i/lf w/crlf` pour `sites/portfolio/index.html` et l'assembleur ; `docs/ARCHITECTURE.md:218` borne déjà un relevé semblable à une copie et à une date précises. **Impact :** un autre clone ou poste peut être supposé à tort en CRLF, ce qui fausse les attentes d'octets bruts et d'empreinte. **Correction attendue :** limiter l'assertion au clone et au relevé concernés, ou demander de contrôler `git config --show-origin --get core.autocrlf` et `git ls-files --eol` dans chaque copie. Conserver l'extraction `git archive` comme procédure reproductible. Écart introduit par `6e9bc81` dans la documentation, sans changement du comportement de Git.

### Contrôles indépendants et limites

- Les dix formulations publiques validées dans `docs/DIRECTION.md` sont présentes dans le HTML décodé de `index.html` aux emplacements prévus ; titre, descriptions et partage concordent. Le libellé validé figure dans les deux pieds de page. Les anciennes affirmations sur l'âge, l'activité indépendante déclarée, l'emploi passé, le code « écrit à la main » et la garantie aux lecteurs d'écran ne figurent plus dans le texte visible. Le certificat reste décrit comme certificat de compétences, sans revendiquer le titre RNCP. Les quatre prestations, la mention légale de particulier et la disponibilité pour emploi ou projet ne se contredisent pas dans ces pages. Identifiants HTML uniques et ancres locales résolues dans `index.html` et `404.html`.
- La nouvelle capture `ligne-posee-accueil-16-9.webp` affiche réellement l'accueil, son bandeau fictif, le bouton « Menu » fermé et le module à tiroir. Son SHA-256 est `81c1a8cf9789c9d825c6e12d283f36274adf0839ff8a08287ec0d3c8ff127134`, conforme à `assets/images/NOTICE.md` ; l'en-tête WebP donne 880 × 495 px. Le texte alternatif de `index.html:244` décrit ces éléments, et le fichier est déclaré dans `publication.json:17`. Le tirage parmi quatorze produits est cohérent avec `js/visuel-accueil.js`. Les 16 références `href`/`src`/`srcset` lues dans l'accueil et les cinq de la 404 ne révèlent aucune ressource locale absente du manifeste.
- Depuis une archive propre de ce SHA, sous Node 22.23.2, les quatre assemblages `--environment production` réussissent : portfolio 21 fichiers et 17 règles MIME, Créa’Tif 42, La Tablée 31, Ligne Posée 88 ; les démos portent `noindex, follow`, le portfolio reste indexable hors 404. La commande de tests de Ligne Posée publiée dans les deux guides donne **148/148**. La suite `node scripts/verif-assemblage.mjs` donne **89 réussites et 8 échecs** dans cet environnement Windows : sept fixtures de liens symboliques (`EPERM` documenté) et l'auto-test de concurrence dont les enfants échouent ; elle n'est pas déclarée verte. Les commandes et descriptions essentielles de `README.md`/`CLAUDE.md` correspondent à l'assembleur, aux manifestes et au script Wrangler limité à `--dry-run`, hors les deux P3 ci-dessus.
- Les deux P2 de redimensionnement du portfolio pilote ont été clos sur `35b1056` dans le rapport précédent ; cette passe ne les rejoue pas. Les réserves LP-QA-01 et LP-QA-02 restent des constats historiques de QA : la notice est désormais dans le manifeste et la notice de carte décrit son état actuel, mais seul un contrôle QA daté peut actualiser le statut formel de LP-QA-02. Aucun navigateur à 320/375/768/1440, zoom natif, lecteur d'écran, Dashboard ni comparaison HTTP de la version hébergée n'a été exécuté ici. Les décisions du 8 décembre disent que ces lots Git n'ont pas republié le portfolio ; l'état en ligne au moment de cette revue n'a pas pu être vérifié par l'outil d'accès Web. Aucun écart graphique n'est qualifié de bug sur la seule lecture du code.
