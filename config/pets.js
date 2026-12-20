export const RARITY_COLORS = {
    'Commun': '#94a3b8',
    'Peu commun': '#22c55e',
    'Rare': '#38bdf8',
    'Épique': '#c084fc',
    'Légendaire': '#f59e0b',
    'Mythique': '#f43f5e',
    'Divin': '#fde047',
    'Secret': '#e879f9'
};
export const PETS = [
    // Monde 0 : Prairie (4)
    { id: 'pet_slime', name: 'Slime Braise', rarity: 'Commun', worldId: 0, color: '#4ade80', accent: '#fef08a', shape: 'cube', coinMult: 1.25, dmgMult: 1.15, gemBonus: 0, speedBonus: 0 },
    { id: 'pet_chick', name: 'Poussin Feu', rarity: 'Peu commun', worldId: 0, color: '#facc15', accent: '#f97316', shape: 'sphere', coinMult: 1.55, dmgMult: 1.35, gemBonus: 0.005, speedBonus: 0.2 },
    { id: 'pet_fox', name: 'Renard Flamboyant', rarity: 'Rare', worldId: 0, color: '#fb923c', accent: '#ffffff', shape: 'octa', coinMult: 2.1, dmgMult: 1.8, gemBonus: 0.01, speedBonus: 0.5 },
    { id: 'pet_deer', name: 'Cerf Solaire', rarity: 'Épique', worldId: 0, color: '#eab308', accent: '#38bdf8', shape: 'cone', coinMult: 3.4, dmgMult: 2.8, gemBonus: 0.02, speedBonus: 0.8 },
    // Monde 1 : Désert (3)
    { id: 'pet_scarab', name: 'Scarabée Doré', rarity: 'Commun', worldId: 1, color: '#fbbf24', accent: '#92400e', shape: 'cube', coinMult: 2.2, dmgMult: 1.9, gemBonus: 0.01, speedBonus: 0.2 },
    { id: 'pet_scorp', name: 'Scorpion Sable', rarity: 'Rare', worldId: 1, color: '#ea580c', accent: '#fef08a', shape: 'octa', coinMult: 3.8, dmgMult: 3.2, gemBonus: 0.015, speedBonus: 0.4 },
    { id: 'pet_sphinx', name: 'Mini Sphinx', rarity: 'Légendaire', worldId: 1, color: '#f59e0b', accent: '#22d3ee', shape: 'cone', coinMult: 7.5, dmgMult: 6.2, gemBonus: 0.03, speedBonus: 0.8 },
    // Monde 2 : Forêt (3)
    { id: 'pet_sprout', name: 'Esprit Feuille', rarity: 'Peu commun', worldId: 2, color: '#10b981', accent: '#a7f3d0', shape: 'sphere', coinMult: 4.5, dmgMult: 3.8, gemBonus: 0.015, speedBonus: 0.4 },
    { id: 'pet_owl', name: 'Chouette Émeraude', rarity: 'Épique', worldId: 2, color: '#059669', accent: '#fde047', shape: 'octa', coinMult: 8.5, dmgMult: 7.2, gemBonus: 0.025, speedBonus: 0.7 },
    { id: 'pet_ent', name: 'Gardien Ancien', rarity: 'Légendaire', worldId: 2, color: '#65a30d', accent: '#f97316', shape: 'cube', coinMult: 15, dmgMult: 13, gemBonus: 0.04, speedBonus: 0.9 },
    // Monde 3 : Glace (3)
    { id: 'pet_pingu', name: 'Pingouin Givre', rarity: 'Peu commun', worldId: 3, color: '#38bdf8', accent: '#ffffff', shape: 'sphere', coinMult: 10, dmgMult: 8.5, gemBonus: 0.02, speedBonus: 0.5 },
    { id: 'pet_yeti', name: 'Mini Yéti', rarity: 'Épique', worldId: 3, color: '#bae6fd', accent: '#0284c7', shape: 'cube', coinMult: 20, dmgMult: 18, gemBonus: 0.035, speedBonus: 0.7 },
    { id: 'pet_glacier', name: 'Dragon Polaire', rarity: 'Mythique', worldId: 3, color: '#0ea5e9', accent: '#e0f2fe', shape: 'torus', coinMult: 42, dmgMult: 36, gemBonus: 0.055, speedBonus: 1.2 },
    // Monde 4 : Volcan (3)
    { id: 'pet_imp', name: 'Diablotin Lave', rarity: 'Rare', worldId: 4, color: '#ef4444', accent: '#fde047', shape: 'octa', coinMult: 28, dmgMult: 25, gemBonus: 0.03, speedBonus: 0.7 },
    { id: 'pet_golem', name: 'Golem Magma', rarity: 'Légendaire', worldId: 4, color: '#dc2626', accent: '#f97316', shape: 'cube', coinMult: 62, dmgMult: 56, gemBonus: 0.05, speedBonus: 0.8 },
    { id: 'pet_phoenix', name: 'Phénix Suprême', rarity: 'Mythique', worldId: 4, color: '#f97316', accent: '#fef08a', shape: 'cone', coinMult: 135, dmgMult: 120, gemBonus: 0.07, speedBonus: 1.5 },
    // Monde 5 : Cristal (3)
    { id: 'pet_prism', name: 'Prisme Vivant', rarity: 'Rare', worldId: 5, color: '#d946ef', accent: '#f0abfc', shape: 'octa', coinMult: 80, dmgMult: 72, gemBonus: 0.05, speedBonus: 0.8 },
    { id: 'pet_amethyst', name: 'Loup Améthyste', rarity: 'Légendaire', worldId: 5, color: '#a855f7', accent: '#38bdf8', shape: 'cone', coinMult: 185, dmgMult: 165, gemBonus: 0.08, speedBonus: 1.2 },
    { id: 'pet_diamond', name: 'Cœur de Diamant', rarity: 'Divin', worldId: 5, color: '#38bdf8', accent: '#ffffff', shape: 'octa', coinMult: 420, dmgMult: 380, gemBonus: 0.12, speedBonus: 1.6 },
    // Monde 6 : Tech (3)
    { id: 'pet_drone', name: 'Drone Laser', rarity: 'Épique', worldId: 6, color: '#06b6d4', accent: '#34d399', shape: 'torus', coinMult: 260, dmgMult: 240, gemBonus: 0.06, speedBonus: 1.3 },
    { id: 'pet_bot', name: 'Cyber Bot X9', rarity: 'Légendaire', worldId: 6, color: '#3b82f6', accent: '#22d3ee', shape: 'cube', coinMult: 580, dmgMult: 520, gemBonus: 0.09, speedBonus: 1.5 },
    { id: 'pet_core', name: 'IA Quantique', rarity: 'Divin', worldId: 6, color: '#22d3ee', accent: '#f43f5e', shape: 'sphere', coinMult: 1400, dmgMult: 1250, gemBonus: 0.14, speedBonus: 2.0 },
    // Monde 7 : Espace (3)
    { id: 'pet_comet', name: 'Comète Bleue', rarity: 'Épique', worldId: 7, color: '#818cf8', accent: '#38bdf8', shape: 'sphere', coinMult: 900, dmgMult: 820, gemBonus: 0.08, speedBonus: 1.6 },
    { id: 'pet_astro', name: 'Chat Cosmonaute', rarity: 'Mythique', worldId: 7, color: '#6366f1', accent: '#fef08a', shape: 'cube', coinMult: 2400, dmgMult: 2100, gemBonus: 0.12, speedBonus: 1.8 },
    { id: 'pet_nebula', name: 'Dragon Nébuleuse', rarity: 'Divin', worldId: 7, color: '#ec4899', accent: '#818cf8', shape: 'torus', coinMult: 6200, dmgMult: 5500, gemBonus: 0.18, speedBonus: 2.2 },
    // Monde 8 : Néant (3)
    { id: 'pet_wisp', name: 'Ombre du Néant', rarity: 'Légendaire', worldId: 8, color: '#7c3aed', accent: '#f0abfc', shape: 'octa', coinMult: 3800, dmgMult: 3400, gemBonus: 0.12, speedBonus: 1.8 },
    { id: 'pet_eye', name: 'Œil Abyssal', rarity: 'Mythique', worldId: 8, color: '#4c1d95', accent: '#ec4899', shape: 'sphere', coinMult: 9800, dmgMult: 8800, gemBonus: 0.16, speedBonus: 2.1 },
    { id: 'pet_singularity', name: 'Singularité Noire', rarity: 'Secret', worldId: 8, color: '#090014', accent: '#e879f9', shape: 'torus', coinMult: 28000, dmgMult: 25000, gemBonus: 0.25, speedBonus: 2.6 },
    // Monde 9 : Divin (4)
    { id: 'pet_cherub', name: 'Esprit Doré', rarity: 'Légendaire', worldId: 9, color: '#fde047', accent: '#ffffff', shape: 'sphere', coinMult: 18000, dmgMult: 16000, gemBonus: 0.15, speedBonus: 2.0 },
    { id: 'pet_seraph', name: 'Séraphin Solaire', rarity: 'Mythique', worldId: 9, color: '#facc15', accent: '#38bdf8', shape: 'cone', coinMult: 48000, dmgMult: 44000, gemBonus: 0.22, speedBonus: 2.4 },
    { id: 'pet_titan', name: 'Titan Céleste', rarity: 'Divin', worldId: 9, color: '#ffffff', accent: '#facc15', shape: 'octa', coinMult: 140000, dmgMult: 125000, gemBonus: 0.3, speedBonus: 2.8 },
    { id: 'pet_omega', name: 'Oméga Incandescent', rarity: 'Secret', worldId: 9, color: '#fde047', accent: '#e879f9', shape: 'torus', coinMult: 450000, dmgMult: 400000, gemBonus: 0.45, speedBonus: 3.5 }
];
export const EGGS = [
    { id: 'egg_prairie', worldId: 0, name: 'Œuf Prairie', color: '#4ade80', accent: '#fef08a', cost: 250, currency: 'coins', pool: [{ petId: 'pet_slime', weight: 52 }, { petId: 'pet_chick', weight: 30 }, { petId: 'pet_fox', weight: 14 }, { petId: 'pet_deer', weight: 4 }] },
    { id: 'egg_desert', worldId: 1, name: 'Œuf Désert', color: '#fbbf24', accent: '#ea580c', cost: 3500, currency: 'coins', pool: [{ petId: 'pet_scarab', weight: 58 }, { petId: 'pet_scorp', weight: 32 }, { petId: 'pet_sphinx', weight: 10 }] },
    { id: 'egg_forest', worldId: 2, name: 'Œuf Forêt', color: '#10b981', accent: '#a7f3d0', cost: 32000, currency: 'coins', pool: [{ petId: 'pet_sprout', weight: 56 }, { petId: 'pet_owl', weight: 32 }, { petId: 'pet_ent', weight: 12 }] },
    { id: 'egg_ice', worldId: 3, name: 'Œuf Glacé', color: '#38bdf8', accent: '#e0f2fe', cost: 320000, currency: 'coins', pool: [{ petId: 'pet_pingu', weight: 56 }, { petId: 'pet_yeti', weight: 34 }, { petId: 'pet_glacier', weight: 10 }] },
    { id: 'egg_volcano', worldId: 4, name: 'Œuf Volcanique', color: '#ef4444', accent: '#fde047', cost: 4200000, currency: 'coins', pool: [{ petId: 'pet_imp', weight: 55 }, { petId: 'pet_golem', weight: 35 }, { petId: 'pet_phoenix', weight: 10 }] },
    { id: 'egg_crystal', worldId: 5, name: 'Œuf Cristal', color: '#d946ef', accent: '#38bdf8', cost: 65000000, currency: 'coins', pool: [{ petId: 'pet_prism', weight: 55 }, { petId: 'pet_amethyst', weight: 36 }, { petId: 'pet_diamond', weight: 9 }] },
    { id: 'egg_tech', worldId: 6, name: 'Œuf Cyber', color: '#06b6d4', accent: '#34d399', cost: 1100000000, currency: 'coins', pool: [{ petId: 'pet_drone', weight: 56 }, { petId: 'pet_bot', weight: 35 }, { petId: 'pet_core', weight: 9 }] },
    { id: 'egg_space', worldId: 7, name: 'Œuf Stellaire', color: '#6366f1', accent: '#ec4899', cost: 22000000000, currency: 'coins', pool: [{ petId: 'pet_comet', weight: 56 }, { petId: 'pet_astro', weight: 35 }, { petId: 'pet_nebula', weight: 9 }] },
    { id: 'egg_void', worldId: 8, name: 'Œuf du Néant', color: '#4c1d95', accent: '#e879f9', cost: 500000000000, currency: 'coins', pool: [{ petId: 'pet_wisp', weight: 56 }, { petId: 'pet_eye', weight: 38 }, { petId: 'pet_singularity', weight: 6 }] },
    { id: 'egg_divine', worldId: 9, name: 'Œuf Divin', color: '#fde047', accent: '#ffffff', cost: 15000000000000, currency: 'coins', pool: [{ petId: 'pet_cherub', weight: 50 }, { petId: 'pet_seraph', weight: 34 }, { petId: 'pet_titan', weight: 13 }, { petId: 'pet_omega', weight: 3 }] }
];
