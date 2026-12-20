import { safeNum } from '../utils/numbers.js';
export const SAVE_KEY = 'burn_the_world_sim_v1';
export const SAVE_VERSION = 1;
export function createDefaultSave() {
    return {
        version: SAVE_VERSION,
        savedAt: Date.now(),
        coins: 0,
        gems: 20,
        prestigePoints: 0,
        worldTokens: 0,
        currentWorldId: 0,
        unlockedWorlds: [0],
        worldDestroyedCounts: { 0: 0 },
        worldMilestonesClaimed: {},
        equippedFlameId: 'classic',
        unlockedFlames: ['classic'],
        skillLevels: {},
        prestigeLevels: {},
        prestiges: 0,
        superPrestiges: 0,
        pets: [],
        discoveredPets: [],
        activePotions: {},
        potionInventory: { coins2: 1, dmg2: 1 },
        equippedCosmeticId: 'suit_default',
        unlockedCosmetics: ['suit_default'],
        claimedQuests: [],
        claimedAchievements: [],
        dailyStreak: 0,
        lastDailyClaim: 0,
        buyMode: 1,
        totals: {
            blocksDestroyed: 0,
            coinsEarned: 0,
            gemsEarned: 0,
            eggsHatched: 0,
            crits: 0,
            playTimeSec: 0
        },
        settings: {
            quality: 'medium',
            soundEnabled: true,
            musicEnabled: false,
            sfxVolume: 0.45,
            cameraShake: true,
            showFloatingNumbers: true,
            autoBurnEnabled: false,
            mobileControls: 'auto'
        }
    };
}
export function validateAndMigrateSave(raw) {
    const def = createDefaultSave();
    if (!raw || typeof raw !== 'object')
        return def;
    const src = raw;
    const merged = {
        ...def,
        version: SAVE_VERSION,
        savedAt: typeof src.savedAt === 'number' && src.savedAt > 0 ? src.savedAt : Date.now(),
        coins: Math.max(0, safeNum(src.coins ?? 0)),
        gems: Math.max(0, safeNum(src.gems ?? 20)),
        prestigePoints: Math.max(0, safeNum(src.prestigePoints ?? 0)),
        worldTokens: Math.max(0, safeNum(src.worldTokens ?? 0)),
        currentWorldId: typeof src.currentWorldId === 'number' ? Math.max(0, Math.min(9, Math.floor(src.currentWorldId))) : 0,
        unlockedWorlds: Array.isArray(src.unlockedWorlds) && src.unlockedWorlds.length > 0
            ? Array.from(new Set(src.unlockedWorlds.filter((n) => typeof n === 'number' && n >= 0 && n <= 9)))
            : [0],
        worldDestroyedCounts: src.worldDestroyedCounts && typeof src.worldDestroyedCounts === 'object' ? { ...src.worldDestroyedCounts } : { 0: 0 },
        worldMilestonesClaimed: src.worldMilestonesClaimed && typeof src.worldMilestonesClaimed === 'object' ? { ...src.worldMilestonesClaimed } : {},
        equippedFlameId: typeof src.equippedFlameId === 'string' ? src.equippedFlameId : 'classic',
        unlockedFlames: Array.isArray(src.unlockedFlames) && src.unlockedFlames.length > 0
            ? Array.from(new Set(src.unlockedFlames.filter((s) => typeof s === 'string')))
            : ['classic'],
        skillLevels: src.skillLevels && typeof src.skillLevels === 'object' ? { ...src.skillLevels } : {},
        prestigeLevels: src.prestigeLevels && typeof src.prestigeLevels === 'object' ? { ...src.prestigeLevels } : {},
        prestiges: Math.max(0, Math.floor(safeNum(src.prestiges ?? 0))),
        superPrestiges: Math.max(0, Math.floor(safeNum(src.superPrestiges ?? 0))),
        pets: Array.isArray(src.pets) ? src.pets.filter((p) => p && typeof p.uid === 'string' && typeof p.petId === 'string') : [],
        discoveredPets: Array.isArray(src.discoveredPets) ? Array.from(new Set(src.discoveredPets.filter((s) => typeof s === 'string'))) : [],
        activePotions: src.activePotions && typeof src.activePotions === 'object' ? { ...src.activePotions } : {},
        potionInventory: src.potionInventory && typeof src.potionInventory === 'object' ? { ...src.potionInventory } : { ...def.potionInventory },
        equippedCosmeticId: typeof src.equippedCosmeticId === 'string' ? src.equippedCosmeticId : 'suit_default',
        unlockedCosmetics: Array.isArray(src.unlockedCosmetics) && src.unlockedCosmetics.length > 0
            ? Array.from(new Set(src.unlockedCosmetics.filter((s) => typeof s === 'string')))
            : ['suit_default'],
        claimedQuests: Array.isArray(src.claimedQuests) ? src.claimedQuests.filter((s) => typeof s === 'string') : [],
        claimedAchievements: Array.isArray(src.claimedAchievements) ? src.claimedAchievements.filter((s) => typeof s === 'string') : [],
        dailyStreak: Math.max(0, Math.floor(safeNum(src.dailyStreak ?? 0))),
        lastDailyClaim: Math.max(0, safeNum(src.lastDailyClaim ?? 0)),
        buyMode: src.buyMode === 10 || src.buyMode === 100 || src.buyMode === 'MAX' ? src.buyMode : 1,
        totals: {
            blocksDestroyed: Math.max(0, safeNum(src.totals?.blocksDestroyed ?? 0)),
            coinsEarned: Math.max(0, safeNum(src.totals?.coinsEarned ?? 0)),
            gemsEarned: Math.max(0, safeNum(src.totals?.gemsEarned ?? 0)),
            eggsHatched: Math.max(0, safeNum(src.totals?.eggsHatched ?? 0)),
            crits: Math.max(0, safeNum(src.totals?.crits ?? 0)),
            playTimeSec: Math.max(0, safeNum(src.totals?.playTimeSec ?? 0))
        },
        settings: {
            ...def.settings,
            ...(src.settings && typeof src.settings === 'object' ? src.settings : {})
        }
    };
    if (!merged.unlockedWorlds.includes(0))
        merged.unlockedWorlds.unshift(0);
    if (!merged.unlockedWorlds.includes(merged.currentWorldId))
        merged.currentWorldId = 0;
    if (!merged.unlockedFlames.includes('classic'))
        merged.unlockedFlames.unshift('classic');
    if (!merged.unlockedFlames.includes(merged.equippedFlameId))
        merged.equippedFlameId = 'classic';
    return merged;
}
export class SaveManager {
    load() {
        try {
            const raw = localStorage.getItem(SAVE_KEY);
            if (!raw)
                return createDefaultSave();
            return validateAndMigrateSave(JSON.parse(raw));
        }
        catch {
            return createDefaultSave();
        }
    }
    save(data) {
        try {
            data.savedAt = Date.now();
            localStorage.setItem(SAVE_KEY, JSON.stringify(data));
            return true;
        }
        catch {
            return false;
        }
    }
    exportString(data) {
        data.savedAt = Date.now();
        const json = JSON.stringify(data);
        return btoa(unescape(encodeURIComponent(json)));
    }
    importString(encoded) {
        try {
            const trimmed = encoded.trim();
            const json = trimmed.startsWith('{') ? trimmed : decodeURIComponent(escape(atob(trimmed)));
            const parsed = JSON.parse(json);
            if (!parsed || typeof parsed !== 'object' || typeof parsed.coins !== 'number')
                return null;
            return validateAndMigrateSave(parsed);
        }
        catch {
            return null;
        }
    }
    reset() {
        try {
            localStorage.removeItem(SAVE_KEY);
        }
        catch { }
        return createDefaultSave();
    }
}
