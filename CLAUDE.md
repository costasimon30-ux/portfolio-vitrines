# portfolio-vitrines

Monorepo du portfolio de Simon COSTA et de trois sites de démonstration. Ce
fichier est lu au début de chaque session : il donne les conventions et les
points de reprise. Le détail est dans `README.md` et `docs/`.

## Stack

- HTML, CSS et JavaScript statiques, sans framework ni dépendance npm.
- Node 22.23.2 (`.node-version`) sert seulement aux scripts locaux
  (assemblage, tests), jamais à l'exécution des pages publiées.

## Sites

| Dossier | Site | Nature | Worker Cloudflare |
| --- | --- | --- | --- |
| `sites/portfolio/` | Portfolio de Simon COSTA | Site réel, indexable (`kind: portfolio`) | `portfolio-simon-costa` |
| `sites/coiffeur-mixte/` | Créa'Tif | Démonstration fictive, `noindex` | `portfolio-vitrines-coiffeur-mixte` |
| `sites/la-tablee-des-forges/` | La Tablée des Forges | Démonstration fictive, `noindex` | `la-tablee-des-forges` |
| `sites/boutique-setup/` | Ligne Posée | Démonstration fictive, `noindex`, aucun achat possible | `ligne-posee` |

URL publiques : `https://<worker>.costa-simon30.workers.dev/`.

## Structure

```
portfolio-vitrines/
├── CLAUDE.md, README.md, .node-version, .gitignore
├── docs/      DIRECTION.md, ARCHITECTURE.md, AGENTS.md, WORKFLOW.md, BRIEFS-AGENTS.md,
│              PUBLICATION-portfolio.md, QA-<site>.md, CODE-REVIEW-<site>.md, UX-REVIEW-<site>.md
├── scripts/   assemble-site.mjs, verif-assemblage.mjs, wrangler-ligne-posee.mjs
├── shared/design-system/   fonts.css, tokens.css, fonts/ (utilisés par Créa'Tif seulement)
└── sites/<slug>/           pages HTML plates, css/, js/, assets/, publication.json ; dist/ ignoré par Git
```

Nouveau site : dossier kebab-case dans `sites/`, avec au minimum `index.html`,
`404.html`, `css/`, `assets/` et un `publication.json` explicite.

## Rôles et décisions

- Rôles, périmètres d'écriture et trailers : `docs/AGENTS.md`. Cycle et règles
  de travail partagé : `docs/WORKFLOW.md`.
- Le **Chef de projet** consigne les décisions produit dans
  `docs/DIRECTION.md` et rédige les briefs des autres rôles. L'**UI/UX** tient
  les sous-sections « Direction artistique ». L'**Architecte** tient
  `docs/ARCHITECTURE.md`. **Code Reviewer**, **QA** et **UI/UX** écrivent leurs
  rapports dans `docs/`. **Simon** arbitre et valide.
- L'**Implémentation** (trailer `Agent: claude-cowork`) écrit dans `sites/`,
  `shared/` et les fichiers de configuration racine, dont `README.md` et
  `CLAUDE.md`. Elle n'écrit pas dans `docs/` et ne rédige ni brief ni prompt
  pour les autres rôles ; elle fournit des comptes rendus factuels.
- **Avant d'implémenter** : lire les décisions récentes de `docs/DIRECTION.md`
  (en tête du fichier, puis dans la section du site concerné), le contrat de
  `docs/ARCHITECTURE.md` et les rapports QA / Code Review / UX du site
  concerné. Une décision absente de `DIRECTION.md` y est consignée par le Chef
  de projet avant implémentation. Toucher `shared/`, l'assembleur, un autre
  site ou s'écarter d'une direction actée remonte d'abord au Chef de projet ou
  à l'Architecte.
- Les rôles de revue jugent le résultat à un commit précis, pas le
  raisonnement de l'implémenteur. Un lot n'est « validé » par QA ou Code
  Reviewer que lorsque leur rapport le dit.
- Contenus du portfolio : seules les formulations validées dans
  `docs/DIRECTION.md` sont publiées. Ne pas présenter un outil utilisé avec
  assistance (Git, GitHub, Cloudflare, assistants IA) comme une compétence
  autonome de Simon, et n'ajouter aucune information personnelle ou
  professionnelle non validée.

## Git

- Branche unique `main`. `git pull --rebase` avant d'écrire ; réévaluer si un
  commit concurrent touche le périmètre.
- Ajouter des chemins nommés uniquement, **jamais `git add -A`**. Pousser
  juste après le commit.
- Préfixes : `site(<slug>):`, `docs:`, `chore:`. Dernière ligne :
  `Agent: <identifiant>` (voir `docs/AGENTS.md`).
- Pas de `.gitattributes` : la copie Windows est en `core.autocrlf=true`.
  Pour des octets reproductibles, extraire avec
  `git -c core.autocrlf=false archive <sha>`.
- Corriger un commit déjà poussé par un nouveau commit, sans réécrire
  l'historique.

## Commandes

Depuis la racine du dépôt :

```sh
node scripts/assemble-site.mjs <slug> --environment production   # sortie : sites/<slug>/dist/
node scripts/verif-assemblage.mjs                                 # suite de l'assembleur (isolée)
node --test sites/boutique-setup/tests/*.test.mjs                 # tests de Ligne Posée
node sites/boutique-setup/tests/agg-canonique.mjs <dossier-dist>  # empreinte agrégée canonique
```

- Le manifeste `sites/<slug>/publication.json` liste tout ce qui est publié ;
  un fichier non déclaré n'entre pas dans le paquet. L'assembleur génère
  `robots.txt` et `_headers` (indexation, et règles `Content-Type` exactes
  quand `contentTypeRules` vaut `true` : portfolio et Ligne Posée).
- Sous Windows, `verif-assemblage.mjs` donne des échecs connus sur les
  scénarios de liens symboliques et de concurrence (`EPERM`) : les signaler,
  ne pas les présenter comme réussis.
- Servir seulement `dist/` pour un essai local ; `_headers`, redirections et
  vraies 404 ne se vérifient que sur l'URL hébergée.

## Publication

- Mode actuel : **dépôt manuel** du paquet assemblé en production, via
  l'uploader du Dashboard, sur le Worker existant du site (Workers Static
  Assets). Pas de connexion Git, pas de Cloudflare Pages, pas de build
  hébergé : un push ne publie rien. L'uploader promeut la version à 100 % dès
  le dépôt, sans prévisualisation.
- Distinguer **source Git** (hash du commit), **paquet assemblé** (inventaire
  et empreinte de `dist/` issu d'une extraction propre, sous Node 22.23.2) et
  **version servie** (identifiant actif dans le Dashboard et octets reçus sur
  l'URL publique). `main` peut être en avance sur la version en ligne.
- **Aucune publication et aucun retour arrière sans l'accord explicite de
  Simon sur l'artefact précis** (hash source, empreinte, Worker cible). Un
  commit, un push ou un rapport favorable ne vaut pas accord.
- Avant publication : contrôler le paquet (tests, assemblage, inventaire,
  empreinte) ; après : comparer les URL publiques au paquet, vérifier types
  MIME, `noindex` des démos et vraies 404, relever la version active.
  Procédure complète : `docs/ARCHITECTURE.md` § 5.4 à 5.6.
- Ne jamais s'authentifier à la place de Simon. Ne pas modifier les réglages
  d'un Worker sans décision consignée.
- `scripts/wrangler-ligne-posee.mjs` ne fait qu'une répétition à blanc
  (`--dry-run` imposé) ; ce n'est pas le mode de publication actuel.
- Dernier état relevé : `docs/DIRECTION.md` et, pour le portfolio,
  `docs/PUBLICATION-portfolio.md`.

## Confidentialité

Le dépôt est public. Aucun devis, tarif, prospect, secret, accès ni
information d'environnement privé n'y est écrit (`docs/AGENTS.md`
§ Confidentialité).
