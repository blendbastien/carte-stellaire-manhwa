# Carte stellaire de The Last Horizon

**Version 2.4.0 pour Foundry VTT 13.** La vue orbitale affiche les reliefs, les nuages, les anneaux et les lueurs nocturnes des villes. Cette version inclut également la refonte du ciel, des couloirs et des commandes de navigation du réseau. Les données des 19 galaxies sont inchangées.

## Installation et mise à jour

- [Manifeste pour The Forge et Foundry VTT](https://github.com/blendbastien/carte-stellaire-manhwa/releases/download/v2.4.0/module.json)
- [Archive du module](https://github.com/blendbastien/carte-stellaire-manhwa/releases/download/v2.4.0/carte-stellaire-manhwa.zip)
- [Notes de version](https://github.com/blendbastien/carte-stellaire-manhwa/releases/tag/v2.4.0)

Sur The Forge, copiez le lien du manifeste dans **Bazaar → Install from Manifest**. Relancez le monde et vérifiez que le module indique 2.4.0. Si vous avez installé la version d’essai 2.4.0, utilisez ce même lien pour la remplacer, car les deux paquets portent le même numéro.

Le système Manhwa fournit les groupes MJ à la flotte. Le module Carte Terrestre permet de consulter les cartes liées aux planètes.

## Essayer la carte sans installation

Ouvrir un terminal dans le dossier contenant ce document et lancer la commande suivante.

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

Ouvrir http://127.0.0.1:8000/app/carte.html dans le navigateur. La démonstration autonome permet de parcourir l’univers. Les groupes du monde, les rôles et les échanges entre joueurs nécessitent Foundry. Arrêter le serveur avec Ctrl+C.

## Découvrir la vue orbitale

1. Rechercher **Astropolis**. Saisir le globe et le faire pivoter pour voir les deux hémisphères. L’éclairage des villes suit la population du monde. Les lumières secondaires, les nuages et les aurores sont des effets visuels qui ne créent aucun lieu dans le jeu.
2. Cliquer sur **Consulter la fiche** pour retrouver la classe, le système, la galaxie, les satellites et les lieux recensés. Le bouton de fermeture reste accessible quand les animations sont en pause.
3. Cliquer sur **Mercara** pour visiter une lune. Essayer aussi **Noctemar** pour ses anneaux, **Harlow-VI** pour les glaces, **New Londinium** pour le volcanisme et **Kalliste** pour ses océans.
4. Appuyer sur **H** en dehors de la recherche pour masquer les repères. Appuyer de nouveau sur H pour les rétablir. Cette commande agit uniquement sur votre écran. Le brouillard d’exploration reste actif.
5. Le cartouche se retire au zoom pour permettre le déplacement. Recentrer la vue ou dézoomer pour le retrouver.

## Rendu

Le nouveau rendu 3D nécessite WebGL. Sans WebGL, le module conserve le rendu de secours en 2D. La carte ne charge les textures détaillées des nuages et du relief qu’à la première visite d’un globe. Le même fichier est ensuite réutilisé. La texture des lumières nocturnes est calculée une seule fois à l’entrée en orbite et libérée au changement de vue. Les petites stations identiques sont dessinées ensemble. Le soleil utilise un seul élément graphique à la place du flou appliqué à tout l’écran.

## Mesures locales

Sur Astropolis, comparaison avec la version d’essai 2.3.0 dans Chromium avec SwiftShader, 800 × 500, sur 12 images stabilisées pour chaque vue. Le cadrage du globe est plus serré en 2.4.0. Les deux tests utilisent les mêmes quatre crans de zoom et le même point de visée.

| Mesure par image | 2.3.0 | 2.4.0 |
| --- | ---: | ---: |
| Commandes de dessin en orbite | 45 | 15 |
| Commandes après zoom | 45 | 15 |
| Triangles transmis en orbite | 35 028 | 25 246 |
| Points du champ d’étoiles | 14 400 | 8 700 |

Sur les intervalles de 1,5 seconde avec la carte réduite ou immobile et les animations en pause, les deux versions n’émettent aucune commande de dessin. Les résultats décrivent la charge de rendu sur la scène testée. Les performances dépendent du matériel et de la scène affichée.
