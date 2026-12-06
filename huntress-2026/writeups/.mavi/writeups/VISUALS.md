# VISUALS — représentation technique obligatoire quand applicable (V10.1)

## Figures V10.1 : plusieurs découvertes, plusieurs représentations utiles
Ne pas s'arrêter au premier SVG trouvé : parcourir la carte des découvertes, puis associer une représentation à chaque relation importante qui demande une explication visuelle. Un seul diagramme générique client → serveur ne démontre ni les champs HTTP ni le changement d'état. Alterner figures de détail (octets, champs, calculs), flux (dépendances, contrôle, parsing), comparaison (avant/après, variante) et chronologie si pertinentes. Pas de quota ; plusieurs figures sont attendues si plusieurs mécanismes distincts le justifient. Intégrer près des preuves et commenter les valeurs. Six références nouvelles dans la galerie : `http-message`, `http-compare`, `trust-boundary`, `state-transition`, `encoding-layers`, `evidence-chain`. Les exemples sont conceptuels et non des preuves d'un challenge. Les captures réelles de résolution sont prioritaires si pertinentes et publiables ; ne pas fabriquer de captures.

## Décision de rendu, pas une option décorative
Pour chaque nouvelle notion décisive dans le périmètre demandé, identifie ce que le lecteur ne peut pas voir directement : bits, octets, adresse, état, relation, ordre, structure, flux, graphe, chronologie, comparaison ou signal. Si l'une de ces relations est nécessaire à la compréhension, **construis et intègre une représentation réelle** avant de terminer. L'absence de schéma/figure pertinent bloque VISUAL. Un paragraphe, un terminal ou une liste de réponses ne satisfait pas ce contrôle à lui seul. Un tableau technique peut satisfaire une correspondance simple ; un flux, une topologie ou une structure complexe appelle un dessin lorsque le tableau ne montre pas les relations. Pas de quota ; pour un fait ponctuel sans relation à visualiser, noter N/A avec motif concret en privé. Un PATCH limité ne déclenche pas de refonte hors périmètre.

## Choisir une représentation
Lire la rubrique visuelle du profil chargé, puis consulter uniquement la figure utile dans `reference/diagrams.html` (ID stable). `reference/pedagogy.html` montre la relation entre texte, terminal, calcul, dessin et Python. Privilégier SVG statique et HTML/CSS sémantique : légers, portables, sans API ni générateur d'images. Réutiliser les composants existants ou les structures de la galerie. Graphviz/Mermaid/Matplotlib/Pillow sont possibles si réellement disponibles et nécessaires ; exporter un SVG/PNG sûr, sans dépendance distante. Une interaction n'est utile que si changer une valeur fait comprendre une propriété ; une version statique lisible doit rester disponible. Les captures d'outils ne remplacent pas une explication ; n'utiliser que des captures réelles autorisées, anonymisées. Ne jamais inventer une capture de Ghidra, de Burp ou de verdict.

| Question | Figure de référence |
|---|---|
| Comment les bits changent ? | `xor`, `base64`, `rotation` |
| Où se trouve une valeur ? | `layout`, `memory` |
| Quel ordre / quelles branches ? | `pipeline`, `assembly`, `decision` |
| Qui communique avec qui ? | `sequence`, `topology` |
| Quels droits / dépendances ? | `graph`, `matrix` |
| Quand les événements arrivent-ils ? | `timeline` |
| Quel canal ou quel signal ? | `pixels`, `signal` |

## Construction en cinq gestes
- Définir la relation à comprendre et les valeurs attestées (ou exemple neutre clairement pédagogique). Choisir des labels précis, unités, sens de lecture et légende. Une flèche n'est pas une causalité si la preuve établit seulement une corrélation.
- Reprendre le squelette utile de la galerie. Remplacer toutes les valeurs d'exemple par les valeurs du mécanisme traité ; vérifier chaque calcul, offset, dimension, ordre des octets et lien. Si une valeur manque, ne pas l'inventer : schéma conceptuel indiqué comme tel ou demander la source.
- Intégrer au bon endroit, près de la commande et du paragraphe qui expliquent la relation. Introduire ce qu'il faut regarder puis lire précisément le résultat. Éviter la répétition de tableaux et dessins identiques sans valeur supplémentaire. Ne pas transformer le récit en galerie de cartes.
- Rendu : thème et accent de la plateforme/lane via PALETTE.md, surlignages sémantiques conservés, contraste suffisant ; les labels et formes portent le sens même sans couleur. SVG `viewBox`, largeur adaptable, titres/descriptions accessibles, identifiants uniques pour title/desc/markers, texte lisible mobile. HTML échappé correctement ; pas de script arbitraire, foreignObject, événement inline, ressource distante ou référence à un fichier privé. Si SVG inline est filtré par le renderer, utiliser l'asset SVG sûr autorisé et `<img>` avec alt ; à défaut HTML/CSS supporté. Ne jamais désactiver la sanitisation. Toute modification du moteur partagé doit être autorisée.
- Contrôler le DOM réellement servi sur 127.0.0.1:4173 : présence de chaque figure, texte visible, absence de clipping/overflow, référence des assets correcte, taille mobile et desktop, contraste, bloc dépliable si volumineux. Contrôler les sources SVG et leurs métadonnées contre les fuites. Générateurs et captures de contrôle dans tool_think ; seules les figures publiques nécessaires restent dans les assets publics canoniques. Ne pas copier toute la galerie dans le site.

## Gate VISUAL (privé)
Pour chaque notion complexe en scope : `notion | preuve/valeurs | figure ID ou asset | relation expliquée | rendu vérifié / bloqué`. Si N/A, préciser le fait simple qui ne nécessite pas de figure. Si une figure nécessaire manque ou n'est pas affichée, statut review ou needs_sources selon le blocage, jamais terminé. Pas de quota d'images, pas de fausse capture ni de validation sur la seule présence d'une balise SVG. Pour un PATCH de terminal ou autre périmètre exclusif, vérifier seulement la partie autorisée ; signaler les lacunes hors scope sans modifier.
