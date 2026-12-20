import { SkillBranch, SkillNodeConfig } from './types';

function makeBranch(
  branch: SkillBranch,
  startX: number,
  defs: Array<{
    id: string;
    name: string;
    desc: string;
    icon: string;
    row: number;
    colOffset: number;
    req: string[];
    max: number;
    cost: number;
    mult: number;
    stat: string;
    val: number;
    cur?: 'coins' | 'gems' | 'prestigePoints' | 'worldTokens';
  }>
): SkillNodeConfig[] {
  return defs.map((d) => ({
    id: d.id,
    branch,
    name: d.name,
    desc: d.desc,
    icon: d.icon,
    x: startX + d.colOffset * 130,
    y: 90 + d.row * 125,
    requires: d.req,
    maxLevel: d.max,
    baseCost: d.cost,
    costMult: d.mult,
    currency: d.cur ?? 'coins',
    statKey: d.stat,
    perLevel: d.val
  }));
}

export const SKILLS: SkillNodeConfig[] = [
  // 1. BRANCHE PUISSANCE (13 compétences)
  ...makeBranch('power', 200, [
    { id: 'pwr_1', name: 'Étincelle Vive', desc: '+4 dégâts de base par niveau', icon: '🔥', row: 0, colOffset: 0, req: [], max: 25, cost: 25, mult: 1.38, stat: 'damage', val: 4 },
    { id: 'pwr_2', name: 'Buse Élargie', desc: '+0.25 rayon de zone par niveau', icon: '💥', row: 1, colOffset: -0.6, req: ['pwr_1'], max: 15, cost: 120, mult: 1.5, stat: 'aoeRadius', val: 0.25 },
    { id: 'pwr_3', name: 'Cadence Rapide', desc: '+12% vitesse de destruction', icon: '⚡', row: 1, colOffset: 0.6, req: ['pwr_1'], max: 15, cost: 150, mult: 1.48, stat: 'tickRate', val: 0.12 },
    { id: 'pwr_4', name: 'Flamme Concentrée', desc: '+18 dégâts de base par niveau', icon: '☄️', row: 2, colOffset: 0, req: ['pwr_2', 'pwr_3'], max: 25, cost: 650, mult: 1.42, stat: 'damage', val: 18 },
    { id: 'pwr_5', name: 'Coup Critique', desc: '+3% chance de coup critique', icon: '🎯', row: 3, colOffset: -0.6, req: ['pwr_4'], max: 15, cost: 2200, mult: 1.55, stat: 'critChance', val: 0.03 },
    { id: 'pwr_6', name: 'Fureur Critique', desc: '+0.4x multiplicateur critique', icon: '💢', row: 3, colOffset: 0.6, req: ['pwr_4'], max: 15, cost: 2800, mult: 1.55, stat: 'critMult', val: 0.4 },
    { id: 'pwr_7', name: 'Portée Longue', desc: '+0.8 m de portée de jet', icon: '📏', row: 4, colOffset: 0, req: ['pwr_5', 'pwr_6'], max: 12, cost: 9500, mult: 1.6, stat: 'range', val: 0.8 },
    { id: 'pwr_8', name: 'Réaction en Chaîne', desc: '+5% chance de propagation', icon: '⛓️', row: 5, colOffset: -0.6, req: ['pwr_7'], max: 12, cost: 42000, mult: 1.62, stat: 'chainChance', val: 0.05 },
    { id: 'pwr_9', name: 'Onde de Choc', desc: '+1 bloc touché par chaîne', icon: '🌊', row: 5, colOffset: 0.6, req: ['pwr_7'], max: 8, cost: 60000, mult: 1.75, stat: 'chainCount', val: 1 },
    { id: 'pwr_10', name: 'Fournaise Solaire', desc: '+120 dégâts de base par niveau', icon: '☀️', row: 6, colOffset: 0, req: ['pwr_8', 'pwr_9'], max: 25, cost: 250000, mult: 1.45, stat: 'damage', val: 120 },
    { id: 'pwr_11', name: 'Brèche Thermique', desc: '+0.45 rayon de zone par niveau', icon: '🌋', row: 7, colOffset: -0.5, req: ['pwr_10'], max: 12, cost: 1600000, mult: 1.65, stat: 'aoeRadius', val: 0.45 },
    { id: 'pwr_12', name: 'Supernova Critique', desc: '+1.0x multiplicateur critique', icon: '🌟', row: 7, colOffset: 0.5, req: ['pwr_10'], max: 10, cost: 2400000, mult: 1.7, stat: 'critMult', val: 1.0 },
    { id: 'pwr_13', name: 'Cataclysme Ultime', desc: '+1500 dégâts de base par niveau', icon: '☢️', row: 8, colOffset: 0, req: ['pwr_11', 'pwr_12'], max: 30, cost: 18000000, mult: 1.5, stat: 'damage', val: 1500 }
  ]),

  // 2. BRANCHE ÉCONOMIE (13 compétences)
  ...makeBranch('economy', 540, [
    { id: 'eco_1', name: 'Pièces Brillantes', desc: '+20% multiplicateur de pièces', icon: '🪙', row: 0, colOffset: 0, req: [], max: 25, cost: 30, mult: 1.4, stat: 'coinMult', val: 0.2 },
    { id: 'eco_2', name: 'Bonus Brut', desc: '+3 pièces bonus par bloc', icon: '💰', row: 1, colOffset: -0.6, req: ['eco_1'], max: 20, cost: 140, mult: 1.45, stat: 'flatCoinBonus', val: 3 },
    { id: 'eco_3', name: 'Prospecteur', desc: '+1.5% chance de gemmes', icon: '💎', row: 1, colOffset: 0.6, req: ['eco_1'], max: 15, cost: 220, mult: 1.55, stat: 'gemChance', val: 0.015 },
    { id: 'eco_4', name: 'Butin de Cendres', desc: '+35% récompense de destruction', icon: '🏺', row: 2, colOffset: 0, req: ['eco_2', 'eco_3'], max: 20, cost: 900, mult: 1.46, stat: 'destroyBonus', val: 0.35 },
    { id: 'eco_5', name: 'Coffre Doré', desc: '+45% multiplicateur de pièces', icon: '👑', row: 3, colOffset: -0.6, req: ['eco_4'], max: 20, cost: 3800, mult: 1.48, stat: 'coinMult', val: 0.45 },
    { id: 'eco_6', name: 'Élan de Progression', desc: '+15% bonus par monde débloqué', icon: '📈', row: 3, colOffset: 0.6, req: ['eco_4'], max: 15, cost: 4600, mult: 1.55, stat: 'progressBonus', val: 0.15 },
    { id: 'eco_7', name: 'Veine de Rubis', desc: '+2.5% chance de gemmes', icon: '♦️', row: 4, colOffset: 0, req: ['eco_5', 'eco_6'], max: 15, cost: 19000, mult: 1.58, stat: 'gemChance', val: 0.025 },
    { id: 'eco_8', name: 'Trésorier', desc: '+120% multiplicateur de pièces', icon: '🏦', row: 5, colOffset: -0.6, req: ['eco_7'], max: 20, cost: 95000, mult: 1.52, stat: 'coinMult', val: 1.2 },
    { id: 'eco_9', name: 'Chance des Œufs', desc: '+20% chance sur les œufs', icon: '🍀', row: 5, colOffset: 0.6, req: ['eco_7'], max: 12, cost: 130000, mult: 1.65, stat: 'luckMult', val: 0.2 },
    { id: 'eco_10', name: 'Alchimie Dorée', desc: '+250% récompense de destruction', icon: '⚗️', row: 6, colOffset: 0, req: ['eco_8', 'eco_9'], max: 20, cost: 620000, mult: 1.54, stat: 'destroyBonus', val: 2.5 },
    { id: 'eco_11', name: 'Pluie de Gemmes', desc: '+4% chance de gemmes', icon: '💠', row: 7, colOffset: -0.5, req: ['eco_10'], max: 12, cost: 4200000, mult: 1.65, stat: 'gemChance', val: 0.04 },
    { id: 'eco_12', name: 'Trèfle Divin', desc: '+40% chance sur les œufs', icon: '🌈', row: 7, colOffset: 0.5, req: ['eco_10'], max: 10, cost: 5800000, mult: 1.72, stat: 'luckMult', val: 0.4 },
    { id: 'eco_13', name: 'Empire Galactique', desc: '+600% multiplicateur de pièces', icon: '🌌', row: 8, colOffset: 0, req: ['eco_11', 'eco_12'], max: 25, cost: 45000000, mult: 1.55, stat: 'coinMult', val: 6.0 }
  ]),

  // 3. BRANCHE ÉNERGIE (13 compétences)
  ...makeBranch('energy', 880, [
    { id: 'en_1', name: 'Réservoir Plus', desc: '+20 énergie maximale', icon: '🔋', row: 0, colOffset: 0, req: [], max: 20, cost: 25, mult: 1.38, stat: 'maxEnergy', val: 20 },
    { id: 'en_2', name: 'Recharge Rapide', desc: '+4 énergie par seconde', icon: '⚡', row: 1, colOffset: -0.6, req: ['en_1'], max: 20, cost: 110, mult: 1.42, stat: 'energyRegen', val: 4 },
    { id: 'en_3', name: 'Soupape Éco', desc: '-4% consommation d énergie', icon: '🛡️', row: 1, colOffset: 0.6, req: ['en_1'], max: 12, cost: 160, mult: 1.55, stat: 'energyCostMult', val: -0.04 },
    { id: 'en_4', name: 'Double Cuve', desc: '+50 énergie maximale', icon: '🛢️', row: 2, colOffset: 0, req: ['en_2', 'en_3'], max: 20, cost: 720, mult: 1.44, stat: 'maxEnergy', val: 50 },
    { id: 'en_5', name: 'Flux Continu', desc: '+10 énergie par seconde', icon: '🌀', row: 3, colOffset: -0.6, req: ['en_4'], max: 20, cost: 3100, mult: 1.46, stat: 'energyRegen', val: 10 },
    { id: 'en_6', name: 'Refroidissement', desc: '-3% consommation d énergie', icon: '❄️', row: 3, colOffset: 0.6, req: ['en_4'], max: 10, cost: 4000, mult: 1.6, stat: 'energyCostMult', val: -0.03 },
    { id: 'en_7', name: 'Noyau Surchargé', desc: '+120 énergie maximale', icon: '⚛️', row: 4, colOffset: 0, req: ['en_5', 'en_6'], max: 20, cost: 16000, mult: 1.48, stat: 'maxEnergy', val: 120 },
    { id: 'en_8', name: 'Dynamo Solaire', desc: '+25 énergie par seconde', icon: '🌞', row: 5, colOffset: -0.6, req: ['en_7'], max: 15, cost: 75000, mult: 1.52, stat: 'energyRegen', val: 25 },
    { id: 'en_9', name: 'Turbo Thermique', desc: '+25% dégâts bonus de surcharge', icon: '🚀', row: 5, colOffset: 0.6, req: ['en_7'], max: 15, cost: 92000, mult: 1.55, stat: 'globalMult', val: 0.25 },
    { id: 'en_10', name: 'Réacteur Plasma', desc: '+300 énergie maximale', icon: '🔮', row: 6, colOffset: 0, req: ['en_8', 'en_9'], max: 20, cost: 420000, mult: 1.5, stat: 'maxEnergy', val: 300 },
    { id: 'en_11', name: 'Régénération Quantique', desc: '+65 énergie par seconde', icon: '✨', row: 7, colOffset: -0.5, req: ['en_10'], max: 15, cost: 2800000, mult: 1.58, stat: 'energyRegen', val: 65 },
    { id: 'en_12', name: 'Zéro Perte', desc: '-2% consommation d énergie', icon: '♾️', row: 7, colOffset: 0.5, req: ['en_10'], max: 8, cost: 3900000, mult: 1.75, stat: 'energyCostMult', val: -0.02 },
    { id: 'en_13', name: 'Énergie Stellaire', desc: '+150% multiplicateur global', icon: '💫', row: 8, colOffset: 0, req: ['en_11', 'en_12'], max: 20, cost: 26000000, mult: 1.58, stat: 'globalMult', val: 1.5 }
  ]),

  // 4. BRANCHE MOBILITÉ (13 compétences)
  ...makeBranch('mobility', 1220, [
    { id: 'mob_1', name: 'Bottes Légères', desc: '+0.8 vitesse de déplacement', icon: '👟', row: 0, colOffset: 0, req: [], max: 15, cost: 35, mult: 1.45, stat: 'moveSpeed', val: 0.8 },
    { id: 'mob_2', name: 'Ressorts', desc: '+0.6 hauteur de saut', icon: '🦘', row: 1, colOffset: -0.6, req: ['mob_1'], max: 12, cost: 150, mult: 1.5, stat: 'jumpPower', val: 0.6 },
    { id: 'mob_3', name: 'Sprint Turbo', desc: '+8% multiplicateur de sprint', icon: '💨', row: 1, colOffset: 0.6, req: ['mob_1'], max: 12, cost: 180, mult: 1.5, stat: 'sprintMult', val: 0.08 },
    { id: 'mob_4', name: 'Aimant à Pièces', desc: '+1.5 m rayon de collecte auto', icon: '🧲', row: 2, colOffset: 0, req: ['mob_2', 'mob_3'], max: 15, cost: 850, mult: 1.5, stat: 'autoCollect', val: 1.5 },
    { id: 'mob_5', name: 'Pas Supersonique', desc: '+1.2 vitesse de déplacement', icon: '⚡', row: 3, colOffset: -0.6, req: ['mob_4'], max: 12, cost: 3600, mult: 1.55, stat: 'moveSpeed', val: 1.2 },
    { id: 'mob_6', name: 'Jetpack Léger', desc: '+0.9 hauteur de saut', icon: '🎒', row: 3, colOffset: 0.6, req: ['mob_4'], max: 10, cost: 4400, mult: 1.58, stat: 'jumpPower', val: 0.9 },
    { id: 'mob_7', name: 'Vortex de Butin', desc: '+3 m rayon de collecte auto', icon: '🌪️', row: 4, colOffset: 0, req: ['mob_5', 'mob_6'], max: 12, cost: 21000, mult: 1.55, stat: 'autoCollect', val: 3.0 },
    { id: 'mob_8', name: 'Compagnon +1', desc: '+1 familier équipable', icon: '🐾', row: 5, colOffset: -0.6, req: ['mob_7'], max: 3, cost: 140000, mult: 4.5, stat: 'maxPetsEquipped', val: 1 },
    { id: 'mob_9', name: 'Sprint Phénix', desc: '+12% multiplicateur de sprint', icon: '🦅', row: 5, colOffset: 0.6, req: ['mob_7'], max: 10, cost: 110000, mult: 1.6, stat: 'sprintMult', val: 0.12 },
    { id: 'mob_10', name: 'Vitesse Lumière', desc: '+1.5 vitesse de déplacement', icon: '🌠', row: 6, colOffset: 0, req: ['mob_8', 'mob_9'], max: 10, cost: 720000, mult: 1.6, stat: 'moveSpeed', val: 1.5 },
    { id: 'mob_11', name: 'Gravité Réduite', desc: '+1.2 hauteur de saut', icon: '🌙', row: 7, colOffset: -0.5, req: ['mob_10'], max: 8, cost: 4500000, mult: 1.68, stat: 'jumpPower', val: 1.2 },
    { id: 'mob_12', name: 'Aimant Planétaire', desc: '+6 m rayon de collecte auto', icon: '🪐', row: 7, colOffset: 0.5, req: ['mob_10'], max: 10, cost: 5200000, mult: 1.65, stat: 'autoCollect', val: 6.0 },
    { id: 'mob_13', name: 'Maître de l Escouade', desc: '+1 familier équipable (max)', icon: '👑', row: 8, colOffset: 0, req: ['mob_11', 'mob_12'], max: 2, cost: 35000000, mult: 6.0, stat: 'maxPetsEquipped', val: 1 }
  ]),

  // 5. BRANCHE AVANCÉE (13 compétences)
  ...makeBranch('advanced', 1560, [
    { id: 'adv_1', name: 'Combustion Auto', desc: 'Débloque le tir automatique (niv 1+)', icon: '🤖', row: 0, colOffset: 0, req: [], max: 5, cost: 500, mult: 3.5, stat: 'autoBurn', val: 1 },
    { id: 'adv_2', name: 'Feu Passif', desc: '+15 dégâts passifs/s autour de toi', icon: '🕯️', row: 1, colOffset: -0.6, req: ['adv_1'], max: 20, cost: 1800, mult: 1.48, stat: 'passiveDps', val: 15 },
    { id: 'adv_3', name: 'Gains Hors Ligne', desc: '+25% efficacité des gains hors ligne', icon: '⏰', row: 1, colOffset: 0.6, req: ['adv_1'], max: 15, cost: 2200, mult: 1.5, stat: 'offlineMult', val: 0.25 },
    { id: 'adv_4', name: 'Synergie Globale', desc: '+30% multiplicateur global', icon: '🔗', row: 2, colOffset: 0, req: ['adv_2', 'adv_3'], max: 20, cost: 9500, mult: 1.52, stat: 'globalMult', val: 0.3 },
    { id: 'adv_5', name: 'Braise Éternelle', desc: '+90 dégâts passifs/s', icon: '🔥', row: 3, colOffset: -0.6, req: ['adv_4'], max: 20, cost: 45000, mult: 1.5, stat: 'passiveDps', val: 90 },
    { id: 'adv_6', name: 'Écho de Prestige', desc: '+25% points de prestige gagnés', icon: '⭐', row: 3, colOffset: 0.6, req: ['adv_4'], max: 15, cost: 65000, mult: 1.6, stat: 'prestigeGainMult', val: 0.25 },
    { id: 'adv_7', name: 'Hyper Croissance', desc: '+75% multiplicateur global', icon: '📊', row: 4, colOffset: 0, req: ['adv_5', 'adv_6'], max: 20, cost: 280000, mult: 1.55, stat: 'globalMult', val: 0.75 },
    { id: 'adv_8', name: 'Aura Incandescente', desc: '+600 dégâts passifs/s', icon: '☄️', row: 5, colOffset: -0.6, req: ['adv_7'], max: 20, cost: 1400000, mult: 1.52, stat: 'passiveDps', val: 600 },
    { id: 'adv_9', name: 'Sommeil Doré', desc: '+50% gains hors ligne', icon: '🌙', row: 5, colOffset: 0.6, req: ['adv_7'], max: 12, cost: 1900000, mult: 1.58, stat: 'offlineMult', val: 0.5 },
    { id: 'adv_10', name: 'Catalyseur Prestige', desc: '+50% points de prestige gagnés', icon: '🌠', row: 6, colOffset: 0, req: ['adv_8', 'adv_9'], max: 15, cost: 9500000, mult: 1.62, stat: 'prestigeGainMult', val: 0.5 },
    { id: 'adv_11', name: 'Météore Passif', desc: '+4500 dégâts passifs/s', icon: '🌋', row: 7, colOffset: -0.5, req: ['adv_10'], max: 20, cost: 55000000, mult: 1.55, stat: 'passiveDps', val: 4500 },
    { id: 'adv_12', name: 'Ascension Finale', desc: '+200% multiplicateur global', icon: '💎', row: 7, colOffset: 0.5, req: ['adv_10'], max: 15, cost: 75000000, mult: 1.62, stat: 'globalMult', val: 2.0 },
    { id: 'adv_13', name: 'Singularité Infinie', desc: '+500% multiplicateur global', icon: '🕳️', row: 8, colOffset: 0, req: ['adv_11', 'adv_12'], max: 25, cost: 500000000, mult: 1.65, stat: 'globalMult', val: 5.0 }
  ])
];

export const BRANCH_META: Record<SkillBranch, { label: string; color: string; icon: string }> = {
  power: { label: 'Puissance', color: '#ef4444', icon: '🔥' },
  economy: { label: 'Économie', color: '#facc15', icon: '🪙' },
  energy: { label: 'Énergie', color: '#38bdf8', icon: '⚡' },
  mobility: { label: 'Mobilité', color: '#22c55e', icon: '💨' },
  advanced: { label: 'Avancée', color: '#c084fc', icon: '✨' }
};
