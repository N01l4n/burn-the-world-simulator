import { AchievementConfig, QuestConfig } from './types';

export const QUESTS: QuestConfig[] = [
  { id: 'q_b1', title: 'Premières Cendres', desc: 'Détruis 50 blocs', stat: 'blocks', target: 50, rewardCoins: 300, rewardGems: 15, rewardTokens: 0 },
  { id: 'q_b2', title: 'Pyromane Actif', desc: 'Détruis 300 blocs', stat: 'blocks', target: 300, rewardCoins: 2000, rewardGems: 35, rewardTokens: 1 },
  { id: 'q_b3', title: 'Raseur de Plaines', desc: 'Détruis 1 500 blocs', stat: 'blocks', target: 1500, rewardCoins: 25000, rewardGems: 75, rewardTokens: 1 },
  { id: 'q_b4', title: 'Destructeur de Mondes', desc: 'Détruis 10 000 blocs', stat: 'blocks', target: 10000, rewardCoins: 500000, rewardGems: 180, rewardTokens: 2 },
  { id: 'q_b5', title: 'Apocalypse Cubique', desc: 'Détruis 50 000 blocs', stat: 'blocks', target: 50000, rewardCoins: 25000000, rewardGems: 400, rewardTokens: 4 },
  { id: 'q_e1', title: 'Éleveur Débutant', desc: 'Ouvre 3 œufs de familiers', stat: 'eggsHatched', target: 3, rewardCoins: 1200, rewardGems: 25, rewardTokens: 0 },
  { id: 'q_e2', title: 'Collectionneur d Œufs', desc: 'Ouvre 20 œufs de familiers', stat: 'eggsHatched', target: 20, rewardCoins: 50000, rewardGems: 90, rewardTokens: 1 },
  { id: 'q_w1', title: 'Explorateur', desc: 'Débloque 3 mondes', stat: 'worldsUnlocked', target: 3, rewardCoins: 40000, rewardGems: 80, rewardTokens: 2 },
  { id: 'q_w2', title: 'Voyageur Dimensionnel', desc: 'Débloque 6 mondes', stat: 'worldsUnlocked', target: 6, rewardCoins: 50000000, rewardGems: 250, rewardTokens: 4 },
  { id: 'q_p1', title: 'Renaissance', desc: 'Effectue 1 Prestige', stat: 'prestiges', target: 1, rewardCoins: 10000, rewardGems: 120, rewardTokens: 2 },
  { id: 'q_c1', title: 'Précision Mortelle', desc: 'Réalise 100 coups critiques', stat: 'crits', target: 100, rewardCoins: 15000, rewardGems: 50, rewardTokens: 1 }
];

export const ACHIEVEMENTS: AchievementConfig[] = [
  { id: 'ach_1', title: 'Étincelle', desc: 'Détruis ton premier bloc', icon: '🔥', stat: 'blocks', target: 1, rewardGems: 10 },
  { id: 'ach_2', title: 'Millionnaire', desc: 'Gagne 1M de pièces au total', icon: '🪙', stat: 'coinsEarned', target: 1_000_000, rewardGems: 60 },
  { id: 'ach_3', title: 'Milliardaire', desc: 'Gagne 1B de pièces au total', icon: '👑', stat: 'coinsEarned', target: 1_000_000_000, rewardGems: 200 },
  { id: 'ach_4', title: 'Maître des Flammes', desc: 'Débloque 5 types de flammes', icon: '☄️', stat: 'flamesOwned', target: 5, rewardGems: 150 },
  { id: 'ach_5', title: 'Zoo Complet', desc: 'Découvre 15 familiers uniques', icon: '🐾', stat: 'petsDiscovered', target: 15, rewardGems: 180 },
  { id: 'ach_6', title: 'Phénix', desc: 'Atteins le Prestige 3', icon: '⭐', stat: 'prestiges', target: 3, rewardGems: 220 },
  { id: 'ach_7', title: 'Au delà des Dieux', desc: 'Effectue 1 Super Prestige', icon: '🌌', stat: 'superPrestiges', target: 1, rewardGems: 500 },
  { id: 'ach_8', title: 'Conquérant', desc: 'Débloque les 10 mondes', icon: '🏆', stat: 'worldsUnlocked', target: 10, rewardGems: 600 }
];

export const RANDOM_EVENTS = [
  { id: 'ev_gold_rain', name: 'Pluie d Or', desc: 'Pièces ×3 pendant 45 s !', color: '#facc15', coinMult: 3, dmgMult: 1, gemMult: 1, durationSec: 45 },
  { id: 'ev_solar_flare', name: 'Éruption Solaire', desc: 'Dégâts ×2.5 et Pièces ×2 pendant 45 s !', color: '#f97316', coinMult: 2, dmgMult: 2.5, gemMult: 1, durationSec: 45 },
  { id: 'ev_gem_storm', name: 'Tempête de Gemmes', desc: 'Chance de gemmes ×4 pendant 40 s !', color: '#38bdf8', coinMult: 1.5, dmgMult: 1.5, gemMult: 4, durationSec: 40 },
  { id: 'ev_cosmic_surge', name: 'Surcharge Cosmique', desc: 'Tout ×3 pendant 35 s !', color: '#c084fc', coinMult: 3, dmgMult: 3, gemMult: 3, durationSec: 35 }
];

export const WORLD_MILESTONES = [
  { percent: 10, gems: 25, tokens: 0, label: '10% détruit' },
  { percent: 25, gems: 60, tokens: 1, label: '25% détruit' },
  { percent: 50, gems: 140, tokens: 1, label: '50% détruit' },
  { percent: 75, gems: 260, tokens: 2, label: '75% détruit' },
  { percent: 100, gems: 600, tokens: 4, label: '100% RASÉ !' }
];
