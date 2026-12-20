import { SKILLS } from '../config/skills.js';
import { geometricCost, maxAffordableLevels } from '../utils/numbers.js';
export class SkillTreeManager {
    eco;
    constructor(eco) {
        this.eco = eco;
    }
    isUnlocked(save, node) {
        if (node.requires.length === 0)
            return true;
        return node.requires.every((reqId) => (save.skillLevels[reqId] ?? 0) > 0);
    }
    getPurchaseQuote(save, node, mode) {
        const lvl = save.skillLevels[node.id] ?? 0;
        const rem = node.maxLevel - lvl;
        if (rem <= 0)
            return { count: 0, cost: 0 };
        if (mode === 'MAX') {
            const budget = this.eco.getBalance(save, node.currency);
            const q = maxAffordableLevels(node.baseCost, node.costMult, lvl, node.maxLevel, budget);
            return q.count > 0 ? q : { count: 1, cost: geometricCost(node.baseCost, node.costMult, lvl, 1) };
        }
        const count = Math.min(mode, rem);
        return { count, cost: geometricCost(node.baseCost, node.costMult, lvl, count) };
    }
    buy(save, skillId, mode) {
        const node = SKILLS.find((s) => s.id === skillId);
        if (!node || !this.isUnlocked(save, node))
            return { bought: 0, cost: 0 };
        const quote = this.getPurchaseQuote(save, node, mode);
        if (quote.count <= 0 || !this.eco.spend(save, node.currency, quote.cost)) {
            return { bought: 0, cost: 0 };
        }
        save.skillLevels[node.id] = (save.skillLevels[node.id] ?? 0) + quote.count;
        return { bought: quote.count, cost: quote.cost };
    }
}
