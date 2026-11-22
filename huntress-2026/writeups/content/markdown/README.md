# Contenu Markdown des writeups Huntress 2026

Un fichier Markdown indépendant par dossier de challenge : 188 fichiers, répartis sur 31 journées et six lanes. Les deux entrées `Welcome` sont exclues.

## Architecture partagée

- `engine/writeup-engine.js` : chargement, parsing du frontmatter, rendu Markdown et génération du header.
- `templates/writeup-template.html` : unique structure HTML commune.
- `writeups.css` : feuille de style partagée pour toutes les fiches.
- `generators/ascii-banner.js` : générateur ASCII commun, repris du générateur DAY01.
- `config/lane-palette.js` : source de vérité des couleurs de lanes.
- `content/markdown-index.json` : correspondance entre les dossiers, leurs métadonnées et les fichiers Markdown.

## Couleurs des lanes

La palette reprend exactement les valeurs de `huntress-2026/app.js` (`LANE_COLORS`). Le moteur applique la couleur de la lane aux accents de la fiche et aux éléments de navigation. La bannière ASCII conserve volontairement le vert néon DAY01 `#00ff41`.

| Lane | Couleur |
|---|---|
| Warmups | `#ffb000` |
| Metadata Forensics | `#2f8cff` |
| Script Analysis | `#ff3b30` |
| Mobile Android | `#00d9a6` |
| Binary Reverse Engineering | `#00ff41` |
| Web Exploitation | `#8066ff` |
| Welcome (orientation, hors des 188 fiches) | `#d8ff00` |

## Règles de rédaction

- Modifier uniquement le fichier `.md` du challenge concerné.
- Chaque fiche démarre avec `## MES NOTES` et `## EXPERT` ; ajouter `## MÉDIAS` et `## CYBER` uniquement lorsqu'ils sont utiles.
- Conserver `id`, `title`, `day`, `lane` et `status` dans le frontmatter.
- Markdown standard accepté ; les fragments HTML historiques restent compatibles et sont assainis au rendu.
- Ne jamais ajouter de CSS, JavaScript, bannière ASCII ou couleur de lane dans un fichier de challenge.
- Les statuts possibles sont `verified`, `reconstructed`, `blocked` et `pending`.
- `aliasOf` signale un ancien dossier alias : ne pas le traiter comme un challenge supplémentaire.
- Les fiches dont les sections sont encore vides restent « À documenter » ; aucune solution n'est inventée.

Les sections vides ne sont pas considérées comme du contenu. Les 48 entrées de challenge ayant un `legacyFallback` continuent donc d'afficher leur contenu JSON historique jusqu'à ce qu'un véritable texte Markdown soit ajouté. Dès qu'une section contient du texte, le Markdown devient prioritaire.

Le dossier `day_30/warmups_day_30` est conservé comme alias historique de `day_30/warmups_day_30_percent_percent`. Le fichier canonique de **Percent Percent** est donc `day_30/warmups_day_30_percent_percent.md`.

Les 48 entrées de challenge présentes dans `writeup-content-catalog.json` conservent un fallback vers leur contenu JSON historique tant que leur fichier Markdown n'a pas été rédigé.
