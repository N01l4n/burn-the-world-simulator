import { describe, expect, it } from 'vitest';
import { FLAMES } from '../src/config/flames';
import { EGGS, PETS } from '../src/config/pets';
import { SKILLS } from '../src/config/skills';
import { WORLDS } from '../src/config/worlds';
import { EconomyManager } from '../src/economy/EconomyManager';
import { PetManager } from '../src/pets/PetManager';
import { PrestigeManager } from '../src/prestige/PrestigeManager';
import { createDefaultSave } from '../src/save/SaveManager';
import { SkillTreeManager } from '../src/upgrades/SkillTreeManager';
describe('Core Game Content & Progression Systems', () => {
    it('meets all content count requirements', () => {
        expect(WORLDS.length).toBeGreaterThanOrEqual(10);
        expect(FLAMES.length).toBeGreaterThanOrEqual(10);
        expect(SKILLS.length).toBeGreaterThanOrEqual(60);
        expect(PETS.length).toBeGreaterThanOrEqual(30);
        expect(EGGS.length).toBeGreaterThanOrEqual(10);
    });
    it('upgrades skills, hatches pets, fuses duplicates, and prestiges cleanly', () => {
        const eco = new EconomyManager();
        const tree = new SkillTreeManager(eco);
        const pets = new PetManager(eco);
        const prestige = new PrestigeManager(eco);
        const save = createDefaultSave();
        // Skill purchase
        eco.add(save, 'coins', 5000);
        const bought = tree.buy(save, 'pwr_1', 10);
        expect(bought.bought).toBeGreaterThan(0);
        const statsAfterSkill = eco.computeStats(save);
        expect(statsAfterSkill.damage).toBeGreaterThan(8);
        // Egg hatching & duplicate fusion
        eco.add(save, 'coins', 50000);
        for (let i = 0; i < 6; i++) {
            expect(pets.hatchEgg(save, 'egg_prairie', statsAfterSkill)).not.toBeNull();
        }
        expect(save.pets.length).toBe(6);
        save.pets.push({ uid: 'f1', petId: 'pet_slime', tier: 'normal', equipped: false }, { uid: 'f2', petId: 'pet_slime', tier: 'normal', equipped: false }, { uid: 'f3', petId: 'pet_slime', tier: 'normal', equipped: false });
        const fused = pets.fuseDuplicates(save);
        expect(fused.shinyCreated).toBeGreaterThanOrEqual(1);
        // Prestige reset & permanent point gain
        eco.add(save, 'coins', 200_000);
        expect(prestige.canPrestige(save)).toBe(true);
        const pp = prestige.doPrestige(save, eco.computeStats(save));
        expect(pp).toBeGreaterThan(0);
        expect(save.prestiges).toBe(1);
        expect(save.coins).toBe(0);
        expect(save.pets.length).toBeGreaterThan(0); // Pets kept on prestige!
    });
});
