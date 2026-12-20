export type Rarity =
  | 'Commun'
  | 'Peu commun'
  | 'Rare'
  | 'Épique'
  | 'Légendaire'
  | 'Mythique'
  | 'Divin'
  | 'Secret';

export type SkillBranch = 'power' | 'economy' | 'energy' | 'mobility' | 'advanced';
export type CurrencyType = 'coins' | 'gems' | 'prestigePoints' | 'worldTokens';
export type BuyMode = 1 | 10 | 100 | 'MAX';
export type QualityPreset = 'low' | 'medium' | 'high' | 'ultra';
export type PetTier = 'normal' | 'shiny' | 'rainbow';
export type PotionType = 'coins2' | 'coins5' | 'dmg2' | 'dmg5' | 'luck2' | 'infEnergy';

export interface WorldConfig {
  id: number;
  name: string;
  subtitle: string;
  icon: string;
  skyTop: string;
  skyBottom: string;
  fogColor: string;
  fogNear: number;
  fogFar: number;
  ambientColor: string;
  sunColor: string;
  groundColor: string;
  blockColors: string[];
  baseHp: number;
  resistance: number;
  coinValue: number;
  gemChance: number;
  unlockCostCoins: number;
  unlockPrestige: number;
  unlockPrevPercent: number;
  eggId: string;
  heightScale: number;
  soundPitch: number;
}

export interface FlameConfig {
  id: string;
  name: string;
  rarity: Rarity;
  description: string;
  coreColor: string;
  midColor: string;
  outerColor: string;
  smokeColor: string;
  damageMult: number;
  rangeBonus: number;
  radiusBonus: number;
  speedBonus: number;
  coinMult: number;
  cost: number;
  currency: CurrencyType;
  prestigeReq: number;
  rainbow?: boolean;
}

export interface SkillNodeConfig {
  id: string;
  branch: SkillBranch;
  name: string;
  desc: string;
  icon: string;
  x: number;
  y: number;
  requires: string[];
  maxLevel: number;
  baseCost: number;
  costMult: number;
  currency: CurrencyType;
  statKey: string;
  perLevel: number;
}

export interface PetConfig {
  id: string;
  name: string;
  rarity: Rarity;
  worldId: number;
  color: string;
  accent: string;
  shape: 'cube' | 'sphere' | 'octa' | 'cone' | 'torus';
  coinMult: number;
  dmgMult: number;
  gemBonus: number;
  speedBonus: number;
}

export interface EggConfig {
  id: string;
  worldId: number;
  name: string;
  color: string;
  accent: string;
  cost: number;
  currency: CurrencyType;
  pool: { petId: string; weight: number }[];
}

export interface OwnedPet {
  uid: string;
  petId: string;
  tier: PetTier;
  equipped: boolean;
}

export interface PotionConfig {
  id: PotionType;
  name: string;
  desc: string;
  icon: string;
  color: string;
  durationSec: number;
  cost: number;
  currency: CurrencyType;
}

export interface CosmeticConfig {
  id: string;
  name: string;
  desc: string;
  icon: string;
  suitColor: string;
  visorColor: string;
  tankColor: string;
  cost: number;
  currency: CurrencyType;
}

export interface PrestigeNodeConfig {
  id: string;
  name: string;
  desc: string;
  icon: string;
  maxLevel: number;
  baseCost: number;
  costMult: number;
  statKey: string;
  perLevel: number;
  superOnly?: boolean;
}

export interface QuestConfig {
  id: string;
  title: string;
  desc: string;
  stat: 'blocks' | 'coinsEarned' | 'eggsHatched' | 'worldsUnlocked' | 'prestiges' | 'crits';
  target: number;
  rewardCoins: number;
  rewardGems: number;
  rewardTokens: number;
}

export interface AchievementConfig {
  id: string;
  title: string;
  desc: string;
  icon: string;
  stat: 'blocks' | 'coinsEarned' | 'eggsHatched' | 'worldsUnlocked' | 'prestiges' | 'superPrestiges' | 'flamesOwned' | 'petsDiscovered';
  target: number;
  rewardGems: number;
}

export interface ActiveEvent {
  id: string;
  name: string;
  desc: string;
  color: string;
  coinMult: number;
  dmgMult: number;
  gemMult: number;
  endsAt: number;
}

export interface PlayerStats {
  damage: number;
  aoeRadius: number;
  range: number;
  tickRate: number;
  critChance: number;
  critMult: number;
  chainChance: number;
  chainCount: number;
  coinMult: number;
  flatCoinBonus: number;
  gemChance: number;
  destroyBonus: number;
  progressBonus: number;
  maxEnergy: number;
  energyRegen: number;
  energyCostMult: number;
  moveSpeed: number;
  jumpPower: number;
  sprintMult: number;
  autoCollect: number;
  autoBurn: number;
  passiveDps: number;
  offlineMult: number;
  globalMult: number;
  prestigeGainMult: number;
  maxPetsEquipped: number;
  luckMult: number;
}

export interface GameSettings {
  quality: QualityPreset;
  soundEnabled: boolean;
  musicEnabled: boolean;
  sfxVolume: number;
  cameraShake: boolean;
  showFloatingNumbers: boolean;
  autoBurnEnabled: boolean;
  mobileControls: 'auto' | 'on' | 'off';
}

export interface SaveData {
  version: number;
  savedAt: number;
  coins: number;
  gems: number;
  prestigePoints: number;
  worldTokens: number;
  currentWorldId: number;
  unlockedWorlds: number[];
  worldDestroyedCounts: Record<number, number>;
  worldMilestonesClaimed: Record<string, boolean>;
  equippedFlameId: string;
  unlockedFlames: string[];
  skillLevels: Record<string, number>;
  prestigeLevels: Record<string, number>;
  prestiges: number;
  superPrestiges: number;
  pets: OwnedPet[];
  discoveredPets: string[];
  activePotions: Record<string, number>;
  potionInventory: Record<string, number>;
  equippedCosmeticId: string;
  unlockedCosmetics: string[];
  claimedQuests: string[];
  claimedAchievements: string[];
  dailyStreak: number;
  lastDailyClaim: number;
  buyMode: BuyMode;
  totals: {
    blocksDestroyed: number;
    coinsEarned: number;
    gemsEarned: number;
    eggsHatched: number;
    crits: number;
    playTimeSec: number;
  };
  settings: GameSettings;
}
