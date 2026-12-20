# Burn The World Simulator

Jeu vidéo 3D incrémental de destruction arcade développé en **TypeScript**, **Three.js** et **Vite**, jouable gratuitement directement dans le navigateur (PC et mobile) sur GitHub Pages.

## Jouer en ligne

**[Ouvrir Burn The World Simulator](https://n01l4n.github.io/burn-the-world-simulator/)**

## Fonctionnalités principales

- **Monde 3D destructible 100 × 100 (10 000 blocs par monde)** optimisé par chunks `InstancedMesh`, frustum culling, spatial grid O(1), particules mutualisées (object pooling) et 4 préréglages graphiques (Faible, Moyen, Élevé, Ultra).
- **10 mondes jouables** : Prairie, Désert, Forêt, Monde glacé, Volcan, Monde de cristal, Monde technologique, Espace, Dimension du néant et Monde divin, chacun avec sa palette, ses résistances, ses paliers de destruction (10 % à 100 %) et son œuf exclusif.
- **10 types de flammes arcade** : Classique, Bleue, Verte, Violette, Dorée, Lave, Cosmique, Arc en ciel, Divine et Néant, avec effets lumineux dynamiques, fumée, étincelles et jauge d énergie rechargeable.
- **Arbre de compétences interactif (65 améliorations)** réparti sur 5 branches (Puissance, Économie, Énergie, Mobilité, Avancée) avec zoom, déplacement à la souris et achats ×1, ×10, ×100 ou MAX.
- **32 familiers uniques et 10 œufs** répartis sur 8 raretés (Commun à Secret), probabilités affichées, animation d éclosion, suivi visuel en 3D, équipement automatique des meilleurs familiers, fusion des doublons (Normal → Brillant → Arc en ciel) et index de collection.
- **Boutique complète 100 % gratuite** : améliorations rapides, 6 potions temporaires, 3 coffres et 6 cosmétiques 3D.
- **Prestige & Super Prestige** : réinitialisation contrôlée avec aperçu complet, multiplicateurs permanents et arbre de prestige dédié.
- **Contrôles PC et Mobile** : `ZQSD` / `WASD`, souris (caméra, zoom, tir), `Espace` (saut), `Shift` (sprint), `E` (œufs), `Échap` (paramètres), plus joystick virtuel et boutons tactiles sur mobile.
- **Audio procédural Web Audio API** : effets sonores dynamiques et musique d ambiance activable.
- **Sauvegarde robuste LocalStorage** : sauvegarde automatique toutes les 15 secondes, gains hors ligne, export / import par code, validation et réinitialisation.

## Architecture du projet

```text
src/
├── audio/      # Moteur sonore Web Audio API
├── config/     # Données d équilibrage (mondes, flammes, 65 compétences, 32 familiers, boutique, quêtes, prestige)
├── core/       # Boucle 60 FPS, événements aléatoires, orchestration générale
├── economy/    # Monnaies, multiplicateurs, potions, gains hors ligne
├── flames/     # Système de particules de flammes et éclairage dynamique
├── pets/       # Éclosion, équipement, fusion Brillant / Arc en ciel
├── player/     # Personnage low poly 3D, caméra 3e personne, collisions, familiers 3D
├── prestige/   # Prestige, Super Prestige et arbre permanent
├── save/       # LocalStorage, migration, validation, export / import
├── ui/         # Interface gaming (HUD, Arbre pan/zoom, Boutique, Œufs, Mobile)
├── upgrades/   # Calculs géométriques et achats de compétences
├── utils/      # Formatage grands nombres (1K..1Dc+) et bruit procédural
└── world/      # Monde 100x100 chunké InstancedMesh et particules de débris
tests/          # Tests unitaires Vitest
```

## Installation et compilation locale

```bash
npm install
npm run dev
```

Tests unitaires et build de production :

```bash
npm test
npm run build
```

## Licence

Distribué sous licence [MIT](LICENSE).
