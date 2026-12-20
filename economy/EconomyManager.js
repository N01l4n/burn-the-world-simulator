import { FLAMES } from '../config/flames.js';
import { PETS } from '../config/pets.js';
import { PRESTIGE_NODES } from '../config/prestige.js';
import { SKILLS } from '../config/skills.js';
import { safeNum } from '../utils/numbers.js';
export class EconomyManager {
    getBalance(save, currency) {
        return save[currency];
    }
    canAfford(save, currency, amount) {
        return save[currency] >= amount;
    }
    spend(save, currency, amount) {
        const cost = Math.max(0, safeNum(amount));
        if (save[currency] < cost)
            return false;
        save[currency] = Math.max(0, safeNum(save[currency] - cost));
        return true;
    }
    add(save, currency, amount) {
        const gain = Math.max(0, safeNum(amount));
        save[currency] = safeNum(save[currency] + gain);
        if (currency === 'coins')
            save.totals.coinsEarned = safeNum(save.totals.coinsEarned + gain);
        if (currency === 'gems')
            save.totals.gemsEarned = safeNum(save.totals.gemsEarned + gain);
    }
    isPotionActive(save, id) {
        return (save.activePotions[id] ?? 0) > Date.now();
    }
    computeStats(save, activeEvent = null) {
        const stats = {
            damage: 8,
            aoeRadius: 2.3,
            range: 9.5,
            tickRate: 1.0,
            critChance: 0.05,
            critMult: 2.0,
            chainChance: 0,
            chainCount: 1,
            coinMult: 1.0,
            flatCoinBonus: 0,
            gemChance: 0.03,
            destroyBonus: 1.0,
            progressBonus: 0,
            maxEnergy: 100,
            energyRegen: 22,
            energyCostMult: 1.0,
            moveSpeed: 12,
            jumpPower: 11.5,
            sprintMult: 1.45,
            autoCollect: 4.5,
            autoBurn: 0,
            passiveDps: 0,
            offlineMult: 0.25,
            globalMult: 1.0,
            prestigeGainMult: 1.0,
            maxPetsEquipped: 3,
            luckMult: 1.0
        };
        // 1. Skill Tree bonuses
        for (const sk of SKILLS) {
            const lvl = save.skillLevels[sk.id] ?? 0;
            if (lvl <= 0)
                continue;
            const v = sk.perLevel * lvl;
            switch (sk.statKey) {
                case 'damage':
                    stats.damage += v;
                    break;
                case 'aoeRadius':
                    stats.aoeRadius += v;
                    break;
                case 'range':
                    stats.range += v;
                    break;
                case 'tickRate':
                    stats.tickRate += v;
                    break;
                case 'critChance':
                    stats.critChance += v;
                    break;
                case 'critMult':
                    stats.critMult += v;
                    break;
                case 'chainChance':
                    stats.chainChance += v;
                    break;
                case 'chainCount':
                    stats.chainCount += v;
                    break;
                case 'coinMult':
                    stats.coinMult += v;
                    break;
                case 'flatCoinBonus':
                    stats.flatCoinBonus += v;
                    break;
                case 'gemChance':
                    stats.gemChance += v;
                    break;
                case 'destroyBonus':
                    stats.destroyBonus += v;
                    break;
                case 'progressBonus':
                    stats.progressBonus += v;
                    break;
                case 'maxEnergy':
                    stats.maxEnergy += v;
                    break;
                case 'energyRegen':
                    stats.energyRegen += v;
                    break;
                case 'energyCostMult':
                    stats.energyCostMult += v;
                    break;
                case 'moveSpeed':
                    stats.moveSpeed += v;
                    break;
                case 'jumpPower':
                    stats.jumpPower += v;
                    break;
                case 'sprintMult':
                    stats.sprintMult += v;
                    break;
                case 'autoCollect':
                    stats.autoCollect += v;
                    break;
                case 'autoBurn':
                    stats.autoBurn += v;
                    break;
                case 'passiveDps':
                    stats.passiveDps += v;
                    break;
                case 'offlineMult':
                    stats.offlineMult += v;
                    break;
                case 'globalMult':
                    stats.globalMult += v;
                    break;
                case 'prestigeGainMult':
                    stats.prestigeGainMult += v;
                    break;
                case 'maxPetsEquipped':
                    stats.maxPetsEquipped += v;
                    break;
                case 'luckMult':
                    stats.luckMult += v;
                    break;
            }
        }
        // 2. Equipped Flame multipliers
        const flame = FLAMES.find((f) => f.id === save.equippedFlameId) ?? FLAMES[0];
        stats.damage *= flame.damageMult;
        stats.range += flame.rangeBonus;
        stats.aoeRadius += flame.radiusBonus;
        stats.tickRate += flame.speedBonus;
        stats.coinMult *= flame.coinMult;
        // 3. Equipped Pets bonuses (Normal = 1x, Shiny = 1.6x, Rainbow = 2.6x)
        let petCoinMult = 1;
        let petDmgMult = 1;
        for (const op of save.pets) {
            if (!op.equipped)
                continue;
            const def = PETS.find((p) => p.id === op.petId);
            if (!def)
                continue;
            const tierMult = op.tier === 'rainbow' ? 2.6 : op.tier === 'shiny' ? 1.6 : 1.0;
            petCoinMult += (def.coinMult - 1) * tierMult;
            petDmgMult += (def.dmgMult - 1) * tierMult;
            stats.gemChance += def.gemBonus * tierMult;
            stats.moveSpeed += def.speedBonus * 0.4;
        }
        stats.coinMult *= petCoinMult;
        stats.damage *= petDmgMult;
        // 4. Prestige permanent bonuses + Prestige Tree
        const basePrestigeMult = (1 + save.prestiges * 0.75) * Math.pow(4, save.superPrestiges);
        stats.globalMult *= basePrestigeMult;
        for (const pn of PRESTIGE_NODES) {
            const lvl = save.prestigeLevels[pn.id] ?? 0;
            if (lvl <= 0)
                continue;
            const v = pn.perLevel * lvl;
            if (pn.statKey === 'damageMult')
                stats.damage *= (1 + v);
            if (pn.statKey === 'coinMult')
                stats.coinMult *= (1 + v);
            if (pn.statKey === 'energyMult') {
                stats.maxEnergy *= (1 + v);
                stats.energyRegen *= (1 + v);
            }
            if (pn.statKey === 'luckMult')
                stats.luckMult += v;
            if (pn.statKey === 'extraPets')
                stats.maxPetsEquipped += v;
            if (pn.statKey === 'aoeBonus')
                stats.aoeRadius += v;
            if (pn.statKey === 'gemMult')
                stats.gemChance *= (1 + v);
            if (pn.statKey === 'superGlobalMult')
                stats.globalMult *= Math.pow(2, lvl);
        }
        // 5. World unlock progress bonus
        if (stats.progressBonus > 0) {
            stats.coinMult *= (1 + stats.progressBonus * save.unlockedWorlds.length);
        }
        // 6. Active Potions
        if (this.isPotionActive(save, 'coins2'))
            stats.coinMult *= 2;
        if (this.isPotionActive(save, 'coins5'))
            stats.coinMult *= 5;
        if (this.isPotionActive(save, 'dmg2'))
            stats.damage *= 2;
        if (this.isPotionActive(save, 'dmg5'))
            stats.damage *= 5;
        if (this.isPotionActive(save, 'luck2')) {
            stats.luckMult *= 2;
            stats.gemChance *= 2;
        }
        if (this.isPotionActive(save, 'infEnergy'))
            stats.energyCostMult = 0;
        // 7. Random Global Event
        if (activeEvent && activeEvent.endsAt > Date.now()) {
            stats.coinMult *= activeEvent.coinMult;
            stats.damage *= activeEvent.dmgMult;
            stats.gemChance *= activeEvent.gemMult;
        }
        // Apply global multiplier & clamp safe ranges
        stats.damage = safeNum(stats.damage * stats.globalMult);
        stats.coinMult = safeNum(stats.coinMult * stats.destroyBonus * stats.globalMult);
        stats.critChance = Math.min(0.85, Math.max(0.05, stats.critChance));
        stats.chainChance = Math.min(0.85, Math.max(0, stats.chainChance));
        stats.gemChance = Math.min(0.85, Math.max(0.01, stats.gemChance));
        stats.energyCostMult = Math.max(0, Math.min(1, stats.energyCostMult));
        stats.maxPetsEquipped = Math.min(8, Math.floor(stats.maxPetsEquipped));
        return stats;
    }
    computeOfflineReward(save, stats, worldCoinValue) {
        const elapsedSec = Math.floor((Date.now() - save.savedAt) / 1000);
        if (elapsedSec < 30 || save.totals.blocksDestroyed < 10)
            return { seconds: 0, coins: 0 };
        const cappedSec = Math.min(elapsedSec, 4 * 3600); // 4h cap
        const blocksPerSec = Math.max(0.4, stats.tickRate * 0.6 + (stats.autoBurn > 0 ? 1.5 : 0));
        const coins = safeNum(Math.floor(cappedSec * blocksPerSec * worldCoinValue * stats.coinMult * stats.offlineMult * 0.15));
        return { seconds: cappedSec, coins };
    }
}
