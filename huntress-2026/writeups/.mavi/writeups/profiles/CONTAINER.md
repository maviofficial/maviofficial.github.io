# Container Security — profil technique CONTAINER

## Quand le charger
Docker, Kubernetes, images, namespaces, mounts, capabilities, RBAC.

## Unité de preuve
Image/workload, configuration, identité, isolation, opération et frontière effective.

## Démonstration propre à cette discipline
Lire Dockerfile/manifeste ou inspect capturé, expliquer couche, namespace, volume, capability, security context ou service account concerné. Comparer droits dans workload et hôte, montrer la portée réelle.

## Axes selon la famille réelle
- **Image** : Digest, couches et fichiers réellement contenus.
- **Runtime** : UID, namespace, mounts et capabilities effectifs.
- **Kubernetes** : Service account, Role/Binding, namespace et admission.

## Interprétations à éviter
Root dans conteneur ≠ root hôte ; tag image ≠ digest ; montage déclaré ≠ accès démontré.

## Notes réutilisables / EXPERT
Isolation, RBAC, provenance image et configuration minimale.

Ce profil indique quoi expliquer si le matériau le justifie. Il n'impose ni outils, ni étapes, ni commandes, ni techniques nouvelles. Le parcours réel et le noyau commun priment ; ne pas afficher ces rubriques comme gabarit public. Charger un profil secondaire uniquement si une autre frontière ou transformation change réellement l'explication.

## Application V7
Appliquer CALIBRATION.md et DEMONSTRATION.md : démonstration native quand pertinente, puis code exécutable expliqué et vérifié pour toute transformation, parsing, calcul, automatisation ou logique de solveur réutilisable. Ne pas opposer Bash à Python ; choisir aussi le langage réel du matériau lorsque plus pertinent. Respecter les preuves, le scope et la palette. Aucune commande, aucun script, aucun nombre d'étapes imposé indépendamment du challenge.

## Pédagogie visuelle V8
Figures de départ : `layout, topology, matrix` dans `reference/diagrams.html`. Couches, namespaces, mounts, capabilities, RBAC et limites d’isolation, selon preuves. Appliquer VISUALS.md : intégrer une figure fondée sur les données du défi si cette relation est décisive ; pas de quota ni de figure générique obligatoire.
