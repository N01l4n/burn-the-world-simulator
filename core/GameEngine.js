import * as THREE from 'three';
import { SoundManager } from '../audio/SoundManager.js';
import { FLAMES } from '../config/flames.js';
import { ACHIEVEMENTS, QUESTS, RANDOM_EVENTS, WORLD_MILESTONES } from '../config/quests.js';
import { CHESTS, COSMETICS, POTIONS } from '../config/shop.js';
import { WORLDS } from '../config/worlds.js';
import { EconomyManager } from '../economy/EconomyManager.js';
import { FlameSystem } from '../flames/FlameSystem.js';
import { PetManager } from '../pets/PetManager.js';
import { PlayerController } from '../player/PlayerController.js';
import { PrestigeManager } from '../prestige/PrestigeManager.js';
import { SaveManager } from '../save/SaveManager.js';
import { SkillTreeManager } from '../upgrades/SkillTreeManager.js';
import { formatNumber } from '../utils/numbers.js';
import { TOTAL_BLOCKS, WorldManager } from '../world/WorldManager.js';
export class GameEngine {
    container;
    saveManager = new SaveManager();
    economy = new EconomyManager();
    skills = new SkillTreeManager(this.economy);
    pets = new PetManager(this.economy);
    prestige = new PrestigeManager(this.economy);
    sound = new SoundManager();
    save;
    stats;
    activeEvent = null;
    energy = 100;
    combo = 0;
    fps = 60;
    renderer;
    scene;
    camera;
    ambientLight;
    sunLight;
    world;
    player;
    flames;
    callbacks;
    lastFrame = 0;
    timeSec = 0;
    flameTickAcc = 0;
    passiveTickAcc = 0;
    hudTickAcc = 0;
    saveAcc = 0;
    eventCooldown = 95;
    comboTimer = 0;
    fpsFrames = 0;
    fpsAcc = 0;
    running = false;
    projVec = new THREE.Vector3();
    constructor(container) {
        this.container = container;
        this.save = this.saveManager.load();
        this.stats = this.economy.computeStats(this.save, null);
        this.energy = this.stats.maxEnergy;
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(60, Math.max(1, window.innerWidth) / Math.max(1, window.innerHeight), 0.2, 260);
        this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.domElement.id = 'game-canvas';
        container.appendChild(this.renderer.domElement);
        this.ambientLight = new THREE.AmbientLight('#ffffff', 0.72);
        this.scene.add(this.ambientLight);
        this.sunLight = new THREE.DirectionalLight('#fff7ed', 1.15);
        this.sunLight.position.set(45, 70, 35);
        this.sunLight.castShadow = true;
        this.sunLight.shadow.mapSize.set(1024, 1024);
        this.sunLight.shadow.camera.near = 10;
        this.sunLight.shadow.camera.far = 190;
        const d = 58;
        this.sunLight.shadow.camera.left = -d;
        this.sunLight.shadow.camera.right = d;
        this.sunLight.shadow.camera.top = d;
        this.sunLight.shadow.camera.bottom = -d;
        this.scene.add(this.sunLight);
        this.world = new WorldManager(this.scene);
        this.player = new PlayerController(this.scene, this.renderer.domElement);
        this.flames = new FlameSystem(this.scene);
        this.applySettings();
        this.player.applyCosmetic(this.save.equippedCosmeticId);
        this.player.syncPets(this.save.pets.filter((p) => p.equipped));
        this.loadCurrentWorld(false);
        window.addEventListener('resize', () => {
            this.camera.aspect = Math.max(1, window.innerWidth) / Math.max(1, window.innerHeight);
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });
        window.addEventListener('keydown', (e) => {
            if (document.activeElement && ['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName))
                return;
            if (e.code === 'Escape' && this.callbacks)
                this.callbacks.onToggleEscape();
            if (e.code === 'KeyE' && this.callbacks)
                this.callbacks.onOpenQuickInteract();
        });
        window.addEventListener('beforeunload', () => {
            this.persistSave();
        });
    }
    start(callbacks) {
        this.callbacks = callbacks;
        this.recomputeStats();
        // Check offline reward on startup
        const wCfg = this.getCurrentWorld();
        const offline = this.economy.computeOfflineReward(this.save, this.stats, wCfg.coinValue);
        if (offline.coins > 0) {
            this.economy.add(this.save, 'coins', offline.coins);
            callbacks.onOfflinePopup(offline.seconds, offline.coins);
        }
        this.running = true;
        this.lastFrame = performance.now();
        requestAnimationFrame((now) => this.loop(now));
    }
    getCurrentWorld() {
        return WORLDS[this.save.currentWorldId] ?? WORLDS[0];
    }
    getEquippedFlame() {
        return FLAMES.find((f) => f.id === this.save.equippedFlameId) ?? FLAMES[0];
    }
    recomputeStats() {
        this.stats = this.economy.computeStats(this.save, this.activeEvent);
        this.energy = Math.min(this.stats.maxEnergy, this.energy);
        this.player.syncPets(this.save.pets.filter((p) => p.equipped));
        this.player.applyCosmetic(this.save.equippedCosmeticId);
    }
    applySettings() {
        const q = this.save.settings.quality;
        const dprCap = q === 'low' ? 1 : q === 'medium' ? 1.25 : q === 'high' ? 1.6 : 2;
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap));
        this.renderer.shadowMap.enabled = q !== 'low';
        this.world.setQuality(q);
        this.flames.setQuality(q);
        this.sound.configure(this.save.settings.soundEnabled, this.save.settings.musicEnabled, this.save.settings.sfxVolume);
    }
    loadCurrentWorld(resetCount = false) {
        const cfg = this.getCurrentWorld();
        if (resetCount)
            this.save.worldDestroyedCounts[cfg.id] = 0;
        const pre = this.save.worldDestroyedCounts[cfg.id] ?? 0;
        this.scene.background = new THREE.Color(cfg.skyTop);
        this.scene.fog = new THREE.Fog(cfg.fogColor, cfg.fogNear, cfg.fogFar);
        this.ambientLight.color.set(cfg.ambientColor);
        this.sunLight.color.set(cfg.sunColor);
        this.world.loadWorld(cfg, pre);
        this.player.resetPosition();
    }
    persistSave() {
        this.save.worldDestroyedCounts[this.save.currentWorldId] = this.world.getDestroyedCount();
        this.saveManager.save(this.save);
    }
    // --- Gameplay Actions ---
    setBuyMode(mode) {
        this.save.buyMode = mode;
        this.sound.playClick();
        this.callbacks.onModalRefresh();
    }
    buySkill(skillId) {
        const res = this.skills.buy(this.save, skillId, this.save.buyMode);
        if (res.bought <= 0)
            return false;
        this.recomputeStats();
        this.sound.playUpgrade();
        this.persistSave();
        this.callbacks.onModalRefresh();
        this.callbacks.onHudTick();
        return true;
    }
    buyOrEquipFlame(flameId) {
        const f = FLAMES.find((x) => x.id === flameId);
        if (!f)
            return false;
        if (this.save.unlockedFlames.includes(f.id)) {
            this.save.equippedFlameId = f.id;
            this.recomputeStats();
            this.sound.playClick();
            this.callbacks.onToast(`Flamme équipée : ${f.name}`, f.midColor);
            this.callbacks.onModalRefresh();
            return true;
        }
        if (this.save.prestiges < f.prestigeReq)
            return false;
        if (!this.economy.spend(this.save, f.currency, f.cost))
            return false;
        this.save.unlockedFlames.push(f.id);
        this.save.equippedFlameId = f.id;
        this.recomputeStats();
        this.world.spawnConfetti(this.player.position);
        this.sound.playUpgrade();
        this.callbacks.onToast(`Nouvelle flamme : ${f.name} !`, f.midColor);
        this.persistSave();
        this.callbacks.onModalRefresh();
        return true;
    }
    hatchEgg(eggId) {
        const res = this.pets.hatchEgg(this.save, eggId, this.stats);
        if (!res)
            return null;
        this.recomputeStats();
        const isRare = ['Légendaire', 'Mythique', 'Divin', 'Secret'].includes(res.def.rarity) || res.pet.tier !== 'normal';
        this.sound.playEggHatch(isRare);
        if (isRare)
            this.world.spawnConfetti(this.player.position);
        this.persistSave();
        this.callbacks.onModalRefresh();
        this.callbacks.onHudTick();
        return res;
    }
    buyPotion(id) {
        const p = POTIONS.find((x) => x.id === id);
        if (!p || !this.economy.spend(this.save, p.currency, p.cost))
            return false;
        this.save.potionInventory[id] = (this.save.potionInventory[id] ?? 0) + 1;
        this.sound.playUpgrade();
        this.callbacks.onToast(`+1 ${p.name}`, p.color);
        this.callbacks.onModalRefresh();
        return true;
    }
    usePotion(id) {
        const p = POTIONS.find((x) => x.id === id);
        const have = this.save.potionInventory[id] ?? 0;
        if (!p || have <= 0)
            return false;
        this.save.potionInventory[id] = have - 1;
        const now = Date.now();
        const curEnd = Math.max(now, this.save.activePotions[id] ?? 0);
        this.save.activePotions[id] = curEnd + p.durationSec * 1000;
        this.recomputeStats();
        this.sound.playUpgrade();
        this.callbacks.onToast(`${p.name} activée !`, p.color);
        this.callbacks.onModalRefresh();
        return true;
    }
    openChest(chestId) {
        const ch = CHESTS.find((c) => c.id === chestId);
        if (!ch || !this.economy.spend(this.save, ch.currency, ch.cost))
            return false;
        const wCfg = this.getCurrentWorld();
        const coinReward = Math.max(500, Math.floor(ch.coinSeconds * wCfg.coinValue * this.stats.coinMult * 0.5));
        this.economy.add(this.save, 'coins', coinReward);
        this.economy.add(this.save, 'gems', ch.gemsBack);
        if (ch.id === 'chest_gold')
            this.economy.add(this.save, 'worldTokens', 1);
        if (ch.id === 'chest_cosmic')
            this.economy.add(this.save, 'worldTokens', 3);
        for (let i = 0; i < ch.potions; i++) {
            const rp = POTIONS[Math.floor(Math.random() * POTIONS.length)];
            this.save.potionInventory[rp.id] = (this.save.potionInventory[rp.id] ?? 0) + 1;
        }
        this.world.spawnConfetti(this.player.position);
        this.sound.playEggHatch(true);
        this.callbacks.onToast(`${ch.name} : +${formatNumber(coinReward)} pièces & ${ch.potions} potion(s) !`, ch.color);
        this.persistSave();
        this.callbacks.onModalRefresh();
        return true;
    }
    buyOrEquipCosmetic(id) {
        const c = COSMETICS.find((x) => x.id === id);
        if (!c)
            return false;
        if (this.save.unlockedCosmetics.includes(c.id)) {
            this.save.equippedCosmeticId = c.id;
            this.player.applyCosmetic(c.id);
            this.sound.playClick();
            this.callbacks.onModalRefresh();
            return true;
        }
        if (!this.economy.spend(this.save, c.currency, c.cost))
            return false;
        this.save.unlockedCosmetics.push(c.id);
        this.save.equippedCosmeticId = c.id;
        this.player.applyCosmetic(c.id);
        this.sound.playUpgrade();
        this.callbacks.onToast(`Cosmétique débloqué : ${c.name}`, c.suitColor);
        this.callbacks.onModalRefresh();
        return true;
    }
    unlockOrTravelWorld(worldId) {
        const w = WORLDS[worldId];
        if (!w)
            return false;
        if (this.save.unlockedWorlds.includes(w.id)) {
            this.save.worldDestroyedCounts[this.save.currentWorldId] = this.world.getDestroyedCount();
            this.save.currentWorldId = w.id;
            this.loadCurrentWorld(false);
            this.sound.playUpgrade();
            this.callbacks.onToast(`Bienvenue dans : ${w.name}`, w.blockColors[0]);
            this.callbacks.onModalRefresh();
            this.callbacks.onHudTick();
            return true;
        }
        const prevPct = w.id === 0 ? 100 : ((this.save.worldDestroyedCounts[w.id - 1] ?? 0) / TOTAL_BLOCKS) * 100;
        if (this.save.prestiges < w.unlockPrestige)
            return false;
        if (prevPct < w.unlockPrevPercent)
            return false;
        if (!this.economy.spend(this.save, 'coins', w.unlockCostCoins))
            return false;
        this.save.unlockedWorlds.push(w.id);
        this.save.worldDestroyedCounts[this.save.currentWorldId] = this.world.getDestroyedCount();
        this.save.currentWorldId = w.id;
        this.recomputeStats();
        this.loadCurrentWorld(false);
        this.world.spawnConfetti(this.player.position);
        this.sound.playPrestige();
        this.callbacks.onToast(`Nouveau monde débloqué : ${w.name} !`, '#facc15');
        this.persistSave();
        this.callbacks.onModalRefresh();
        return true;
    }
    performPrestige() {
        const gain = this.prestige.doPrestige(this.save, this.stats);
        if (gain <= 0)
            return false;
        this.recomputeStats();
        this.energy = this.stats.maxEnergy;
        this.loadCurrentWorld(true);
        this.world.spawnConfetti(this.player.position);
        this.sound.playPrestige();
        this.callbacks.onToast(`PRESTIGE ${this.save.prestiges} ! +${formatNumber(gain)} Points de Prestige`, '#c084fc');
        this.persistSave();
        this.callbacks.onModalRefresh();
        this.callbacks.onHudTick();
        return true;
    }
    performSuperPrestige() {
        if (!this.prestige.doSuperPrestige(this.save))
            return false;
        this.recomputeStats();
        this.energy = this.stats.maxEnergy;
        this.loadCurrentWorld(true);
        this.world.spawnConfetti(this.player.position);
        this.sound.playPrestige();
        this.callbacks.onToast(`SUPER PRESTIGE ${this.save.superPrestiges} ! Multiplicateur ×4 permanent`, '#fde047');
        this.persistSave();
        this.callbacks.onModalRefresh();
        this.callbacks.onHudTick();
        return true;
    }
    claimQuest(questId) {
        const q = QUESTS.find((x) => x.id === questId);
        if (!q || this.save.claimedQuests.includes(q.id))
            return false;
        if (this.getQuestProgress(q.stat) < q.target)
            return false;
        this.save.claimedQuests.push(q.id);
        if (q.rewardCoins > 0)
            this.economy.add(this.save, 'coins', q.rewardCoins);
        if (q.rewardGems > 0)
            this.economy.add(this.save, 'gems', q.rewardGems);
        if (q.rewardTokens > 0)
            this.economy.add(this.save, 'worldTokens', q.rewardTokens);
        this.sound.playUpgrade();
        this.callbacks.onToast(`Quête terminée : ${q.title} !`, '#22c55e');
        this.persistSave();
        this.callbacks.onModalRefresh();
        return true;
    }
    claimAchievement(achId) {
        const a = ACHIEVEMENTS.find((x) => x.id === achId);
        if (!a || this.save.claimedAchievements.includes(a.id))
            return false;
        if (this.getQuestProgress(a.stat) < a.target)
            return false;
        this.save.claimedAchievements.push(a.id);
        this.economy.add(this.save, 'gems', a.rewardGems);
        this.world.spawnConfetti(this.player.position);
        this.sound.playUpgrade();
        this.callbacks.onToast(`Succès débloqué : ${a.title} (+${a.rewardGems} 💎)`, '#facc15');
        this.persistSave();
        this.callbacks.onModalRefresh();
        return true;
    }
    canClaimDaily() {
        return Date.now() - this.save.lastDailyClaim >= 24 * 3600 * 1000;
    }
    claimDailyReward() {
        if (!this.canClaimDaily())
            return false;
        this.save.lastDailyClaim = Date.now();
        this.save.dailyStreak += 1;
        const gems = 35 + Math.min(10, this.save.dailyStreak) * 15;
        const coins = Math.max(500, Math.floor(this.getCurrentWorld().coinValue * this.stats.coinMult * 60));
        this.economy.add(this.save, 'gems', gems);
        this.economy.add(this.save, 'coins', coins);
        this.save.potionInventory['coins2'] = (this.save.potionInventory['coins2'] ?? 0) + 1;
        this.world.spawnConfetti(this.player.position);
        this.sound.playEggHatch(true);
        this.callbacks.onToast(`Récompense Jour ${this.save.dailyStreak} : +${gems} 💎, +${formatNumber(coins)} 🪙 & 1 Potion !`, '#facc15');
        this.persistSave();
        this.callbacks.onModalRefresh();
        return true;
    }
    getQuestProgress(stat) {
        switch (stat) {
            case 'blocks': return this.save.totals.blocksDestroyed;
            case 'coinsEarned': return this.save.totals.coinsEarned;
            case 'eggsHatched': return this.save.totals.eggsHatched;
            case 'worldsUnlocked': return this.save.unlockedWorlds.length;
            case 'prestiges': return this.save.prestiges;
            case 'superPrestiges': return this.save.superPrestiges;
            case 'crits': return this.save.totals.crits;
            case 'flamesOwned': return this.save.unlockedFlames.length;
            case 'petsDiscovered': return this.save.discoveredPets.length;
            default: return 0;
        }
    }
    setQuality(q) {
        this.save.settings.quality = q;
        this.applySettings();
        this.persistSave();
        this.callbacks.onModalRefresh();
    }
    resetGame() {
        this.save = this.saveManager.reset();
        this.activeEvent = null;
        this.recomputeStats();
        this.energy = this.stats.maxEnergy;
        this.applySettings();
        this.loadCurrentWorld(true);
        this.callbacks.onToast('Sauvegarde réinitialisée', '#ef4444');
        this.callbacks.onModalRefresh();
        this.callbacks.onHudTick();
    }
    importSave(encoded) {
        const imported = this.saveManager.importString(encoded);
        if (!imported)
            return false;
        this.save = imported;
        this.recomputeStats();
        this.energy = this.stats.maxEnergy;
        this.applySettings();
        this.loadCurrentWorld(false);
        this.persistSave();
        this.callbacks.onToast('Sauvegarde importée avec succès !', '#22c55e');
        this.callbacks.onModalRefresh();
        this.callbacks.onHudTick();
        return true;
    }
    handleDestroyEvents(events) {
        if (events.length === 0)
            return;
        const wCfg = this.getCurrentWorld();
        let batchCoins = 0;
        let batchGems = 0;
        let anyCrit = false;
        for (const ev of events) {
            this.save.totals.blocksDestroyed += 1;
            this.combo += 1;
            this.comboTimer = 2.6;
            const comboBonus = 1 + Math.min(2.5, this.combo * 0.015);
            const gain = (ev.coinValue * this.stats.coinMult + this.stats.flatCoinBonus) * comboBonus * (ev.crit ? 1.5 : 1);
            batchCoins += gain;
            if (ev.crit) {
                this.save.totals.crits += 1;
                anyCrit = true;
            }
            if (Math.random() < Math.min(0.85, ev.gemChance + this.stats.gemChance * 0.5)) {
                batchGems += 1;
            }
        }
        this.economy.add(this.save, 'coins', batchCoins);
        if (batchGems > 0)
            this.economy.add(this.save, 'gems', batchGems);
        this.save.worldDestroyedCounts[wCfg.id] = this.world.getDestroyedCount();
        this.sound.playBlockDestroy(wCfg.soundPitch, anyCrit);
        if (anyCrit)
            this.player.addShake(0.18);
        else if (events.length >= 3)
            this.player.addShake(0.08);
        // Project floating number from first destroyed block
        if (this.save.settings.showFloatingNumbers) {
            this.projVec.copy(events[0].worldPos);
            this.projVec.y += 1.1;
            this.projVec.project(this.camera);
            if (this.projVec.z < 1) {
                const sx = (this.projVec.x * 0.5 + 0.5) * window.innerWidth;
                const sy = (-this.projVec.y * 0.5 + 0.5) * window.innerHeight;
                this.callbacks.onFloatLabel({
                    text: (anyCrit ? 'CRIT! ' : '') + '+' + formatNumber(batchCoins) + ' 🪙' + (batchGems > 0 ? ` +${batchGems}💎` : ''),
                    x: sx,
                    y: sy,
                    color: anyCrit ? '#fde047' : '#fbbf24',
                    big: anyCrit || events.length >= 4
                });
            }
        }
        // Check world destruction milestones (10%, 25%, 50%, 75%, 100%)
        const pct = this.world.getDestroyedPercent();
        for (const ms of WORLD_MILESTONES) {
            const mKey = `${wCfg.id}_${ms.percent}`;
            if (pct >= ms.percent && !this.save.worldMilestonesClaimed[mKey]) {
                this.save.worldMilestonesClaimed[mKey] = true;
                this.economy.add(this.save, 'gems', ms.gems);
                if (ms.tokens > 0)
                    this.economy.add(this.save, 'worldTokens', ms.tokens);
                this.world.spawnConfetti(this.player.position);
                this.sound.playEggHatch(true);
                this.callbacks.onToast(`Palier ${wCfg.name} (${ms.label}) : +${ms.gems} 💎${ms.tokens > 0 ? ` +${ms.tokens} 🎟️` : ''} !`, '#38bdf8');
            }
        }
    }
    loop(now) {
        if (!this.running)
            return;
        const dt = Math.min(0.05, Math.max(0.001, (now - this.lastFrame) / 1000));
        this.lastFrame = now;
        this.timeSec += dt;
        this.save.totals.playTimeSec += dt;
        // FPS tracking
        this.fpsFrames++;
        this.fpsAcc += dt;
        if (this.fpsAcc >= 0.5) {
            this.fps = Math.round(this.fpsFrames / this.fpsAcc);
            this.fpsFrames = 0;
            this.fpsAcc = 0;
        }
        // Expire random event or spawn a new one periodically
        if (this.activeEvent && Date.now() >= this.activeEvent.endsAt) {
            this.activeEvent = null;
            this.recomputeStats();
        }
        this.eventCooldown -= dt;
        if (this.eventCooldown <= 0 && !this.activeEvent) {
            this.eventCooldown = 140 + Math.random() * 60;
            const ev = RANDOM_EVENTS[Math.floor(Math.random() * RANDOM_EVENTS.length)];
            this.activeEvent = { ...ev, endsAt: Date.now() + ev.durationSec * 1000 };
            this.recomputeStats();
            this.sound.playEggHatch(true);
            this.callbacks.onToast(`ÉVÉNEMENT : ${ev.name} (${ev.desc})`, ev.color);
        }
        // Update player & camera
        this.player.update(dt, this.timeSec, this.stats, this.world, this.camera, this.save.settings.cameraShake, () => this.sound.playJump());
        // Firing & energy management
        const wantsFire = this.player.isFiring || this.player.mobileFiring || (this.stats.autoBurn > 0 && this.save.settings.autoBurnEnabled);
        const flame = this.getEquippedFlame();
        const energyCost = 16 * this.stats.energyCostMult * dt;
        const actuallyFiring = wantsFire && (this.energy > 1 || this.stats.energyCostMult === 0);
        if (actuallyFiring) {
            this.energy = Math.max(0, this.energy - energyCost);
            this.flames.emit(this.player.nozzleWorldPos, this.player.forward, flame, this.stats.range, this.stats.aoeRadius, dt);
            this.sound.playFlameTick(this.getCurrentWorld().soundPitch);
            const tickInterval = Math.max(0.055, 0.16 / Math.max(0.5, this.stats.tickRate));
            this.flameTickAcc += dt;
            if (this.flameTickAcc >= tickInterval) {
                this.flameTickAcc = 0;
                const destroyed = this.world.applyFlameDamage(this.player.position, this.player.forward, this.stats.range, this.stats.aoeRadius, this.stats.damage * tickInterval * 5.2, this.stats.critChance, this.stats.critMult, this.stats.chainChance, this.stats.chainCount);
                this.handleDestroyEvents(destroyed);
            }
        }
        else {
            this.energy = Math.min(this.stats.maxEnergy, this.energy + this.stats.energyRegen * dt);
        }
        // Passive aura destruction (Advanced branch)
        if (this.stats.passiveDps > 0) {
            this.passiveTickAcc += dt;
            if (this.passiveTickAcc >= 0.45) {
                this.passiveTickAcc = 0;
                const destroyed = this.world.applyPassiveAura(this.player.position, 4.2 + this.stats.aoeRadius * 0.6, this.stats.passiveDps * 0.45);
                this.handleDestroyEvents(destroyed);
            }
        }
        // Combo decay
        if (this.comboTimer > 0) {
            this.comboTimer -= dt;
            if (this.comboTimer <= 0)
                this.combo = 0;
        }
        // Update 3D world & flame particles
        this.flames.update(dt, this.timeSec, flame, actuallyFiring);
        this.world.update(dt, this.player.position, this.stats.autoCollect);
        // Render 3D scene
        this.renderer.render(this.scene, this.camera);
        // Periodic HUD tick (10 Hz)
        this.hudTickAcc += dt;
        if (this.hudTickAcc >= 0.1) {
            this.hudTickAcc = 0;
            this.callbacks.onHudTick();
        }
        // Auto-save every 15s
        this.saveAcc += dt;
        if (this.saveAcc >= 15) {
            this.saveAcc = 0;
            this.persistSave();
        }
        requestAnimationFrame((t) => this.loop(t));
    }
}
