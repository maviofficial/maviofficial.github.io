# Mobile Security — profil technique MOBILE

## Quand le charger
Android/iOS, APK/IPA, permissions, stockage, communication et code natif.

## Unité de preuve
Package/identité, manifest ou entitlements, composant, code, donnée/flux, décision et limite.

## Démonstration propre à cette discipline
Lire configuration, classe/méthode ou symbole et ressource réelle. Expliquer la surface et son contexte OS, suivre les transformations et les variantes/splits. Séparer observation statique et comportement appareil.

## Axes selon la famille réelle
- **Android** : Manifest, composant, permissions, DEX/smali, ressource et données.
- **iOS** : Entitlements, Info.plist, Mach-O, classes et stockage pertinent.
- **JNI / transport** : Frontière Java/native ou app/service ; prouver la donnée et le contexte.

## Interprétations à éviter
Exported ne prouve pas accès effectif ; décompilation approximative ; ne pas installer un APK hostile ou contacter un endpoint privé.

## Notes réutilisables / EXPERT
Frontières des composants, stockage et permissions, contrôle de version.

Ce profil indique quoi expliquer si le matériau le justifie. Il n'impose ni outils, ni étapes, ni commandes, ni techniques nouvelles. Le parcours réel et le noyau commun priment ; ne pas afficher ces rubriques comme gabarit public. Charger un profil secondaire uniquement si une autre frontière ou transformation change réellement l'explication.

## V6 — gestes de démonstration adaptés
Choisir `unzip`, apktool, jadx, aapt ou lecture des ressources selon la preuve ; ne pas imposer manifest → code → donnée si le mécanisme ne passe pas par le manifest. Montrer la classe/méthode, les données réelles et la transformation, avec une commande native quand possible. Un schéma des composants, intents ou frontière JNI aide à comprendre les relations. Statique n'implique pas comportement exécuté, pas d'installation d'APK non sûr sous WSL.

## Application V7
Appliquer CALIBRATION.md et DEMONSTRATION.md : démonstration native quand pertinente, puis code exécutable expliqué et vérifié pour toute transformation, parsing, calcul, automatisation ou logique de solveur réutilisable. Ne pas opposer Bash à Python ; choisir aussi le langage réel du matériau lorsque plus pertinent. Respecter les preuves, le scope et la palette. Aucune commande, aucun script, aucun nombre d'étapes imposé indépendamment du challenge.

## Pédagogie visuelle V8
Figures de départ : `graph, sequence, pipeline` dans `reference/diagrams.html`. Manifest, composants, intents, permissions, stockage, frontières JNI ; dessiner le chemin attesté de la donnée. Appliquer VISUALS.md : intégrer une figure fondée sur les données du défi si cette relation est décisive ; pas de quota ni de figure générique obligatoire.
