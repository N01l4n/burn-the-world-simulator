import { PRESTIGE_NODES } from '../config/prestige';
import { PlayerStats, SaveData } from '../config/types';
import { EconomyManager } from '../economy/EconomyManager';
import { geometricCost } from '../utils/numbers';

export class PrestigeManager {
  constructor(private readonly eco: EconomyManager) {}

  public getRequiredCoins(save: SaveData): number {
    return Math.floor(50_000 * Math.pow(6.5, save.prestiges));
  }

  public getPotentialPoints(save: SaveData, stats: PlayerStats): number {
    const req = this.getRequiredCoins(save);
    if (save.coins < req) return 0;
    const raw = Math.floor(Math.pow(save.coins / req, 0.45) * (1 + save.unlockedWorlds.length * 0.35) * stats.prestigeGainMult);
    return Math.max(1, raw);
  }

  public canPrestige(save: SaveData): boolean {
    return save.coins >= this.getRequiredCoins(save);
  }

  public doPrestige(save: SaveData, stats: PlayerStats): number {
    const gain = this.getPotentialPoints(save, stats);
    if (gain <= 0) return 0;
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

  public canSuperPrestige(save: SaveData): boolean {
    return save.prestiges >= 5 + save.superPrestiges * 5;
  }

  public doSuperPrestige(save: SaveData): boolean {
    if (!this.canSuperPrestige(save)) return false;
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

  public buyPrestigeNode(save: SaveData, nodeId: string): boolean {
    const node = PRESTIGE_NODES.find((n) => n.id === nodeId);
    if (!node) return false;
    if (node.superOnly && save.superPrestiges < 1) return false;
    const lvl = save.prestigeLevels[node.id] ?? 0;
    if (lvl >= node.maxLevel) return false;
    const cost = geometricCost(node.baseCost, node.costMult, lvl, 1);
    if (!this.eco.spend(save, 'prestigePoints', cost)) return false;
    save.prestigeLevels[node.id] = lvl + 1;
    return true;
  }
}
