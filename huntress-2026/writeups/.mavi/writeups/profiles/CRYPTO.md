# Cryptography — profil technique CRYPTO

## Quand le charger
Primitives cryptographiques, encodages de données cryptographiques, faiblesses mathématiques.

## Unité de preuve
Entrée, paramètres, modèle/équation, transformation ou propriété, résultat contrôlé.

## Démonstration propre à cette discipline
Distinguer encodage, hachage, MAC, chiffrement et signature. Décrire tailles, alphabet, endian, nonce/IV, clé si publiable et hypothèses utiles. Montrer calculs intermédiaires et vérification sur une entrée connue ou l’artefact.

## Axes selon la famille réelle
- **Symétrique** : Mode, bloc, IV/nonce, padding et condition d’usage.
- **Asymétrique** : Paramètres publics, relation mathématique, opération et vérification.
- **Hash / MAC** : Distinguer digest, authentification, préimage et collision, limites de preuve.

## Interprétations à éviter
Une taille hex ne prouve pas SHA-256 ; hash non déchiffrable ; ne pas confondre collision, préimage et recherche de mot de passe.

## Notes réutilisables / EXPERT
Propriété de la primitive, condition de sécurité, vérification mathématique et limite.

Ce profil indique quoi expliquer si le matériau le justifie. Il n'impose ni outils, ni étapes, ni commandes, ni techniques nouvelles. Le parcours réel et le noyau commun priment ; ne pas afficher ces rubriques comme gabarit public. Charger un profil secondaire uniquement si une autre frontière ou transformation change réellement l'explication.

## V6 — gestes de démonstration adaptés
Choix naturel : `cat` pour texte court, `xxd` si la représentation binaire importe, `base64 -d`, `base32 -d`, `tr`, `rev`, `openssl` selon la primitive ; Python pour un calcul, XOR cyclique ou parsing qui serait opaque en shell. Représenter alphabet, groupes de bits, modulo, clé et résultat intermédiaire. Base64/Base32 sont des encodages ; César/ROT sont des substitutions, pas de la cryptographie moderne. Démontrer l'inverse et les conditions de réversibilité lorsque pertinentes. Pour les fragments, distinguer ordre de concaténation et couches successives ; ne pas supprimer espaces/padding sans preuve. Ne jamais chercher des flags par brute force.

## Application V7
Appliquer CALIBRATION.md et DEMONSTRATION.md : démonstration native quand pertinente, puis code exécutable expliqué et vérifié pour toute transformation, parsing, calcul, automatisation ou logique de solveur réutilisable. Ne pas opposer Bash à Python ; choisir aussi le langage réel du matériau lorsque plus pertinent. Respecter les preuves, le scope et la palette. Aucune commande, aucun script, aucun nombre d'étapes imposé indépendamment du challenge.

## Pédagogie visuelle V8
Figures de départ : `xor, base64, rotation, pipeline` dans `reference/diagrams.html`. Bits, alphabet, tailles, paramètres, équations et sorties intermédiaires ; préciser encodage vs chiffrement. Appliquer VISUALS.md : intégrer une figure fondée sur les données du défi si cette relation est décisive ; pas de quota ni de figure générique obligatoire.
