import { PrestigeNodeConfig } from './types';

export const PRESTIGE_NODES: PrestigeNodeConfig[] = [
  { id: 'pr_dmg', name: 'Flamme Ancestrale', desc: '+100% dégâts permanents', icon: '🔥', maxLevel: 25, baseCost: 1, costMult: 1.65, statKey: 'damageMult', perLevel: 1.0 },
  { id: 'pr_coin', name: 'Fortune Éternelle', desc: '+120% pièces permanentes', icon: '🪙', maxLevel: 25, baseCost: 1, costMult: 1.65, statKey: 'coinMult', perLevel: 1.2 },
  { id: 'pr_energy', name: 'Cœur Infini', desc: '+50% énergie max et recharge', icon: '⚡', maxLevel: 15, baseCost: 2, costMult: 1.8, statKey: 'energyMult', perLevel: 0.5 },
  { id: 'pr_luck', name: 'Bénédiction d Œuf', desc: '+35% chance sur tous les œufs', icon: '🍀', maxLevel: 15, baseCost: 3, costMult: 1.9, statKey: 'luckMult', perLevel: 0.35 },
  { id: 'pr_pets', name: 'Armée de Familiers', desc: '+1 familier équipable permanent', icon: '🐾', maxLevel: 3, baseCost: 5, costMult: 3.5, statKey: 'extraPets', perLevel: 1 },
  { id: 'pr_range', name: 'Souffle Titanesque', desc: '+1.5 rayon de zone permanent', icon: '💥', maxLevel: 10, baseCost: 4, costMult: 2.0, statKey: 'aoeBonus', perLevel: 1.5 },
  { id: 'pr_gems', name: 'Source de Gemmes', desc: '+30% chance de gemmes permanente', icon: '💎', maxLevel: 15, baseCost: 3, costMult: 1.85, statKey: 'gemMult', perLevel: 0.3 },
  { id: 'pr_super_mult', name: 'Super Ascension', desc: 'Multiplicateur global ×2 par niveau (Super Prestige)', icon: '🌌', maxLevel: 10, baseCost: 15, costMult: 2.5, statKey: 'superGlobalMult', perLevel: 1.0, superOnly: true }
];
