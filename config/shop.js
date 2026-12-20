export const POTIONS = [
    { id: 'coins2', name: 'Potion Pièces ×2', desc: 'Double tes gains de pièces pendant 5 min', icon: '🪙', color: '#facc15', durationSec: 300, cost: 25, currency: 'gems' },
    { id: 'coins5', name: 'Élixir Pièces ×5', desc: 'Multiplie tes pièces par 5 pendant 3 min', icon: '👑', color: '#f59e0b', durationSec: 180, cost: 90, currency: 'gems' },
    { id: 'dmg2', name: 'Potion Dégâts ×2', desc: 'Double les dégâts de tes flammes pendant 5 min', icon: '🔥', color: '#ef4444', durationSec: 300, cost: 25, currency: 'gems' },
    { id: 'dmg5', name: 'Fureur Dégâts ×5', desc: 'Multiplie les dégâts par 5 pendant 3 min', icon: '💥', color: '#dc2626', durationSec: 180, cost: 95, currency: 'gems' },
    { id: 'luck2', name: 'Potion Chance ×2', desc: 'Double ta chance sur les œufs et gemmes (5 min)', icon: '🍀', color: '#22c55e', durationSec: 300, cost: 40, currency: 'gems' },
    { id: 'infEnergy', name: 'Énergie Infinie', desc: 'Jauge d énergie illimitée pendant 3 min', icon: '⚡', color: '#38bdf8', durationSec: 180, cost: 60, currency: 'gems' }
];
export const CHESTS = [
    {
        id: 'chest_bronze',
        name: 'Coffre de Braise',
        desc: 'Donne pièces bonus + 1 potion aléatoire + 20 gemmes',
        icon: '🧰',
        color: '#d97706',
        cost: 45,
        currency: 'gems',
        coinSeconds: 120,
        gemsBack: 20,
        potions: 1
    },
    {
        id: 'chest_gold',
        name: 'Coffre Royal',
        desc: 'Grosse pluie de pièces + 2 potions + 1 jeton monde',
        icon: '👑',
        color: '#facc15',
        cost: 150,
        currency: 'gems',
        coinSeconds: 450,
        gemsBack: 45,
        potions: 2
    },
    {
        id: 'chest_cosmic',
        name: 'Coffre Cosmique',
        desc: 'Méga butin + 3 potions rares + 3 jetons monde',
        icon: '🌌',
        color: '#a855f7',
        cost: 400,
        currency: 'gems',
        coinSeconds: 1500,
        gemsBack: 110,
        potions: 3
    }
];
export const COSMETICS = [
    { id: 'suit_default', name: 'Pyro Standard', desc: 'Combinaison ignifugée classique', icon: '🧑‍🚀', suitColor: '#f97316', visorColor: '#38bdf8', tankColor: '#ef4444', cost: 0, currency: 'coins' },
    { id: 'suit_cyber', name: 'Cyber Néon', desc: 'Armure cyan et carbone haute technologie', icon: '🤖', suitColor: '#06b6d4', visorColor: '#f43f5e', tankColor: '#0f172a', cost: 120, currency: 'gems' },
    { id: 'suit_gold', name: 'Empereur Doré', desc: 'Armure d or massif réfléchissante', icon: '👑', suitColor: '#facc15', visorColor: '#ffffff', tankColor: '#d97706', cost: 350, currency: 'gems' },
    { id: 'suit_emerald', name: 'Gardien Émeraude', desc: 'Tenue tactique de la forêt ancienne', icon: '🌿', suitColor: '#10b981', visorColor: '#fef08a', tankColor: '#065f46', cost: 2, currency: 'worldTokens' },
    { id: 'suit_void', name: 'Seigneur du Néant', desc: 'Combinaison sombre chargée d antimatière', icon: '🕳️', suitColor: '#4c1d95', visorColor: '#e879f9', tankColor: '#090014', cost: 5, currency: 'worldTokens' },
    { id: 'suit_divine', name: 'Avatar Divin', desc: 'Tenue céleste lumineuse ultime', icon: '✨', suitColor: '#ffffff', visorColor: '#fde047', tankColor: '#38bdf8', cost: 10, currency: 'worldTokens' }
];
