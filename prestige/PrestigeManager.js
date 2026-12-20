import { PRESTIGE_NODES } from '../config/prestige.js';
import { geometricCost } from '../utils/numbers.js';
export class PrestigeManager {
    eco;
    constructor(eco) {
        this.eco = eco;
    }
    getRequiredCoins(save) {
        return Math.floor(50_000 * Math.pow(6.5, save.prestiges));
    }
    getPotentialPoints(save, stats) {
        const req = this.getRequiredCoins(save);
        if (save.coins < req)
            return 0;
        const raw = Math.floor(Math.pow(save.coins / req, 0.45) * (1 + save.unlockedWorlds.length * 0.35) * stats.prestigeGainMult);
        return Math.max(1, raw);
    }
    canPrestige(save) {
        return save.coins >= this.getRequiredCoins(save);
    }
    doPrestige(save, stats) {
        const gain = this.getPotentialPoints(save, stats);
        if (gain <= 0)
            return 0;
        save.prestigePoints += gain;
        save.prestiges += 1;
        // Reset run currencies, skills, and world destruction progress
        save.coins = 0;
        save.skillLevels = {};
        save.currentWorldId = 0;
        save.unlockedWorlds = [0];
        save.worldDestroyedCounts = { 0: 0 };
        return gain;
    }
    canSuperPrestige(save) {
        return save.prestiges >= 5 + save.superPrestiges * 5;
    }
    doSuperPrestige(save) {
        if (!this.canSuperPrestige(save))
            return false;
        save.superPrestiges += 1;
        save.prestigePoints += 25 * save.superPrestiges;
        save.gems += 300 * save.superPrestiges;
        save.coins = 0;
        save.skillLevels = {};
        save.currentWorldId = 0;
        save.unlockedWorlds = [0];
        save.worldDestroyedCounts = { 0: 0 };
        return true;
    }
    buyPrestigeNode(save, nodeId) {
        const node = PRESTIGE_NODES.find((n) => n.id === nodeId);
        if (!node)
            return false;
        if (node.superOnly && save.superPrestiges < 1)
            return false;
        const lvl = save.prestigeLevels[node.id] ?? 0;
        if (lvl >= node.maxLevel)
            return false;
        const cost = geometricCost(node.baseCost, node.costMult, lvl, 1);
        if (!this.eco.spend(save, 'prestigePoints', cost))
            return false;
        save.prestigeLevels[node.id] = lvl + 1;
        return true;
    }
}
