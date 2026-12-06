# Intros d’univers MAVI

Quatre intros cinématiques (Huntress, Hack The Box, TryHackMe, NahamCon) tournent sur un seul moteur. Tout est en Canvas 2D et DOM, sans dépendance, sans son, sans réseau externe. Le site reste compatible avec GitHub Pages et la CSP `script-src 'self'`.

## Architecture

| Fichier | Rôle |
| --- | --- |
| `engine.js` / `engine.css` | Contrôleur commun : décide de jouer ou non, gère le cycle de vie, les préférences, l’accessibilité, l’horloge, les failsafes et le bouton « Rejouer ». |
| `kit.js` | Outils partagés : easing, caméra perspective, bloom, aléatoire déterministe, couleurs. Chargé à la demande. |
| `scenes/<clé>.js` + `.css` | Une scène par univers : `huntress`, `htb`, `thm`, `nahamcon`. Chargée à la demande. |
| `index.html`, `preview.*` | Labo interne (`noindex`) pour revoir chaque scène. |

### Intégration dans une page

Ajouter deux balises dans le `<head>` :

```html
<link rel="stylesheet" href="../universe-intros/engine.css?v=VERSION">
<script src="../universe-intros/engine.js?v=VERSION" data-universe="huntress"></script>
```

- Le moteur masque la page avec la couleur de fond de l’univers, ce qui évite le flash blanc. Ce masque se retire tout seul en CSS au bout de 4 s maximum.
- Le moteur charge ensuite `kit.js` et la scène.
- La version `?v=` passe automatiquement au kit et aux scènes.

### Contrat d’une scène

`MaviUniverse.scenes.<clé> = (env) => ({ duration, reducedDuration, ground, render(t, reduced), resize, degrade, dispose })`

- `env` contient `canvas`, `ctx`, `ui`, `width`, `height`, `lang`, `reduced`, `lowPower`, `kit` et `announce`.
- Le temps est piloté par le moteur : `render(t)` dessine l’instant `t`, en millisecondes.

## Comportement

### Quand l’intro se joue

- Une fois par session et par univers, avec la clé `sessionStorage` `mavi.universe-intro.v2.<clé>`.
- Elle ne rejoue pas au rechargement, au retour arrière (bfcache) ni sur les pages de write-up, qui ne chargent pas le moteur.

### Contrôles

- « Passer » ou Échap arrête l’intro.
- Le bouton « Rejouer l’intro » (bas gauche) la relance.
- Paramètres d’URL :
  - `?intro=replay` force la lecture.
  - `?intro=off` la désactive pour ce chargement.

### Accessibilité

- Pendant l’intro, le reste de la page passe en `inert`.
- À la fin, le focus va sur `#dashboard`.
- Avec `prefers-reduced-motion`, l’intro devient une affiche fixe d’environ 2 s.

### Robustesse

- **Onglet caché :** l’intro se met en pause.
- **Chargement trop lent :** au-delà de 3,5 s, l’intro est abandonnée.
- **Erreur de scène :** la page est rendue immédiatement.
- **Failsafe :** l’intro s’arrête à la durée prévue + 2,5 s.
- **Machine lente :** si la frame médiane dépasse 24 ms, le moteur passe en mode allégé (DPR 1, sans bloom).

### Données affichées

Les données viennent de la page de destination, jamais inventées :

- Huntress : `#solves`, `#score`, `#rank`.
- HTB : `.metric-score strong`.
- THM et NahamCon : l’élément `[data-uintro-meta]`.

## Labo

Ouvrir `universe-intros/?scene=htb`. Paramètres disponibles :

- `&t=3600` fige l’image à l’instant donné, en ms.
- `&reduced=1` affiche la variante mouvement réduit.

Les lectures dans le labo ne marquent jamais la session.

## Désactiver

- **Pour tous :** passer `ENABLED` à `false` en tête de `engine.js`.
- **Pour une page :** retirer ses deux balises du `<head>`.
- **Pour un chargement :** ajouter `?intro=off`.

## Publier

Les fichiers à publier sont listés dans `scripts/build-pages.mjs`, `server.mjs` et `server.py`. Tout nouveau fichier doit y être ajouté.

Après une modification, changer la version `?v=` des pages, car `server.py` met les ressources versionnées en cache immuable.
