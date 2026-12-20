import { EGGS, PETS } from '../config/pets';
import { OwnedPet, PetConfig, PetTier, PlayerStats, SaveData } from '../config/types';
import { EconomyManager } from '../economy/EconomyManager';
import { weightedPick } from '../utils/rng';

export class PetManager {
  constructor(private readonly eco: EconomyManager) {}

  public hatchEgg(save: SaveData, eggId: string, stats: PlayerStats): { pet: OwnedPet; def: PetConfig } | null {
    const egg = EGGS.find((e) => e.id === eggId);
    if (!egg) return null;
    if (!this.eco.spend(save, egg.currency, egg.cost)) return null;

    const picked = weightedPick(egg.pool, stats.luckMult);
    const def = PETS.find((p) => p.id === picked.petId) ?? PETS[0];
    const shinyRoll = Math.random();
    const tier: PetTier = shinyRoll < 0.015 * stats.luckMult ? 'rainbow' : shinyRoll < 0.09 * stats.luckMult ? 'shiny' : 'normal';

    const owned: OwnedPet = {
      uid: 'p_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7),
      petId: def.id,
      tier,
      equipped: false
    };
    save.pets.push(owned);
    if (!save.discoveredPets.includes(def.id)) save.discoveredPets.push(def.id);
    save.totals.eggsHatched += 1;

    const equippedCount = save.pets.filter((p) => p.equipped).length;
    if (equippedCount < stats.maxPetsEquipped) owned.equipped = true;
    return { pet: owned, def };
  }

  public getPetPowerScore(op: OwnedPet): number {
    const def = PETS.find((p) => p.id === op.petId);
    if (!def) return 0;
    const tierMult = op.tier === 'rainbow' ? 2.6 : op.tier === 'shiny' ? 1.6 : 1.0;
    return (def.coinMult + def.dmgMult) * tierMult;
  }

  public toggleEquip(save: SaveData, uid: string, maxEquipped: number): boolean {
    const target = save.pets.find((p) => p.uid === uid);
    if (!target) return false;
    if (target.equipped) {
      target.equipped = false;
      return true;
    }
    const currently = save.pets.filter((p) => p.equipped).length;
    if (currently >= maxEquipped) return false;
    target.equipped = true;
    return true;
  }

  public autoEquipBest(save: SaveData, maxEquipped: number): number {
    save.pets.forEach((p) => { p.equipped = false; });
    const sorted = [...save.pets].sort((a, b) => this.getPetPowerScore(b) - this.getPetPowerScore(a));
    const count = Math.min(maxEquipped, sorted.length);
    for (let i = 0; i < count; i++) sorted[i].equipped = true;
    return count;
  }

  public fuseDuplicates(save: SaveData): { fused: number; shinyCreated: number; rainbowCreated: number } {
    let fused = 0;
    let shinyCreated = 0;
    let rainbowCreated = 0;

    for (const fromTier of ['normal', 'shiny'] as const) {
      const toTier: PetTier = fromTier === 'normal' ? 'shiny' : 'rainbow';
      const byId = new Map<string, OwnedPet[]>();
      for (const p of save.pets) {
        if (p.tier !== fromTier) continue;
        const arr = byId.get(p.petId) ?? [];
        arr.push(p);
        byId.set(p.petId, arr);
      }
      for (const [petId, list] of byId.entries()) {
        while (list.length >= 3) {
          const consumed = list.splice(0, 3);
          const wasEquipped = consumed.some((c) => c.equipped);
          const consumedUids = new Set(consumed.map((c) => c.uid));
          save.pets = save.pets.filter((p) => !consumedUids.has(p.uid));
          save.pets.push({
            uid: 'pf_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6),
            petId,
            tier: toTier,
            equipped: wasEquipped
          });
          fused++;
          if (toTier === 'shiny') shinyCreated++;
          else rainbowCreated++;
        }
      }
    }
    return { fused, shinyCreated, rainbowCreated };
  }
}
