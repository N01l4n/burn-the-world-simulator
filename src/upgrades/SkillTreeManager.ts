import { SKILLS } from '../config/skills';
import { BuyMode, SaveData, SkillNodeConfig } from '../config/types';
import { EconomyManager } from '../economy/EconomyManager';
import { geometricCost, maxAffordableLevels } from '../utils/numbers';

export class SkillTreeManager {
  constructor(private readonly eco: EconomyManager) {}

  public isUnlocked(save: SaveData, node: SkillNodeConfig): boolean {
    if (node.requires.length === 0) return true;
    return node.requires.every((reqId) => (save.skillLevels[reqId] ?? 0) > 0);
  }

  public getPurchaseQuote(save: SaveData, node: SkillNodeConfig, mode: BuyMode): { count: number; cost: number } {
    const lvl = save.skillLevels[node.id] ?? 0;
    const rem = node.maxLevel - lvl;
    if (rem <= 0) return { count: 0, cost: 0 };

    if (mode === 'MAX') {
      const budget = this.eco.getBalance(save, node.currency);
      const q = maxAffordableLevels(node.baseCost, node.costMult, lvl, node.maxLevel, budget);
      return q.count > 0 ? q : { count: 1, cost: geometricCost(node.baseCost, node.costMult, lvl, 1) };
    }
    const count = Math.min(mode, rem);
    return { count, cost: geometricCost(node.baseCost, node.costMult, lvl, count) };
  }

  public buy(save: SaveData, skillId: string, mode: BuyMode): { bought: number; cost: number } {
    const node = SKILLS.find((s) => s.id === skillId);
    if (!node || !this.isUnlocked(save, node)) return { bought: 0, cost: 0 };
    const quote = this.getPurchaseQuote(save, node, mode);
    if (quote.count <= 0 || !this.eco.spend(save, node.currency, quote.cost)) {
      return { bought: 0, cost: 0 };
    }
    save.skillLevels[node.id] = (save.skillLevels[node.id] ?? 0) + quote.count;
    return { bought: quote.count, cost: quote.cost };
  }
}
