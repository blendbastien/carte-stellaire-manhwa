# Carte stellaire de The Last Horizon

**Version 2.6.0 pour Foundry VTT 13**

## Installation et mise à jour

- [Manifeste de mise à jour pour The Forge et Foundry VTT](https://github.com/blendbastien/carte-stellaire-manhwa/releases/latest/download/module.json)
- [Manifeste de la version 2.6.0](https://github.com/blendbastien/carte-stellaire-manhwa/releases/download/v2.6.0/module.json)
- [Archive de la version 2.6.0](https://github.com/blendbastien/carte-stellaire-manhwa/releases/download/v2.6.0/carte-stellaire-manhwa.zip)

Dans The Forge, collez le lien du manifeste dans **Bazaar → Install from Manifest**. Relancez le monde après la mise à jour.

## Aux confins du Réseau

Dézoomez dans la vue **Réseau** pour observer les deux Léviathans qui longent le **Rempart d’ambre**. Cliquez sur les fortifications pour lire leur dossier. Cette frontière inspirée de la Préservation entoure les 19 galaxies. Le MJ peut placer et déplacer les groupes jusqu’à sa face intérieure. La carte refuse toute destination au-delà, y compris par téléportation.

Les anciennes balises extérieures restent enregistrées à leurs coordonnées d’origine. La carte les affiche à l’abri du rempart. Vous pouvez les déplacer comme les autres balises. Les réglages du monde et les groupes MJ du système Manhwa sont conservés.

## Explorer la carte

- Survolez une galaxie, un système ou une planète. Le clic gauche vous en rapproche. Le clic droit ouvre son **Dossier**. Le menu du navigateur est désactivé dans la carte.
- Cliquez sur un niveau du fil de navigation pour le rejoindre. Utilisez **Retour** pour retrouver la vue précédente et son cadrage.
- Appuyez sur **/** pour chercher un lieu. Choisissez un résultat avec les flèches et validez avec **Entrée**.
- Survolez la **Terre** dans le **Système solaire** pour éclairer sa trajectoire. Les sillages colorés suivent le mouvement des huit planètes.
- Depuis **Inertia**, cliquez sur **Vulcanis** pour voir ses forges de nuit. Saisissez le globe pour le faire pivoter et utilisez la molette pour vous rapprocher.
- Suivez les 900 comètes de **La Cohorte** depuis la galaxie puis cliquez sur l’essaim pour observer les noyaux changer de formation. Leurs traînées se courbent au fil du vol. La commande **Retour** de la barre d’outils permet de quitter l’observation.
- Appuyez sur **H** en dehors de la recherche pour masquer ou rétablir les repères sur votre écran. Le brouillard d’exploration reste actif.

## Rendu

Les planètes, les lunes et les stations visibles depuis un autre monde reprennent les modèles de la vue rapprochée. Les étoiles des 174 systèmes et les 68 phénomènes galactiques ont été retravaillés à plusieurs distances.

Les voyages utilisent un seul calque d’étoiles réutilisable. La durée varie selon la destination et le sens du trajet. La pause et le réglage de réduction des animations de votre appareil permettent de changer de vue immédiatement. Le rendu se suspend quand la carte est réduite.

WebGL est nécessaire pour observer les astres en 3D. Si le navigateur ne le prend pas en charge, la carte conserve une vue de secours en 2D avec des comètes animées et la même limite de navigation.

## Essayer la carte sans installation

Ouvrez un terminal dans le dossier contenant ce document et lancez la commande suivante.

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

Ouvrez [la carte locale](http://127.0.0.1:8000/app/carte.html) dans le navigateur. Les groupes du monde, les rôles et les échanges entre joueurs nécessitent Foundry. Arrêtez le serveur avec Ctrl+C.
