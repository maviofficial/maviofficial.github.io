# PALETTE — système de couleurs MAVI V5

## Trois couches indépendantes
1. Plateforme : fond, surfaces, navigation, marque. Elle ne recolore pas tous les writeups de la même couleur. Les thèmes proposés ci-dessous sont des choix MAVI, pas des couleurs officielles des plateformes.
2. Discipline : accent stable du catalogue, identique sur HTB, THM, Root-Me, NahamCon et nouveaux sites. Pour Huntress existant, priorité au mapping historique des lanes afin de ne pas dégrader les writeups déjà faits. La couleur de catégorie peut être affichée sur l'index secondaire sans remplacer la lane. Une migration future du système historique exige une demande distincte.
3. Annotation : sens de l'observation, hypothèse, méthode, stratégie, fausse piste, déclic, validation, source ; ne dépend ni de la discipline ni de la plateforme. Syntax highlighting et sorties console sont une quatrième couche fonctionnelle distincte. Un échec ne devient jamais vert parce que la discipline est Reverse.

## Thèmes de navigation (dark, choix de conception à intégrer)
| Plateforme | Fond | Surface | Surface haute | Accent navigation | Texte |
|---|---|---|---|---|---|
| Huntress | `#000000` | `#101510` | `#142820` | `#4DFF7C` | `#E5F5E9` |
| HTB | `#0F161F` | `#141E2C` | `#19283A` | `#A1C7F5` | `#E3EDF9` |
| TryHackMe | `#101521` | `#161C29` | `#1D232B` | `#FCA5A5` | `#F2E9EC` |
| Root-Me | `#110E1A` | `#1B1728` | `#201A32` | `#C4B5FD` | `#EEE8FA` |
| NahamCon | `#151018` | `#211622` | `#251B28` | `#FCD34D` | `#F7EAF2` |

Huntress garde son rendu Matrix, ASCII et laneColors existants ; les nouvelles valeurs de surface ne sont pas une instruction de migration. HTB conserve le fond bleu nuit déjà observé ; le vert de marque éventuel reste un repère de navigation, jamais l'accent unique des catégories. Les thèmes THM/Root-Me/NahamCon sont des propositions inédites, à comparer au renderer local existant avant intégration. Ne pas modifier une page protégée ni injecter des valeurs dans chaque article.

## Catalogue des accents de discipline
`accent` = bordure, badge, repère, bannière si le renderer le prévoit ; `accent-text` = premier plan lisible sur les surfaces sombres de référence. Les valeurs sont des tokens fixes, non des couleurs aléatoires par fiche. Les contrastes sont calculés sRGB/WCAG pour les surfaces listées, pas une certification du site réel. Les différences de teinte ne suffisent pas à distinguer 43 catégories : toujours afficher leur libellé et si utile une icône. Ne pas utiliser du texte clair sur un fond accent clair : fond accent avec texte sombre vérifié, ou badge fond neutre avec texte accent-text.

| ID | Discipline | Accent | Accent-text |
|---|---|---|---|
| `WEB` | Web Exploitation | `#8066FF` | `#917AFF` |
| `API` | API Security | `#38BDF8` | `#38BDF8` |
| `LINUX` | Linux Security | `#FACC15` | `#FACC15` |
| `WINDOWS` | Windows Security | `#60A5FA` | `#60A5FA` |
| `PRIVESC` | Privilege Escalation | `#FB923C` | `#FB923C` |
| `AD` | Active Directory | `#C084FC` | `#C084FC` |
| `REVERSE` | Reverse Engineering | `#00FF41` | `#00FF41` |
| `PWN` | Binary Exploitation | `#F472B6` | `#F472B6` |
| `MALWARE` | Malware Analysis | `#FF647C` | `#FF647C` |
| `FORENSICS` | Digital Forensics | `#0EA5E9` | `#0EA5E9` |
| `MEMORY` | Memory Forensics | `#818CF8` | `#818CF8` |
| `CRYPTO` | Cryptography | `#FBBF24` | `#FBBF24` |
| `STEGO` | Steganography | `#2DD4BF` | `#2DD4BF` |
| `MOBILE` | Mobile Security | `#00D9A6` | `#00D9A6` |
| `OSINT` | OSINT | `#A3E635` | `#A3E635` |
| `CLOUD` | Cloud Security | `#22D3EE` | `#22D3EE` |
| `CONTAINER` | Container Security | `#06B6D4` | `#06B6D4` |
| `OT_ICS` | OT / ICS Security | `#EAB308` | `#EAB308` |
| `IOT` | IoT Security | `#84CC16` | `#84CC16` |
| `AI_LLM` | AI / LLM Security | `#E879F9` | `#E879F9` |
| `BLUE_DFIR` | Blue Team / DFIR | `#3B82F6` | `#4B8CF7` |
| `THREAT_HUNTING` | Threat Hunting | `#34D399` | `#34D399` |
| `NETWORK` | Network Security | `#7DD3FC` | `#7DD3FC` |
| `WIRELESS` | Wireless Security | `#F0ABFC` | `#F0ABFC` |
| `FIRMWARE` | Hardware / Firmware Security | `#D6A36B` | `#D6A36B` |
| `VIRTUALIZATION` | Virtualization Security | `#A5B4FC` | `#A5B4FC` |
| `IAM` | Identity / IAM Security | `#FDBA74` | `#FDBA74` |
| `PASSWORD` | Password / Authentication Security | `#FDA4AF` | `#FDA4AF` |
| `CODE_REVIEW` | Secure Code Review | `#C4B5FD` | `#C4B5FD` |
| `SUPPLY_CHAIN` | Software Supply Chain Security | `#BEF264` | `#BEF264` |
| `DEVSECOPS` | DevSecOps / CI/CD Security | `#67E8F9` | `#67E8F9` |
| `DETECTION` | Detection Engineering | `#5EEAD4` | `#5EEAD4` |
| `INCIDENT_RESPONSE` | Incident Response | `#FB7185` | `#FB7185` |
| `THREAT_INTEL` | Threat Intelligence | `#D8B4FE` | `#D8B4FE` |
| `EMAIL` | Email / Phishing Analysis | `#FCD34D` | `#FCD34D` |
| `DATABASE` | Database Security | `#A78BFA` | `#A78BFA` |
| `RADIO` | Radio / SDR Security | `#F9A8D4` | `#F9A8D4` |
| `BLOCKCHAIN` | Blockchain / Smart Contract Security | `#F59E0B` | `#F59E0B` |
| `METADATA` | Metadata & File Formats | `#2F8CFF` | `#318DFF` |
| `SCRIPT` | Script Analysis / Deobfuscation | `#FF3B30` | `#FF4B41` |
| `ADVERSARY_EMULATION` | Adversary Emulation / Purple Team | `#E58CA8` | `#E58CA8` |
| `HARDENING` | Security Architecture / Hardening | `#99F6E4` | `#99F6E4` |
| `PROGRAMMING` | Programming / Logic & Algorithms | `#D9F99D` | `#D9F99D` |

## Lanes Huntress historiques (exception explicite)
| Lane officielle | Accent historique |
|---|---|
| welcome | `#D8FF00` |
| warmups | `#FFB000` |
| metadata-forensics | `#2F8CFF` |
| script-analysis | `#FF3B30` |
| mobile-android | `#00D9A6` |
| binary-reverse-engineering | `#00FF41` |
| web-exploitation | `#8066FF` |

Ces couleurs correspondent à la lecture précédente de `laneColors` ; vérifier les valeurs réellement présentes avant changement. Ne pas appliquer une recoloration globale à Huntress. Warmups/welcome ne sont pas des profils techniques universels. Si le violet ou rouge historique manque de contraste comme texte, utiliser une variante textuelle éclaircie via token, sans changer l'accent décoratif. Préserver la bannière ASCII verte quand le renderer l'exige.

## Surlignage sémantique commun
L'archive de référence contient les attributs `data-annotation-kind` ci-dessous. Préserver ces attributs et leurs styles existants dans les pages déjà faites ; les couleurs suivantes sont une proposition de standard MAVI pour les nouveaux renderers. Les valeurs d'origine exactes des annotations ne sont pas déductibles du seul HTML de l'archive : lire le CSS réel avant de migrer. Une observation doit rester distincte d'une hypothèse et une validation ne doit jamais être une fausse piste.

| Kind existant ou proposé | Sens | Accent |
|---|---|---|
| `observation` | fait observé, liste bleue existante | `#60A5FA` |
| `hypothesis` | hypothèse à vérifier | `#FBBF24` |
| `strategy` | choix ou adaptation | `#C084FC` |
| `false-lead` | piste écartée, échec réel | `#FB7185` |
| `insight` | déclic, relation comprise | `#2DD4BF` |
| `validation` | résultat confirmé par preuve | `#4ADE80` |
| `source` | extrait de code / provenance | `#94A3B8` |
| `method` | méthode / commande | `#7DD3FC` |
| `classification` | classification étayée | `#F0ABFC` |
| `step` | structure narrative neutre | `#CBD5E1` |
| `warning` (extension si supportée) | limite, incertitude, précaution | `#FDBA74` |

Chaque annotation possède aussi un libellé explicite ; ne pas colorer tout le texte. Préserver le surlignage de l'élément précis (octet, ligne, champ, branche) qui fait avancer l'enquête. La coloration syntaxique des `code-token` ou du renderer doit rester distincte : mots-clés, chaînes, nombres, commentaires, sorties. Pas de CSS par challenge, pas de styles inline générés en masse, pas de duplication des palettes dans les JSON de contenu.

## Intégration
Utiliser une table centrale de correspondance ID→token dans l'infrastructure existante, ou proposer un module de design tokens si absent. Cette spécification Markdown n'est pas une modification CSS effective. Lire le moteur, réutiliser ses classes et adapter les aliases. Avant tout changement partagé, obtenir l'accord sur le scope, vérifier les pages protégées et tester sur 127.0.0.1:4173. Contrôler contraste effectif, focus, couleurs des états, lecture mobile et surlignage de preuves. Une fiche PATCH ne change pas de thème ni de couleur par défaut. Ne pas ajouter un nouveau profil en choisissant une couleur au hasard : contrôler l'unicité des tokens, contraste, labels et compatibilité.
