# Audit visuel — template commun des write-ups

Date : 20 novembre 2026

Cette passe traite le rendu commun des write-ups sans réécrire les textes
originaux, les commandes, les réponses ou les notes de SHA1-Hulud.

## Corrections intégrées

- Une grille unique est appliquée aux fiches : largeur de lecture, titres,
  paragraphes, listes, tableaux, commandes, sorties et notes personnelles.
- Les titres `##` hérités des anciens HTML ne sont plus rendus à l'écran.
- Les niveaux de titres sont différenciés par taille, marge, filet et couleur,
  sans répéter artificiellement le numéro de section.
- La légende est lisible en thème sombre et clair. Les six couleurs restent
  stables : observation (bleu), hypothèse (jaune), déclic (violet), fausse
  piste (rouge), changement de stratégie (orange), validation (vert).
- Les encadrés sont normalisés. Leur libellé est analysé dans le rendu pour
  appliquer la couleur sémantique correspondante ; « Hypothèse correcte » est
  donc jaune, pas vert.
- Les surlignages automatiques sont limités à huit passages répartis dans la
  fiche, deux maximum par catégorie. Les surlignages éditoriaux déjà présents
  restent inchangés.
- Les espaces inutiles ont été réduits : les paragraphes, listes, annotations
  et notes personnelles utilisent toute la colonne disponible, qui se
  recalcule avec la fenêtre. Les commandes restent dans cette même colonne et
  défilent seulement lorsqu'une longue valeur l'impose.
- Les blocs TEXT, Bash, Python, JSON et sorties reçoivent un badge de langage
  commun. Un extrait Python qui dépend d'un contexte externe est marqué
  `PYTHON · EXTRAIT`, et les commandes contenant des valeurs à remplacer sont
  marquées `MODÈLE` au lieu d'être présentées comme exécutables telles quelles.
- Le journal horodaté porte maintenant le libellé « JOURNAL EMBARQUÉ · ARCHIVE
  DU WRITE-UP » pour indiquer sa provenance dans la fiche.
- Le marqueur du jour répété dans les anciens en-têtes est dédoublonné dans le
  rendu. Le bouton « Lire le writeup complet » en tête de fiche est masqué,
  tandis que le lien interne unique de la table des matières est conservé.
- Les libellés de navigation français utilisent « Chronos de validation » et
  « Comment je l’ai résolu ». Les termes officiels présents dans les commandes
  ou les réponses du Game Master restent volontairement intacts.
- Les lignes de validation distinguent maintenant le gain de la validation
  (`+10 pts`) du cumul archivé (`cumul 20 Pts`) afin d'éviter la confusion.
- L'opacité des deux matrices d'arrière-plan et de la pluie Matrix intégrée a
  été réduite pour que le texte reste prioritaire.
- Le bandeau ASCII, le menu terminal et les tableaux se reflowent sur tablette,
  mobile et zoom navigateur ; aucun grand bloc ne sert de rail de mise en page.
- Au-delà de 1800 px, la colonne de lecture est plafonnée à 2200 px et centrée
  entre l'index et la table des matières. À l'intérieur, les textes et les
  blocs remplissent cette colonne au lieu de rester tassés dans un rail fixe.
- Les blocs de code suivent maintenant un rendu Markdown commun : largeur
  calculée sur toute la colonne disponible, fond sombre stable, badge de langage
  discret et coloration syntaxique existante conservée. Les séries de
  commentaires numérotés (`# 1.`, `# 2.`, etc.) sont découpées en étapes
  séparées, chaque commentaire servant de titre à son propre bloc de code.
  Les commentaires consécutifs en fin de bloc sont également présentés comme
  des notes distinctes. Cette transformation ne modifie pas les sources
  originales et compacte
  uniquement les lignes vides répétées dans le rendu.

## Limite volontaire sur le contenu technique

Les placeholders, tokens conservés localement et extraits Python incomplets
restent ceux de l'archive. Ils sont signalés visuellement, mais aucune URL,
valeur attribuée, sortie ou fonction de session n'a été inventée pour donner
une fausse impression de reproductibilité. Une version autonome des scripts
nécessite les artefacts et les choix éditoriaux de l'auteur.

## Validation

- `node --check website/huntress-2026/writeups/writeups.js` : OK.
- 18 write-ups avec contenu ont été parcourus aux largeurs 1440, 1024, 768 et
  390 px après la dernière passe : aucun débordement de page ni fiche vide.
- La matrice précédente de référence a couvert ces 18 fiches sur 12 largeurs,
  de 2560 à 320 px, avec zéro cas d'overflow détecté.
- La page Welcome Robots a été contrôlée après rechargement sans erreur ni
  avertissement console, avec le dédoublonnage du jour, les titres sans `##`,
  la légende contrastée et les couleurs d'annotation vérifiées dans le DOM.
- Le bloc `BASH` multi-étapes de Welcome Robots produit cinq étapes distinctes
  (`1. récupérer l'ID officiel` à `5. valider`) ; les blocs sans commentaires
  restent unitaires. À 3440 px, la fiche exploite toute la largeur de sa
  colonne responsive sans dépasser la fenêtre.
- Dans Read the Rules, l'étape « Je cherche uniquement un flag unique et
  vérifiable » sépare maintenant la commande et ses deux commentaires de
  décision en trois surfaces lisibles.
- Dans A Little Based, les blocs de code Python affichent désormais `SCRIPT`
  (ou `SCRIPT · MODÈLE`) pour décrire leur rôle dans le write-up ; la classe
  Python reste conservée afin de ne pas perdre la coloration syntaxique.
  Les blocs Bash, PowerShell et OUTPUT gardent leurs libellés propres.

## Fichiers centraux

- `writeups.js` : normalisation sémantique, localisation, surlignage et
  enrichissement des badges de code.
- `writeups.css` : contrat visuel responsive partagé par tous les write-ups.
- `index.html` : cache-busters de la feuille et du moteur de rendu.

Captures de contrôle :

- `audit-welcome-final-1440b.png`
- `audit-welcome-final-390.png`
- `audit-welcome-writeup-body.png`
- `audit-wide-3440-final.png`
- `audit-section04-full-column-3440.png`
- `audit-code-after-3440-final.png`
- `audit-a-little-based-script-3440.png`

## Passe de référence A Little Based — Mes Notes

- Le contenu éditorial de cette passe reste limité à `A Little Based` en mode
  `Mes Notes`; le mode Expert et les autres contenus ne sont pas modifiés.
  La présentation, elle, est maintenant le template partagé de la section.
- Les chapitres `02.1` et `07.1` remplacent les anciennes numérotations `02
  bis` et `07 bis`.
- La narration, les tableaux et les blocs techniques utilisent maintenant toute
  la colonne responsive réellement disponible ; aucune largeur fixe de 88 ou
  118 caractères ne recrée une zone vide sur les grands écrans.
- Les étapes utilisent des surfaces plus légères : filet, accent latéral et
  espacement régulier, sans empiler des cartes vertes opaques.
- Les résultats techniques vérifiés dans `pwn/huntress_2027/day_01/warmups_day_01`
  concordent avec la fiche : 148 octets, SHA-256
  `18a470c3708678d69c1fb0a39e6b94b875b07e323f5f104c1662179c2f9632fa`, et
  `dashing-tent-mosaic-17` pour le Single Solve. Le PoC local renvoie ce slug
  après décodage strict.

### Contrôle final de cette référence et promotion du template

- Captures pleine page : `audit-a-little-based-reference-full-1440-final.png`
  , `audit-a-little-based-reference-full-1080-final.png`,
  `audit-a-little-based-reference-full-768-final.png` et
  `audit-a-little-based-reference-full-390-final.png`, complétées par
  `audit-a-little-based-reference-generic-3440.png` et
  `audit-a-little-based-reference-generic-1440.png` après promotion du contrat
  visuel partagé.
- Le contrôle DOM a été rejoué à 3440×1440, 1920×1080, 1440×900,
  1080×900, 768×1024, 390×844 et 360×780 : aucune largeur de document ou de
  colonne de détail ne déborde, et aucun élément de notes ne sort de sa zone
  de mise en page. Les seules largeurs supérieures observées sont des lignes
  de code longues dans leur défilement horizontal prévu.
- Les zooms simulés à 125 % et 150 % conservent la colonne de détail sans
  débordement horizontal. Le thème clair conserve également les contrastes et
  les filets de la référence.
- La console navigateur ne remonte aucune erreur après chargement de la fiche.
- Le contenu de `A Little Based` reste dans son fichier d'override, mais sa
  présentation n'est plus ciblée par un slug : le contrat visuel est désormais
  partagé par tous les modes et tous les write-ups.
- Les codeblocks utilisent maintenant un fond noir commun et remplissent la
  largeur de leur colonne responsive. Les lignes longues restent défilables
  dans le bloc, sans élargir la page.

