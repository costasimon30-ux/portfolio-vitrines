# portfolio-vitrines

Monorepo du portfolio de Simon COSTA et de ses sites de démonstration. Sites
statiques en HTML, CSS et JavaScript, sans framework. Le travail est réparti
entre Simon et plusieurs conversations d'assistants IA qui tiennent chacune un
rôle (direction produit, UI/UX, architecture, revue de code, QA,
implémentation) : voir `docs/AGENTS.md` et `docs/WORKFLOW.md`.

Les conventions de travail sont dans `CLAUDE.md`. Les décisions produit font
autorité dans `docs/DIRECTION.md`, le contrat technique dans
`docs/ARCHITECTURE.md`.

## Sites

| Dossier | Site | Nature | Worker Cloudflare | URL publique |
| --- | --- | --- | --- | --- |
| `sites/portfolio/` | Portfolio de Simon COSTA | Site réel (`kind: portfolio`), indexable | `portfolio-simon-costa` | https://portfolio-simon-costa.costa-simon30.workers.dev/ |
| `sites/coiffeur-mixte/` | Créa'Tif, salon de coiffure mixte | Démonstration fictive (`kind: demo`), `noindex` | `portfolio-vitrines-coiffeur-mixte` | https://portfolio-vitrines-coiffeur-mixte.costa-simon30.workers.dev/ |
| `sites/la-tablee-des-forges/` | La Tablée des Forges, brasserie-bar | Démonstration fictive (`kind: demo`), `noindex` | `la-tablee-des-forges` | https://la-tablee-des-forges.costa-simon30.workers.dev/ |
| `sites/boutique-setup/` | Ligne Posée, boutique de bureau et setup | Démonstration fictive (`kind: demo`), `noindex` ; aucun achat possible, panier et commande simulés | `ligne-posee` | https://ligne-posee.costa-simon30.workers.dev/ |

Chaque site est un dossier autonome : pages HTML plates à sa racine, `css/`,
`js/`, `assets/` et un manifeste `publication.json`. Seul Créa'Tif utilise des
fichiers de `shared/design-system/` (polices et jetons CSS) ; les trois autres
embarquent leurs propres polices. Ligne Posée a aussi `data/catalogue.json`,
des tests (`tests/`) et `wrangler.jsonc`, qui sert uniquement au script de
répétition à blanc décrit plus bas.

## Structure

```
sites/<slug>/        sources d'un site ; dist/ = sortie assemblée, jamais versionnée
shared/design-system/ polices et jetons CSS (utilisés par Créa'Tif)
scripts/             assemble-site.mjs, verif-assemblage.mjs, wrangler-ligne-posee.mjs
docs/                direction, architecture, rapports de revue/QA/UX, journal du portfolio
.node-version        22.23.2
```

## Assembler un site

L'assembleur n'utilise que la bibliothèque standard de Node : rien à
installer. La version attendue est celle de `.node-version` (22.23.2).
Depuis la racine du dépôt :

```sh
node scripts/assemble-site.mjs <slug> --environment production
node scripts/assemble-site.mjs <slug> --environment preview
node scripts/assemble-site.mjs <slug>          # défaut : preview
```

`<slug>` vaut `portfolio`, `coiffeur-mixte`, `la-tablee-des-forges` ou
`boutique-setup`. Sans option, le mode est lu dans `PUBLICATION_ENV`
(`production` ou `preview`) ; à défaut, `preview`. Une valeur inconnue fait
échouer la commande.

La sortie est écrite dans `sites/<slug>/dist/`, qui est vidé puis reconstruit.
Elle contient uniquement les fichiers déclarés dans `publication.json`
(`pages`, `publicFiles`, `sharedFiles` copiés sous `shared/`), plus
`robots.txt` et `_headers` générés. `_headers` porte le `X-Robots-Tag` des
démos et, pour les sites qui activent `contentTypeRules` (portfolio et Ligne
Posée), une règle `Content-Type` exacte par fichier publié. Un fichier absent
du manifeste n'est pas publié : ajouter une image ou un script implique
d'ajouter son chemin au manifeste. Les règles complètes (chemins refusés,
notices publiques en `text/plain`, indexation) sont dans
`docs/ARCHITECTURE.md` § 5.2 à 5.5.

Pour regarder un résultat, servir **uniquement** `sites/<slug>/dist/` avec un
serveur statique local. Un tel serveur ne reproduit ni `_headers`, ni les
redirections `.html`, ni le vrai statut 404 de Cloudflare : ces comportements
se vérifient sur l'URL hébergée.

## Contrôles locaux

```sh
node scripts/verif-assemblage.mjs                      # suite de l'assembleur, dossier temporaire isolé
node --test sites/boutique-setup/tests/*.test.mjs      # tests unitaires de Ligne Posée
node sites/boutique-setup/tests/agg-canonique.mjs <dossier-dist>   # empreinte agrégée d'un paquet
```

`verif-assemblage.mjs` refuse de démarrer si Node ne correspond pas à
`.node-version` (`--runtime-alternatif` pour un contrôle croisé signalé comme
tel). Sous Windows sans droit de créer des liens symboliques, ses scénarios de
liens symboliques et un scénario de concurrence échouent (`EPERM`) ; ce
résultat connu est consigné dans `docs/DIRECTION.md` et `docs/ARCHITECTURE.md`
et ne doit pas être présenté comme une réussite complète.

`agg-canonique.mjs` calcule le SHA-256 des lignes triées
`<sha256>  ./<chemin>`, les fichiers texte étant normalisés en LF : un paquet
assemblé depuis une copie CRLF et un paquet issu de `git archive` donnent la
même empreinte. Les scripts Python de `sites/boutique-setup/tests/`
(`parcours-panier.py`, `visuels-navigateur.py`) exigent Python 3, Playwright
et Chromium, que le dépôt n'installe pas.

## Publication

La publication actuelle est **manuelle** : un paquet assemblé en production est
déposé par l'uploader du Dashboard Cloudflare sur le Worker existant du site
(Workers Static Assets ; réglages `404-page` et `auto-trailing-slash`
consignés pour le portfolio, Créa'Tif et Ligne Posée). Aucune
connexion Git, aucun build hébergé, aucun projet Cloudflare Pages : **un push
ne publie rien**. Les réglages Pages + Git décrits dans
`docs/ARCHITECTURE.md` § 5.4 sont une alternative historique, non activée.

Trois états sont à distinguer et ne se déduisent pas l'un de l'autre :

1. **Source Git** — un commit de `main`, identifié par son hash complet.
2. **Paquet assemblé** — le contenu de `dist/` produit depuis une extraction
   propre de ce commit (`git -c core.autocrlf=false archive <sha>`), sous Node
   22.23.2, identifié par son inventaire de fichiers et son empreinte agrégée.
3. **Version servie** — la version Cloudflare active dans le Dashboard du
   Worker, et les octets réellement reçus sur l'URL publique.

Le `main` peut donc être en avance sur ce qui est en ligne. Pour Ligne Posée,
la version `ccfd6159` (source `7bc01a6`, paquet de 88 fichiers, empreinte
`0162e0ed…`) était active à 100 % et conforme au paquet sur les URL contrôlées
le 8 décembre 2026. Pour les autres sites, la dernière version relevée est
consignée dans `docs/DIRECTION.md` et `docs/PUBLICATION-portfolio.md` ; ce
README ne l'atteste pas.

**Toute publication ou tout retour arrière exige l'accord explicite de Simon
sur l'artefact précis** (source, empreinte, Worker cible). Un commit, un push
ou un rapport favorable ne vaut pas cet accord. Procédure, contrôles et retour
arrière : `docs/ARCHITECTURE.md` § 5.4 à 5.6.

Pour Ligne Posée, `scripts/wrangler-ligne-posee.mjs` prépare une voie Wrangler
en **répétition à blanc uniquement** (`--dry-run` imposé, aucun jeton lu ;
la version épinglée 4.151.3 de Wrangler est récupérée par `npm exec`) ; il
ne publie jamais et cette voie n'est pas le mode de publication actuel.
