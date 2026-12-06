# Active Directory — profil technique AD

## Quand le charger
AD DS, Kerberos, LDAP, GPO, relations de confiance et droits de domaine.

## Unité de preuve
Principal/SID, objet et domaine, permission ou relation, protocole, décision et contexte obtenu.

## Démonstration propre à cette discipline
Lire les relations réellement collectées, expliquer les attributs ou ACE significatifs, la chaîne de confiance, le rôle des tickets lorsque pertinent et la preuve de chaque transition. Dessiner un graphe étiqueté, jamais un chemin décoratif.

## Axes selon la famille réelle
- **Kerberos** : Principal, SPN, tickets et service, sans publier de matériel d’authentification.
- **LDAP / ACL** : DN, SID, attribut et droit précis ; expliciter héritage et scope.
- **GPO / Trust** : Lier la configuration au domaine ou à l’unité concernée et au comportement établi.

## Interprétations à éviter
Un edge de graphe n’est pas une exécution ; distinguer domaine, forêt, local et cloud ; aucune valeur de ticket ou secret public.

## Notes réutilisables / EXPERT
Délégation, droits d’objet, dépendances de confiance, défense et journalisation.

Ce profil indique quoi expliquer si le matériau le justifie. Il n'impose ni outils, ni étapes, ni commandes, ni techniques nouvelles. Le parcours réel et le noyau commun priment ; ne pas afficher ces rubriques comme gabarit public. Charger un profil secondaire uniquement si une autre frontière ou transformation change réellement l'explication.

## Application V7
Appliquer CALIBRATION.md et DEMONSTRATION.md : démonstration native quand pertinente, puis code exécutable expliqué et vérifié pour toute transformation, parsing, calcul, automatisation ou logique de solveur réutilisable. Ne pas opposer Bash à Python ; choisir aussi le langage réel du matériau lorsque plus pertinent. Respecter les preuves, le scope et la palette. Aucune commande, aucun script, aucun nombre d'étapes imposé indépendamment du challenge.

## Pédagogie visuelle V8
Figures de départ : `graph, matrix` dans `reference/diagrams.html`. Principaux, groupes, ACL et relations de confiance ; nommer le droit et le sens des liens, pas de graphe d’attaque inventé. Appliquer VISUALS.md : intégrer une figure fondée sur les données du défi si cette relation est décisive ; pas de quota ni de figure générique obligatoire.
