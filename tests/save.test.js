import { describe, expect, it } from 'vitest';
import { createDefaultSave, SaveManager, validateAndMigrateSave } from '../src/save/SaveManager';
describe('Save System Validation & Export/Import', () => {
    it('recovers gracefully from corrupted or partial save payloads', () => {
        const recovered = validateAndMigrateSave({ coins: NaN, currentWorldId: 999, unlockedWorlds: [] });
        expect(recovered.coins).toBe(0);
        expect(recovered.currentWorldId).toBe(0);
        expect(recovered.unlockedWorlds).toContain(0);
        expect(recovered.unlockedFlames).toContain('classic');
    });
    it('exports and re-imports save strings accurately', () => {
        const sm = new SaveManager();
        const save = createDefaultSave();
        save.coins = 123456;
        save.gems = 88;
        save.prestiges = 2;
        const encoded = sm.exportString(save);
        const imported = sm.importString(encoded);
        expect(imported).not.toBeNull();
        expect(imported?.coins).toBe(123456);
        expect(imported?.gems).toBe(88);
        expect(imported?.prestiges).toBe(2);
        expect(sm.importString('invalid@@@save')).toBeNull();
    });
});
