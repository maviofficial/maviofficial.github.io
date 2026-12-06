# REGISTRY — identifier le challenge avant de rédiger

## Route obligatoire (privée, une seule ligne par fiche)
`opération | plateforme | événement/édition ou produit | ID/titre | catégorie officielle | discipline principale | secondaires utiles | modes | destination | état des preuves`.
Déduire la plateforme du chemin, des métadonnées, de l'énoncé et de la demande, pas de l'outil utilisé. Si ambiguïté matérielle (même titre dans deux sites), demander une précision ciblée. Ne jamais fabriquer une année ou un ID. Garder la catégorie officielle et le niveau tels quels. Le profil est un classement MAVI indépendant : ce que le lecteur doit comprendre pour expliquer la preuve principale. Une machine HTB peut être principalement AD, Linux ou Web ; un Sherlock peut être Memory Forensics ou Threat Hunting ; une room THM n'est pas une discipline. Un challenge mixte charge seulement les profils secondaires indispensables. Une seule couleur principale, des labels secondaires lisibles, pas un arc-en-ciel par étape.

## Catalogue technique
Le catalogue ci-dessous est extensible ; aucune prétention à l'exhaustivité définitive de la cybersécurité. Les 20 familles demandées sont couvertes, Linux/Windows et OT/ICS/IoT ont été séparées pour la précision. Les profils ne sont ni des quotas, ni des templates HTML.

| Discipline | ID / fichier `profiles/` | Critère de sélection |
|---|---|---|
| Web Exploitation | `WEB.md` | Application HTTP, navigateur, logique serveur, session, contrôle d’accès hors API spécialisée. |
| API Security | `API.md` | REST, GraphQL, SOAP, RPC, API métier ou service à contrat structuré. |
| Linux Security | `LINUX.md` | Administration, services Linux, permissions, système de fichiers, processus, mécanismes de sécurité. |
| Windows Security | `WINDOWS.md` | Windows, services, registre, ACL, processus et sécurité locale. |
| Privilege Escalation | `PRIVESC.md` | Changement de privilèges local Linux ou Windows, droits indirects, délégation. |
| Active Directory | `AD.md` | AD DS, Kerberos, LDAP, GPO, relations de confiance et droits de domaine. |
| Reverse Engineering | `REVERSE.md` | Compréhension de binaires, bytecode, algorithme, contrôle de flux et structures. |
| Binary Exploitation | `PWN.md` | Corruption mémoire, propriétés de sécurité des binaires et comportement d’un programme de lab. |
| Malware Analysis | `MALWARE.md` | Échantillon hostile, capacité, configuration, comportement, IOC. |
| Digital Forensics | `FORENSICS.md` | Disque, fichiers, registre, traces système, timeline et investigation numérique. |
| Memory Forensics | `MEMORY.md` | Dump mémoire, processus, modules, objets noyau, régions mémoire. |
| Cryptography | `CRYPTO.md` | Primitives cryptographiques, encodages de données cryptographiques, faiblesses mathématiques. |
| Steganography | `STEGO.md` | Données dissimulées dans images, sons, conteneurs ou représentations. |
| Mobile Security | `MOBILE.md` | Android/iOS, APK/IPA, permissions, stockage, communication et code natif. |
| OSINT | `OSINT.md` | Recherche ouverte, recoupement de sources publiques et géolocalisation d’artefacts non sensibles. |
| Cloud Security | `CLOUD.md` | Services cloud, stockage, workloads, réseau cloud et politiques d’accès. |
| Container Security | `CONTAINER.md` | Docker, Kubernetes, images, namespaces, mounts, capabilities, RBAC. |
| OT / ICS Security | `OT_ICS.md` | Automates, SCADA, HMI, protocoles industriels, modèle de zone et conduit. |
| IoT Security | `IOT.md` | Objet connecté, firmware, interfaces locales, application et protocole. |
| AI / LLM Security | `AI_LLM.md` | Applications LLM, agents, RAG, modèles, frontières instructions/données/outils. |
| Blue Team / DFIR | `BLUE_DFIR.md` | Défense, investigation d’incident et corrélation multi-sources. |
| Threat Hunting | `THREAT_HUNTING.md` | Recherche proactive à partir d’hypothèses et de télémétrie. |
| Network Security | `NETWORK.md` | TCP/IP, routage, DNS, TLS, firewall, VPN et flux réseau. |
| Wireless Security | `WIRELESS.md` | Wi-Fi, Bluetooth et réseaux radio de proximité au sein de captures/labs. |
| Hardware / Firmware Security | `FIRMWARE.md` | Images firmware, bootloader, flash, bus et interfaces de debug de lab. |
| Virtualization Security | `VIRTUALIZATION.md` | Hyperviseur, VM, virtual networking, stockage et séparation guest/hôte. |
| Identity / IAM Security | `IAM.md` | Fédération, OAuth/OIDC, SAML, identité, sessions, délégations et MFA. |
| Password / Authentication Security | `PASSWORD.md` | Stockage et vérification de mots de passe, politiques et authentification locale. |
| Secure Code Review | `CODE_REVIEW.md` | Audit de code source, dataflow, validation, erreurs de logique et frontières. |
| Software Supply Chain Security | `SUPPLY_CHAIN.md` | Dépendances, artefacts build, provenance, signatures, packages. |
| DevSecOps / CI/CD Security | `DEVSECOPS.md` | Pipelines, runners, IaC, politiques et secrets de build/déploiement. |
| Detection Engineering | `DETECTION.md` | Règles Sigma/YARA, SIEM, EDR, requêtes de détection. |
| Incident Response | `INCIDENT_RESPONSE.md` | Triage, containment, eradication, recovery et retour d’expérience. |
| Threat Intelligence | `THREAT_INTEL.md` | IOC, TTP, campagnes et corrélation de renseignement. |
| Email / Phishing Analysis | `EMAIL.md` | Messagerie, EML, MIME, headers, SPF/DKIM/DMARC et pièces jointes. |
| Database Security | `DATABASE.md` | SQL/NoSQL, bases, droits, schémas, intégrité et logique de requête. |
| Radio / SDR Security | `RADIO.md` | Signaux RF, modulation, captures IQ, trames et décodage. |
| Blockchain / Smart Contract Security | `BLOCKCHAIN.md` | Contrats intelligents, état, transactions, permissions et logique on-chain. |
| Metadata & File Formats | `METADATA.md` | Identification de format, métadonnées, champs, conteneurs et encodages structurés. |
| Script Analysis / Deobfuscation | `SCRIPT.md` | Scripts, obfuscation, transformations et analyse de logique indépendamment du caractère malveillant. |
| Adversary Emulation / Purple Team | `ADVERSARY_EMULATION.md` | Exercice autorisé de simulation et validation de contrôles, télémétrie associée. |
| Security Architecture / Hardening | `HARDENING.md` | Architecture, configuration sécurisée, segmentation, contrôle de conformité. |
| Programming / Logic & Algorithms | `PROGRAMMING.md` | Puzzles algorithmiques, interpréteurs, transformation de données et logique non spécifique à une discipline. |

## Exemples de routage (pas de challenges attestés)
- Huntress / lane Warmups / encodage Base64 : PROGRAMMING, ou CRYPTO si l'enjeu est une propriété cryptographique ; accent de lane Warmups conservé. Pas de profil Warmup universel.
- HTB Machine avec application Web puis transition locale : WEB ou PRIVESC selon preuve principale, LINUX/WINDOWS selon environnement, AD uniquement si relation de domaine pertinente. Conserver toutes les phases dans une même fiche.
- THM room sur dump mémoire : MEMORY, BLUE_DFIR secondaire si corrélation nécessaire ; ne pas inventer de produit Sherlock dans THM.
- Root-Me app-script : SCRIPT, WEB ou CODE_REVIEW selon mécanisme ; ne pas déduire une discipline du seul mot « script ».
- NahamCon pwn/rev mixte : PWN si preuve principale = défaut de sûreté mémoire ; REVERSE si objectif = comprendre algorithme ; secondaires si utiles.
- Huntress Metadata : METADATA ; la lane Script Analysis peut impliquer SCRIPT, MALWARE, CLOUD ou FORENSICS selon le contenu. L'accent historique reste celui de la lane, pas celui de l'outil.

## Cas nouveau
Aucun OTHER.md. Si le thème est inédit, utiliser un profil existant seulement si son unité de preuve correspond vraiment. Sinon proposer en privé un ID stable, un libellé, une définition, une unité de preuve, des pièges, une couleur non utilisée et le profil complémentaire éventuel. Ne pas modifier le catalogue ou le renderer sans accord. Une spécialité nouvelle ne bloque pas une explication déjà prouvée ; appliquer le noyau et faire valider le routage.
