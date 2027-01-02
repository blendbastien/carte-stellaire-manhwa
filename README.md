# Carte stellaire de The Last Horizon

**Version 2.8.0 pour Foundry VTT 13**

## Installation et mise à jour

- [Manifeste de mise à jour pour The Forge et Foundry VTT](https://github.com/blendbastien/carte-stellaire-manhwa/releases/latest/download/module.json)
- [Manifeste de la version 2.8.0](https://github.com/blendbastien/carte-stellaire-manhwa/releases/download/v2.8.0/module.json)
- [Archive de la version 2.8.0](https://github.com/blendbastien/carte-stellaire-manhwa/releases/download/v2.8.0/carte-stellaire-manhwa.zip)

Dans The Forge, collez le lien du manifeste dans **Bazaar → Install from Manifest**. Relancez le monde après la mise à jour.

## De l’orbite à la surface

Cliquez sur une planète dans un système pour vous mettre en orbite. Cliquez sur le globe ou sur **Vue terrestre** pour descendre. Glissez sur le globe pour le faire pivoter sans changer de vue. Utilisez **Retour** ou **Échap** pour retrouver votre cadrage précédent.

- Les mondes principaux et les huit planètes du Système solaire ont leurs propres panoramas. Les autres mondes partagent des illustrations par biome. La carte charge le paysage demandé parmi 34 illustrations locales. Les géantes gazeuses s’observent dans la haute atmosphère.
- La météo, les particules et les lumières s’arrêtent avec la pause. La touche **H** masque le titre et les repères. Le MJ peut montrer cette vue aux joueurs.
- Le bouton au livre ouvre la fiche. Les rapports stellaires ont été supprimés. La vue terrestre est intégrée à la carte stellaire et fonctionne indépendamment du module de carte terrestre.

## Choisir une illustration de surface

1. En tant que MJ, ouvrez la **Vue terrestre** du monde ou du satellite concerné. Si la barre d’outils est masquée, appuyez sur **H**.
2. Dans la barre de gauche, cliquez sur **Modifier l’illustration de surface**. Le dossier ouvre le sélecteur d’images Foundry. Vous pouvez aussi coller un chemin Foundry ou une URL accessible aux joueurs.
3. Vérifiez l’aperçu puis cliquez sur **Enregistrer**. Pour revenir au paysage fourni avec la carte, choisissez **Image d’origine** puis **Enregistrer**.

Seul le MJ a accès à l’éditeur. Les joueurs présents à cet endroit voient le nouveau paysage sans rouvrir la carte. Chaque astre garde son propre réglage, même quand plusieurs mondes utilisent la même illustration d’origine. La carte enregistre le chemin dans les paramètres du monde. Si une image ne se charge pas, le paysage d’origine prend le relais.

## Aux confins du Réseau

Dézoomez dans la vue **Réseau** pour observer les deux Léviathans qui longent le **Rempart d’ambre**. Cliquez sur les fortifications pour lire leur dossier. Cette frontière inspirée de la Préservation entoure les 19 galaxies. Le MJ peut placer et déplacer les groupes jusqu’à sa face intérieure. La carte refuse toute destination au-delà, y compris par téléportation.

Les noms des galaxies utilisent la police Sora, embarquée dans le module. Les couloirs dorés restent interactifs, sans vaisseaux décoratifs. La touche **H** masque ces couloirs. Le trafic orbital et les flottes placées par le MJ restent indépendants.

Les anciennes balises extérieures restent enregistrées à leurs coordonnées d’origine. La carte les affiche à l’abri du rempart. Vous pouvez les déplacer comme les autres balises. Les réglages du monde et les groupes MJ du système Manhwa sont conservés.

## Explorer la carte

- Survolez une galaxie, un système ou une planète. Le clic gauche vous en rapproche. Le clic droit ouvre son **Dossier**. Le menu du navigateur est désactivé dans la carte.
- Cliquez sur un niveau du fil de navigation pour le rejoindre. Utilisez **Retour** pour retrouver la vue précédente et son cadrage.
- Appuyez sur **/** pour chercher un lieu. Choisissez un résultat avec les flèches et validez avec **Entrée**.
- Survolez la **Terre** dans le **Système solaire** pour éclairer sa trajectoire. Les sillages colorés suivent le mouvement des huit planètes.
- Depuis **Inertia**, cliquez sur **Vulcanis** pour voir ses forges de nuit. Saisissez le globe pour le faire pivoter et utilisez la molette pour vous rapprocher.
- Suivez les 900 comètes de **La Cohorte** depuis la galaxie puis cliquez sur l’essaim pour observer les noyaux changer de formation. Leurs traînées se courbent au fil du vol. Les noms et les cibles des cinq comètes et essaims suivent le noyau principal, y compris au zoom. La commande **Retour** de la barre d’outils permet de quitter l’observation.
- Appuyez sur **H** en dehors de la recherche pour masquer ou rétablir les repères sur votre écran. Le brouillard d’exploration reste actif.

## Rendu

**Inertia** associe des arches mobiles à une cité suspendue. Le **Félicité** déploie des voiles en vitrail. Les motifs peints épousent les volumes des stations et des vaisseaux. Les couronnes de plasma changent selon la famille d’étoile. Les étoiles doubles échangent de la matière et les pulsars émettent des ondes lumineuses.

Les planètes, les lunes et les stations visibles depuis un autre monde reprennent les modèles de la vue rapprochée. Les étoiles des 174 systèmes et les 68 phénomènes galactiques conservent leurs caractéristiques au changement de distance. Le **Cœur éteint**, dans la Galaxie de Sang, garde son disque rouge incliné en observation rapprochée.

Les voyages traversent des nappes de brume et des poussières en profondeur. Le calque de transition suit la densité de pixels de l’écran jusqu’à l’équivalent de la 4K. Son tampon est libéré après quelques secondes d’inactivité. La durée varie selon la destination et le sens du trajet. La pause et le réglage de réduction des animations de votre appareil permettent de changer de vue immédiatement. Le rendu se suspend quand la carte est réduite.

WebGL est nécessaire pour observer les astres en 3D. Si le navigateur ne le prend pas en charge, la carte conserve une vue de secours en 2D avec des comètes animées et la même limite de navigation.

## Essayer la carte sans installation

Ouvrez un terminal dans le dossier contenant ce document et lancez la commande suivante.

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

Ouvrez [la carte locale](http://127.0.0.1:8000/app/carte.html) dans le navigateur. Les groupes du monde, les rôles et les échanges entre joueurs nécessitent Foundry. Arrêtez le serveur avec Ctrl+C.
