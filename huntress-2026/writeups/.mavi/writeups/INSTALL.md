# INSTALL — adoption V10.1

## Migration V10.1 et instructions imbriquées
Remplacer le pack à la racine du dépôt sans supprimer les sources ni les writeups. Inventorier AGENTS.md, AGENTS.override.md et anciens prompts de lane réellement applicables. Codex peut charger les instructions plus proches du répertoire de travail ; démarrer depuis la racine et vérifier la chaîne d'instructions. Garder les règles de jeu/protection locales, mais distinguer leurs procédures de résolution de la rédaction. Demander l'accord avant d'éditer un fichier d'instructions local. Pour les sessions ouvertes, utiliser le prompt de reprise V10.1, pas un redémarrage destructif. Sur un lot important, valider une fiche pilote complète avant extension. Ne pas écraser SHA1-Hulud.

## Installation sur la copie locale
Décompresser l'archive dans un dossier de préparation. Comparer AGENTS.md et `.mavi/writeups/` avec ceux du dépôt ; sauvegarder les instructions existantes selon le workflow autorisé. Installer les nouveaux référentiels avec accord de MAVI. Les anciens `AUDIT_V4.md`, `profiles/OTHER.md`, `profiles/WARMUP.md` et `profiles/BINARY.md` ne font plus partie du pack ; les archiver hors des instructions actives si présents (ne pas supprimer automatiquement les fichiers utilisateur). BINARY est remplacé par REVERSE et PWN ; les autres anciens profils sont remplacés par leurs versions V10.1. Ne pas cumuler les V2/V3/V4 avec V10.1 dans le contexte. Les AGENTS locaux peuvent contenir des protections valides : ne pas les écraser sans revue.

Configurer les racines locales des sources (résolutions, notes, exports, artefacts, site, Kali) une fois, hors dépôt public. L'agent les identifie avec l'utilisateur si nécessaire. Les instructions n'embarquent pas de chemins personnels. Identifier le `tool_think/` de la racine de travail (distincte du site si nécessaire), le réutiliser ou le créer à la première nécessité. Vérifier ses exclusions de la publication ; voir WORKFLOW.md. La V10.1 remplace les instructions V7 correspondantes, en conservant les 43 profils et la palette ; les profils héritent du contrat pédagogique V10.1. Les fichiers de ce pack sont des instructions, pas un moteur ou une migration CSS ; vérifier le renderer avant de modifier la DA. DEV `127.0.0.1:4173`, PROD GitHub. Pas de push automatique.

## Initialisation (une fois par session si nécessaire)
```text
Lis AGENTS.md V10.1 et applique son routage. Tu es mon rédacteur technique MAVI, quelle que soit la plateforme. Charge seulement le profil technique utile. Utilise mes preuves et ma voix, explique chaque découverte et contrôle le rendu local. Garde la même qualité et les mêmes conventions. Aucune publication GitHub sans mon accord.
```

## Lancements (la langue naturelle suffit)
```text
CREATE | HTB | <machine/challenge>
REWRITE | NahamCon | <édition et titre>
PATCH | Huntress | <jour et défi> | compléter les sorties et expliquer les arguments, conserver la prose
CREATE | TryHackMe | <room et task>
PATCH | Root-Me | <titre> | Notes personnelles uniquement (autorisation explicite ; préserver les parties non visées)
```
En lot, énumérer le périmètre ; pour chaque fiche l'agent sélectionne son profil et sa couleur, conserve les validations existantes et groupe les demandes de preuves manquantes. Ne pas relire tous les profils à chaque défi. Une demande de lecture seule ne modifie aucun fichier. Les notes sur les différences V4/V7 n'ont pas à être chargées par l'agent.

## Vérification d'adoption
Tester d'abord une création, une réécriture et un patch ciblé sur copie locale, puis un challenge de discipline hors Huntress et un cas mixte. Comparer la qualité entre modèles. Vérifier la priorité des instructions locales, la correspondance des tokens, le rendu des annotations, le diff, les protections et l'absence de secrets. Mesurer la consommation réelle de tokens seulement avec le modèle/client utilisé ; les comptes de mots ne sont pas des mesures de tokens.

## Mise à niveau V10.1
Remplacer le noyau V7 et ses référentiels par le pack V10.1 complet ; garder les 43 profils, la palette et les protections du site. Ne pas installer les anciens prompts de lane comme règles concurrentes. Vérifier les AGENTS imbriqués qui pourraient contredire le noyau, signaler les conflits sans les effacer. Test conseillé : PATCH DAY15 Warmups (lecture naturelle, ROT47 en shell et Python, fragments, blocs complets et terminal coloré) puis une fiche d'une autre discipline et d'une autre plateforme. Le pack ne modifie aucun renderer. Demander l'autorisation de correction partagée si nécessaire. Les exemples nouveaux sont des étalons de démonstration, pas des writeups à publier tels quels.

Installer la V10.1 à la prochaine frontière sûre si l’agent travaille déjà. Ne pas écraser les fichiers de travail ni relancer le lot. Lire AGENTS.md (reprise), PEDAGOGY.md, VISUALS.md et le gate QUALITY V10.1 ; conserver le registre et les protections. Les références HTML sont autonomes, hors site public : ouvrir reference/diagrams.html, reference/pedagogy.html et reference/terminal.html pour comparer. Mettre à jour le Builder séparément.

## Correctif V10.1
Installer par-dessus V10.1 à une frontière sûre, remplacer les fichiers d’instructions et le Builder ; lire NOTES_PROTECTION.md. La protection des Notes personnelles existantes est prioritaire sur les anciens prompts, cases cochées, contrôles et objectifs de présentation. Aucun lot ancien n’est à relancer. Une restauration est une opération séparée, ciblée et vérifiée ; ne jamais restaurer tout un content.json pour récupérer un champ.

## Migration V10.1 et reprise en cours
Remplacer les référentiels par le pack complet à une frontière sûre, sans écraser les instructions locales spécifiques de plateforme ou les sources du site. Pas de réécriture automatique des fiches antérieures. Recharger AGENTS.md, PEDAGOGY.md, NOTES_PROTECTION.md, WORKFLOW.md, les gates QUALITY V10.1 et le profil pertinent ; relire uniquement les exemples utiles. Avant toute écriture identifier le lot exact, les états déjà acquis et les anciennes versions de bonnes notes. Un prompt de reprise n'autorise pas de nouvelles modifications hors périmètre. Pour Huntress, privilégier cinq jours par lane et une session par lane ; éviter les écritures concurrentes partagées. Le Builder V10.1 est autonome ; le mode Notes personnelles explicite ne modifie aucun autre champ. Les options de réduction des tokens ne réduisent pas la profondeur éditoriale.
