import { describe, expect, it } from 'vitest';
import { formatNumber, geometricCost, maxAffordableLevels, safeNum } from '../src/utils/numbers';
describe('Big Number Formatting & Safe Math', () => {
    it('formats standard suffixes up to Dc and beyond', () => {
        expect(formatNumber(950)).toBe('950');
        expect(formatNumber(1_500)).toBe('1.5K');
        expect(formatNumber(2_500_000)).toBe('2.5M');
        expect(formatNumber(1e9)).toBe('1B');
        expect(formatNumber(1e12)).toBe('1T');
        expect(formatNumber(1e15)).toBe('1Qa');
        expect(formatNumber(1e18)).toBe('1Qi');
        expect(formatNumber(1e21)).toBe('1Sx');
        expect(formatNumber(1e24)).toBe('1Sp');
        expect(formatNumber(1e27)).toBe('1Oc');
        expect(formatNumber(1e30)).toBe('1No');
        expect(formatNumber(1e33)).toBe('1Dc');
    });
    it('prevents NaN and Infinity overflows', () => {
        expect(safeNum(NaN, 5)).toBe(5);
        expect(safeNum(Infinity, 0)).toBe(0);
        expect(safeNum(1e305)).toBe(1e300);
    });
    it('computes geometric costs and max affordable levels accurately', () => {
        const c3 = geometricCost(100, 1.5, 0, 3);
        expect(c3).toBe(Math.ceil(100 + 150 + 225));
        const max = maxAffordableLevels(100, 1.5, 0, 10, 500);
        expect(max.count).toBe(3);
        expect(max.cost).toBeLessThanOrEqual(500);
    });
});
