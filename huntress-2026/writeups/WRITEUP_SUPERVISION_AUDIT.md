# Supervision des write-ups Huntress

Date de départ : 21 novembre 2026.

## Périmètre réellement inventorié

- 31 jours et 190 dossiers de challenges dans `WRITEUP`.
- 18 fiches possèdent actuellement un contenu publiable.
- 172 dossiers ont des sources ou preuves locales, mais aucune fiche publiée.
- Les sources auditées sont `D:\mika\BNIA\huntress_2027`,
  `D:\mika\BNIA\pwn\huntress_2027`, les dossiers locaux du workspace et
  `WRITEUP`.
- Le détail machine lisible se trouve dans `WRITEUP_TRACKING.json`; le tableau
  humain se trouve dans `WRITEUP_TRACKING.md`.

## Limite de versionnement

Le workspace et ses parents accessibles ne contiennent pas de dossier `.git`.
Il est donc impossible de produire un véritable `git status` ou de restaurer
une révision par commit. Les comparaisons récentes sont faites en lecture seule
avec `git diff --no-index` contre les copies `_site-audit-*` et `backups` déjà
présentes. Aucun fichier existant n'est écrasé à partir de ces sauvegardes.

## État éditorial initial

- Références protégées : `A Little Based` pour Mes Notes et `Welcome Robots`
  pour Expert.
- Les cinq fiches Day 02 publiées ne contiennent initialement que le mode
  Expert ; leurs notes personnelles courtes ne constituent pas encore un mode
  Mes Notes complet.
- Les cinq fiches Day 03 possèdent un mode Mes Notes très court (un seul titre,
  environ 755 à 1 014 caractères HTML dans la source générée) et doivent être
  reprises challenge par challenge.
- Les autres fiches publiées restent en état `to_verify` tant que flags,
  `answer_id`, scripts, outputs et verdicts n'ont pas été confrontés aux
  preuves locales.
- Les recherches automatiques de formulations IA n'ont pas trouvé les phrases
  interdites les plus explicites dans les 18 fiches rendues. Ce contrôle ne
  remplace pas la lecture éditoriale individuelle.

## État visuel initial

Les 18 fiches publiées ont été ouvertes individuellement dans le navigateur.

- À 3440×1440, la colonne narrative et les codeblocks utilisent leur largeur
  disponible ; aucun document ni panneau de détail ne déborde.
- À 390×844, aucune fiche ne crée de débordement horizontal hors des zones de
  défilement prévues pour le code et les tableaux.
- Tous les codeblocks contrôlés utilisent le fond noir du template Mavi.
- Le thème clair conserve désormais un texte clair sur le fond noir des blocs
  (`rgb(217, 232, 219)` sur `rgb(0, 0, 0)`) et le badge terminal reste
  contrasté.
- Les contrôles restent à rejouer après chaque lot éditorial.

## Lot actif 01

Un challenge complet est attribué à chaque agent, sans modification des styles
ou composants partagés :

1. `day_02/warmups_day_02` — Half a Turn.
2. `day_02/metadata_forensics_day_02_looks_can_be_deceiving` — Looks Can Be
   Deceiving.
3. `day_02/mobile_android_day_02_deep_link_drift` — Deep Link Drift.

Le superviseur principal reconstruit ensuite les JSON générés, contrôle les
preuves rapportées et valide le rendu dans le navigateur avant de passer au lot
suivant.

## Règles de publication appliquées

- Aucun flag ou verdict n'est publié sans correspondance avec une preuve locale
  ou un résultat Game Master archivé.
- Une reconstruction est explicitement nommée comme telle.
- Aucun token, cookie, mot de passe ou secret n'est copié dans le site ou les
  rapports.
- Les agents de challenge ne modifient ni `writeups.css`, ni `writeups.js`, ni
  les manifests JSON générés.
- Les sources éditoriales restent dans le dossier du challenge ; le template
  visuel est centralisé.
