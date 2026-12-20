import { FLAMES } from '../config/flames.js';
import { EGGS, PETS, RARITY_COLORS } from '../config/pets.js';
import { PRESTIGE_NODES } from '../config/prestige.js';
import { ACHIEVEMENTS, QUESTS, WORLD_MILESTONES } from '../config/quests.js';
import { CHESTS, COSMETICS, POTIONS } from '../config/shop.js';
import { BRANCH_META, SKILLS } from '../config/skills.js';
import { WORLDS } from '../config/worlds.js';
import { formatNumber, geometricCost } from '../utils/numbers.js';
import { TOTAL_BLOCKS } from '../world/WorldManager.js';
const CURRENCY_ICONS = {
    coins: '🪙',
    gems: '💎',
    prestigePoints: '⭐',
    worldTokens: '🎟️'
};
export class UIManager {
    engine;
    hudRoot;
    modalRoot;
    floatLayer;
    toastRoot;
    activeModal = null;
    shopTab = 'upgrades';
    invTab = 'pets';
    questTab = 'quests';
    // Skill Tree Pan/Zoom state
    treePan = { x: -80, y: 10, scale: 0.72 };
    floatCount = 0;
    constructor(engine) {
        this.engine = engine;
        this.hudRoot = document.getElementById('hud-root');
        this.modalRoot = document.getElementById('modal-root');
        this.floatLayer = document.getElementById('float-layer');
        this.toastRoot = document.getElementById('toast-root');
        this.buildHud();
        this.updateHud();
    }
    buildHud() {
        const isTouch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
        const showMob = this.engine.save.settings.mobileControls === 'on' || (this.engine.save.settings.mobileControls === 'auto' && isTouch);
        this.hudRoot.innerHTML = `
      <div class="hud-top">
        <div class="hud-pill coins"><span class="ico">🪙</span><span id="hud-coins">0</span></div>
        <div class="hud-pill gems"><span class="ico">💎</span><span id="hud-gems">0</span></div>
        <div class="hud-pill prestige"><span class="ico">⭐</span><span id="hud-pp">0</span></div>
        <div class="hud-pill multi"><span class="ico">⚡</span><span id="hud-multi">×1</span></div>
        <div class="hud-pill world"><span class="ico">🌍</span><span id="hud-world-pct">0.0%</span></div>
      </div>

      <div id="event-banner" class="event-banner"></div>
      <div id="combo-badge" class="combo-badge"></div>
      <div class="controls-hint">ZQSD/WASD : Bouger · Clic Gauche : Brûler · Clic Droit : Caméra · Molette : Zoom · Espace : Sauter · E : Œufs · Échap : Paramètres</div>

      <div class="hud-left">
        <button class="side-btn b-shop" data-modal="shop"><span class="s-ico">🛒</span>SHOP</button>
        <button class="side-btn b-tree" data-modal="tree"><span class="s-ico">🌳</span>TREE</button>
        <button class="side-btn b-flame" data-modal="flame"><span class="s-ico">🔥</span>FLAME</button>
        <button class="side-btn b-egg" data-modal="egg"><span class="s-ico">🥚</span>EGG</button>
        <button class="side-btn b-prestige" data-modal="prestige"><span class="s-ico">⭐</span>PRESTIGE</button>
        <button class="side-btn b-multi" data-modal="multi"><span class="s-ico">⚡</span>MULTI</button>
        <button class="side-btn b-worlds" data-modal="worlds"><span class="s-ico">🌍</span>WORLDS</button>
        <button class="side-btn b-quests" data-modal="quests"><span class="s-ico">📜</span>QUESTS</button>
        <button class="side-btn b-inv" data-modal="inventory"><span class="s-ico">🎒</span>INVENTORY</button>
        <button class="side-btn b-settings" data-modal="settings"><span class="s-ico">⚙️</span>SETTINGS</button>
      </div>

      <div class="hud-bottom">
        <div id="hud-buffs" class="hud-buffs"></div>
        <div class="bar-row">
          <span class="bar-label">⚡ ÉNERGIE</span>
          <div class="bar-track"><div id="bar-energy" class="bar-fill energy" style="width:100%"></div></div>
          <span id="val-energy" class="bar-val">100/100</span>
        </div>
        <div class="bar-row">
          <span class="bar-label" id="lbl-world-name">🌿 Prairie</span>
          <div class="bar-track"><div id="bar-world" class="bar-fill world-prog" style="width:0%"></div></div>
          <span id="val-world" class="bar-val">0.0%</span>
        </div>
        <div class="hud-bottom-stats">
          <span id="stat-dmg">🔥 Dégâts : 8</span>
          <span id="stat-flame">Flamme classique</span>
          <span id="stat-pets">🐾 0/3</span>
          <span id="stat-fps">60 FPS</span>
        </div>
      </div>

      <div id="mobile-controls" class="mobile-controls ${showMob ? 'visible' : ''}">
        <div id="joy-base" class="joy-base"><div id="joy-knob" class="joy-knob"></div></div>
        <div class="mob-actions">
          <button id="mob-jump" class="mob-btn mob-jump">SAUT</button>
          <button id="mob-burn" class="mob-btn mob-burn">🔥 FEU</button>
        </div>
      </div>
    `;
        this.hudRoot.querySelectorAll('.side-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
                const m = btn.dataset.modal;
                this.engine.sound.playClick();
                if (this.activeModal === m)
                    this.closeModal();
                else
                    this.openModal(m);
            });
        });
        this.bindMobileControls();
    }
    bindMobileControls() {
        const joyBase = document.getElementById('joy-base');
        const joyKnob = document.getElementById('joy-knob');
        if (joyBase && joyKnob) {
            let joyActive = false;
            const updateJoy = (clientX, clientY) => {
                const rect = joyBase.getBoundingClientRect();
                const cx = rect.left + rect.width / 2;
                const cy = rect.top + rect.height / 2;
                const maxR = rect.width * 0.4;
                const dx = clientX - cx;
                const dy = clientY - cy;
                const d = Math.hypot(dx, dy);
                const clamped = Math.min(d, maxR);
                const ang = Math.atan2(dy, dx);
                const kx = Math.cos(ang) * clamped;
                const ky = Math.sin(ang) * clamped;
                joyKnob.style.transform = `translate(${kx}px, ${ky}px)`;
                this.engine.player.mobileMove.x = kx / maxR;
                this.engine.player.mobileMove.y = ky / maxR;
            };
            joyBase.addEventListener('pointerdown', (e) => {
                joyActive = true;
                joyBase.setPointerCapture(e.pointerId);
                updateJoy(e.clientX, e.clientY);
            });
            joyBase.addEventListener('pointermove', (e) => { if (joyActive)
                updateJoy(e.clientX, e.clientY); });
            const endJoy = () => {
                joyActive = false;
                joyKnob.style.transform = 'translate(0px, 0px)';
                this.engine.player.mobileMove.x = 0;
                this.engine.player.mobileMove.y = 0;
            };
            joyBase.addEventListener('pointerup', endJoy);
            joyBase.addEventListener('pointercancel', endJoy);
        }
        const burnBtn = document.getElementById('mob-burn');
        if (burnBtn) {
            burnBtn.addEventListener('pointerdown', () => { this.engine.player.mobileFiring = true; });
            const stopBurn = () => { this.engine.player.mobileFiring = false; };
            burnBtn.addEventListener('pointerup', stopBurn);
            burnBtn.addEventListener('pointercancel', stopBurn);
            burnBtn.addEventListener('pointerleave', stopBurn);
        }
        const jumpBtn = document.getElementById('mob-jump');
        if (jumpBtn) {
            jumpBtn.addEventListener('pointerdown', () => {
                if (this.engine.player.triggerJump(this.engine.stats))
                    this.engine.sound.playJump();
            });
        }
    }
    updateHud() {
        const s = this.engine.save;
        const st = this.engine.stats;
        const w = this.engine.getCurrentWorld();
        const pct = this.engine.world.getDestroyedPercent();
        const set = (id, text) => {
            const el = document.getElementById(id);
            if (el)
                el.textContent = text;
        };
        set('hud-coins', formatNumber(s.coins));
        set('hud-gems', formatNumber(s.gems));
        set('hud-pp', formatNumber(s.prestigePoints));
        set('hud-multi', '×' + formatNumber(st.coinMult));
        set('hud-world-pct', pct.toFixed(1) + '%');
        const eBar = document.getElementById('bar-energy');
        if (eBar)
            eBar.style.width = `${Math.min(100, (this.engine.energy / Math.max(1, st.maxEnergy)) * 100)}%`;
        set('val-energy', st.energyCostMult === 0 ? 'INFINI ⚡' : `${Math.floor(this.engine.energy)}/${Math.floor(st.maxEnergy)}`);
        set('lbl-world-name', `${w.icon} ${w.name}`);
        const wBar = document.getElementById('bar-world');
        if (wBar)
            wBar.style.width = `${Math.min(100, pct)}%`;
        set('val-world', pct.toFixed(1) + '%');
        set('stat-dmg', `🔥 Dégâts : ${formatNumber(st.damage)}`);
        set('stat-flame', this.engine.getEquippedFlame().name);
        set('stat-pets', `🐾 ${s.pets.filter((p) => p.equipped).length}/${st.maxPetsEquipped}`);
        set('stat-fps', `${this.engine.fps} FPS`);
        // Active Event banner
        const evEl = document.getElementById('event-banner');
        if (evEl) {
            if (this.engine.activeEvent && this.engine.activeEvent.endsAt > Date.now()) {
                const rem = Math.ceil((this.engine.activeEvent.endsAt - Date.now()) / 1000);
                evEl.style.display = 'block';
                evEl.textContent = `✨ ${this.engine.activeEvent.name} : ${this.engine.activeEvent.desc} (${rem}s)`;
            }
            else {
                evEl.style.display = 'none';
            }
        }
        // Combo badge
        const cb = document.getElementById('combo-badge');
        if (cb) {
            if (this.engine.combo >= 3) {
                cb.style.display = 'block';
                cb.textContent = `🔥 COMBO ×${this.engine.combo}`;
            }
            else {
                cb.style.display = 'none';
            }
        }
        // Active Potions chips
        const buffsEl = document.getElementById('hud-buffs');
        if (buffsEl) {
            const now = Date.now();
            const chips = [];
            for (const p of POTIONS) {
                const end = s.activePotions[p.id] ?? 0;
                if (end > now) {
                    const sec = Math.ceil((end - now) / 1000);
                    chips.push(`<span class="buff-chip">${p.icon} ${p.name} (${sec}s)</span>`);
                }
            }
            if (st.autoBurn > 0 && s.settings.autoBurnEnabled) {
                chips.push('<span class="buff-chip">🤖 Auto-Feu ON</span>');
            }
            buffsEl.innerHTML = chips.join('');
        }
    }
    spawnFloatingLabel(lbl) {
        if (this.floatCount > 24)
            return;
        this.floatCount++;
        const el = document.createElement('div');
        el.className = 'float-label' + (lbl.big ? ' big' : '');
        el.textContent = lbl.text;
        el.style.left = `${lbl.x}px`;
        el.style.top = `${lbl.y}px`;
        el.style.color = lbl.color;
        this.floatLayer.appendChild(el);
        setTimeout(() => {
            el.remove();
            this.floatCount = Math.max(0, this.floatCount - 1);
        }, 950);
    }
    showToast(msg, color = '#38bdf8') {
        const el = document.createElement('div');
        el.className = 'toast-item';
        el.style.borderColor = color;
        el.textContent = msg;
        this.toastRoot.appendChild(el);
        setTimeout(() => el.remove(), 3400);
    }
    showOfflineModal(seconds, coins) {
        const mins = Math.max(1, Math.floor(seconds / 60));
        this.modalRoot.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-box" style="max-width:440px;">
          <div class="modal-header">
            <div class="modal-title">⏰ Bon retour !</div>
            <button class="modal-close" id="close-offline">OK</button>
          </div>
          <div class="modal-body" style="text-align:center;">
            <p style="font-size:15px;margin-bottom:12px;">Pendant ton absence (${mins} min), tes flammes passives ont récolté :</p>
            <div style="font-family:var(--font-display);font-size:28px;color:#fde047;margin-bottom:16px;">+${formatNumber(coins)} 🪙</div>
            <button class="action-btn gold" id="claim-offline" style="width:100%;">RÉCUPÉRER</button>
          </div>
        </div>
      </div>
    `;
        const close = () => { this.modalRoot.innerHTML = ''; };
        document.getElementById('close-offline')?.addEventListener('click', close);
        document.getElementById('claim-offline')?.addEventListener('click', close);
    }
    handleEscape() {
        if (this.activeModal)
            this.closeModal();
        else
            this.openModal('settings');
    }
    openModal(id) {
        this.activeModal = id;
        this.renderModal();
    }
    closeModal() {
        this.activeModal = null;
        this.modalRoot.innerHTML = '';
    }
    refreshActiveModal() {
        if (this.activeModal)
            this.renderModal();
    }
    renderBuyModeBar() {
        const modes = [1, 10, 100, 'MAX'];
        return `<div class="tab-row" style="margin-bottom:0;">
      ${modes.map((m) => `<button class="tab-btn buy-mode-btn ${this.engine.save.buyMode === m ? 'active' : ''}" data-bm="${m}">×${m}</button>`).join('')}
    </div>`;
    }
    renderModal() {
        if (!this.activeModal)
            return;
        const titles = {
            shop: '🛒 BOUTIQUE',
            tree: '🌳 ARBRE DE COMPÉTENCES (65 AMÉLIORATIONS)',
            flame: '🔥 FLAMMES ARCADE (10 TYPES)',
            egg: '🥚 ŒUFS & FAMILIERS',
            prestige: '⭐ PRESTIGE & SUPER PRESTIGE',
            multi: '⚡ MULTIPLICATEURS ACTIFS',
            worlds: '🌍 MONDES (10 ZONES)',
            quests: '📜 QUÊTES, SUCCÈS & QUOTIDIEN',
            inventory: '🎒 INVENTAIRE & COLLECTION',
            settings: '⚙️ PARAMÈTRES & SAUVEGARDE'
        };
        let bodyHtml = '';
        switch (this.activeModal) {
            case 'shop':
                bodyHtml = this.renderShopBody();
                break;
            case 'tree':
                bodyHtml = this.renderTreeBody();
                break;
            case 'flame':
                bodyHtml = this.renderFlamesBody();
                break;
            case 'egg':
                bodyHtml = this.renderEggsBody();
                break;
            case 'prestige':
                bodyHtml = this.renderPrestigeBody();
                break;
            case 'multi':
                bodyHtml = this.renderMultiBody();
                break;
            case 'worlds':
                bodyHtml = this.renderWorldsBody();
                break;
            case 'quests':
                bodyHtml = this.renderQuestsBody();
                break;
            case 'inventory':
                bodyHtml = this.renderInventoryBody();
                break;
            case 'settings':
                bodyHtml = this.renderSettingsBody();
                break;
        }
        this.modalRoot.innerHTML = `
      <div class="modal-backdrop" id="modal-backdrop">
        <div class="modal-box">
          <div class="modal-header">
            <div class="modal-title">${titles[this.activeModal]}</div>
            <button class="modal-close" id="modal-close-btn">✕ FERMER</button>
          </div>
          <div class="modal-body">${bodyHtml}</div>
        </div>
      </div>
    `;
        document.getElementById('modal-close-btn')?.addEventListener('click', () => this.closeModal());
        document.getElementById('modal-backdrop')?.addEventListener('click', (e) => {
            if (e.target.id === 'modal-backdrop')
                this.closeModal();
        });
        this.modalRoot.querySelectorAll('.buy-mode-btn').forEach((b) => {
            b.addEventListener('click', () => {
                const raw = b.dataset.bm;
                const m = raw === 'MAX' ? 'MAX' : Number(raw);
                this.engine.setBuyMode(m);
            });
        });
        this.bindModalEvents();
    }
    renderShopBody() {
        const s = this.engine.save;
        const tabs = `
      <div class="tree-toolbar">
        <div class="tab-row" style="margin:0;">
          <button class="tab-btn shop-tab ${this.shopTab === 'upgrades' ? 'active' : ''}" data-st="upgrades">⚡ Améliorations rapides</button>
          <button class="tab-btn shop-tab ${this.shopTab === 'potions' ? 'active' : ''}" data-st="potions">🧪 Potions</button>
          <button class="tab-btn shop-tab ${this.shopTab === 'chests' ? 'active' : ''}" data-st="chests">🧰 Coffres</button>
          <button class="tab-btn shop-tab ${this.shopTab === 'cosmetics' ? 'active' : ''}" data-st="cosmetics">🧑‍🚀 Cosmétiques</button>
        </div>
        ${this.shopTab === 'upgrades' ? this.renderBuyModeBar() : ''}
      </div>
    `;
        if (this.shopTab === 'upgrades') {
            const quickIds = ['pwr_1', 'pwr_2', 'pwr_3', 'eco_1', 'eco_2', 'en_1', 'en_2', 'mob_1', 'adv_1'];
            const cards = quickIds.map((id) => {
                const sk = SKILLS.find((x) => x.id === id);
                const lvl = s.skillLevels[sk.id] ?? 0;
                const unlocked = this.engine.skills.isUnlocked(s, sk);
                const q = this.engine.skills.getPurchaseQuote(s, sk, s.buyMode);
                const can = unlocked && q.count > 0 && this.engine.economy.canAfford(s, sk.currency, q.cost);
                return `
          <div class="game-card">
            <h4><span>${sk.icon} ${sk.name}</span><span style="color:#fde047;">${lvl}/${sk.maxLevel}</span></h4>
            <p>${sk.desc}</p>
            <button class="action-btn buy-skill-btn" data-id="${sk.id}" ${can ? '' : 'disabled'}>
              ${lvl >= sk.maxLevel ? 'MAX' : `+${q.count} · ${formatNumber(q.cost)} ${CURRENCY_ICONS[sk.currency]}`}
            </button>
          </div>
        `;
            }).join('');
            return tabs + `<div class="card-grid">${cards}</div>`;
        }
        if (this.shopTab === 'potions') {
            const cards = POTIONS.map((p) => {
                const have = s.potionInventory[p.id] ?? 0;
                const canBuy = this.engine.economy.canAfford(s, p.currency, p.cost);
                return `
          <div class="game-card" style="border-color:${p.color}66;">
            <h4><span>${p.icon} ${p.name}</span><span style="color:#7dd3fc;">×${have}</span></h4>
            <p>${p.desc}</p>
            <div style="display:flex;gap:6px;margin-top:auto;">
              <button class="action-btn blue buy-pot-btn" data-id="${p.id}" style="flex:1;" ${canBuy ? '' : 'disabled'}>${p.cost} 💎</button>
              <button class="action-btn use-pot-btn" data-id="${p.id}" style="flex:1;" ${have > 0 ? '' : 'disabled'}>UTILISER</button>
            </div>
          </div>
        `;
            }).join('');
            return tabs + `<div class="card-grid">${cards}</div>`;
        }
        if (this.shopTab === 'chests') {
            const cards = CHESTS.map((c) => {
                const can = this.engine.economy.canAfford(s, c.currency, c.cost);
                return `
          <div class="game-card" style="border-color:${c.color}88;">
            <h4><span>${c.icon} ${c.name}</span></h4>
            <p>${c.desc}</p>
            <button class="action-btn gold open-chest-btn" data-id="${c.id}" ${can ? '' : 'disabled'}>OUVRIR · ${c.cost} 💎</button>
          </div>
        `;
            }).join('');
            return tabs + `<div class="card-grid">${cards}</div>`;
        }
        const cards = COSMETICS.map((c) => {
            const owned = s.unlockedCosmetics.includes(c.id);
            const eq = s.equippedCosmeticId === c.id;
            const can = owned || this.engine.economy.canAfford(s, c.currency, c.cost);
            return `
        <div class="game-card" style="border-color:${c.suitColor}88;">
          <h4><span>${c.icon} ${c.name}</span></h4>
          <p>${c.desc}</p>
          <button class="action-btn ${eq ? 'blue' : ''} buy-cos-btn" data-id="${c.id}" ${can && !eq ? '' : 'disabled'}>
            ${eq ? 'ÉQUIPÉ' : owned ? 'ÉQUIPER' : `${formatNumber(c.cost)} ${CURRENCY_ICONS[c.currency]}`}
          </button>
        </div>
      `;
        }).join('');
        return tabs + `<div class="card-grid">${cards}</div>`;
    }
    renderTreeBody() {
        const s = this.engine.save;
        const lines = [];
        for (const sk of SKILLS) {
            for (const reqId of sk.requires) {
                const parent = SKILLS.find((x) => x.id === reqId);
                if (!parent)
                    continue;
                const active = (s.skillLevels[reqId] ?? 0) > 0;
                const col = active ? BRANCH_META[sk.branch].color : '#334155';
                lines.push(`<line x1="${parent.x}" y1="${parent.y}" x2="${sk.x}" y2="${sk.y}" stroke="${col}" stroke-width="${active ? 3.5 : 2}" stroke-dasharray="${active ? '' : '6 4'}" />`);
            }
        }
        const branchHeaders = Object.entries(BRANCH_META).map(([k, meta], idx) => {
            const bx = 200 + idx * 340;
            return `<div style="position:absolute;left:${bx}px;top:24px;transform:translateX(-50%);font-family:var(--font-display);font-size:16px;color:${meta.color};white-space:nowrap;">${meta.icon} ${meta.label.toUpperCase()}</div>`;
        }).join('');
        const nodes = SKILLS.map((sk) => {
            const lvl = s.skillLevels[sk.id] ?? 0;
            const unlocked = this.engine.skills.isUnlocked(s, sk);
            const maxed = lvl >= sk.maxLevel;
            const q = this.engine.skills.getPurchaseQuote(s, sk, s.buyMode);
            const can = unlocked && !maxed && q.count > 0 && this.engine.economy.canAfford(s, sk.currency, q.cost);
            const bCol = BRANCH_META[sk.branch].color;
            return `
        <div class="skill-node ${!unlocked ? 'locked' : ''} ${maxed ? 'maxed' : ''}" data-skill="${sk.id}" title="${sk.desc}" style="left:${sk.x}px;top:${sk.y}px;border-color:${can ? '#22c55e' : unlocked ? bCol : '#475569'};">
          <div class="sk-ico">${sk.icon}</div>
          <div class="sk-name">${sk.name}</div>
          <div class="sk-lvl">${lvl}/${sk.maxLevel}</div>
          <div class="sk-cost">${maxed ? 'MAX' : `${formatNumber(q.cost)} ${CURRENCY_ICONS[sk.currency]}`}</div>
        </div>
      `;
        }).join('');
        return `
      <div class="tree-toolbar">
        <div style="display:flex;gap:6px;align-items:center;">
          <button class="tab-btn" id="tree-zoom-in">🔍 +</button>
          <button class="tab-btn" id="tree-zoom-out">🔍 -</button>
          <button class="tab-btn" id="tree-reset">🎯 Centrer</button>
          <span style="font-size:12px;color:#94a3b8;">Glisse pour explorer les 65 compétences</span>
        </div>
        ${this.renderBuyModeBar()}
      </div>
      <div class="tree-viewport" id="tree-viewport">
        <div class="tree-canvas" id="tree-canvas" style="transform:translate(${this.treePan.x}px,${this.treePan.y}px) scale(${this.treePan.scale});">
          <svg class="tree-svg" viewBox="0 0 1850 1260">${lines.join('')}</svg>
          ${branchHeaders}
          ${nodes}
        </div>
      </div>
    `;
    }
    renderFlamesBody() {
        const s = this.engine.save;
        const cards = FLAMES.map((f) => {
            const owned = s.unlockedFlames.includes(f.id);
            const eq = s.equippedFlameId === f.id;
            const prestigeOk = s.prestiges >= f.prestigeReq;
            const can = owned || (prestigeOk && this.engine.economy.canAfford(s, f.currency, f.cost));
            return `
        <div class="game-card" style="border-color:${f.midColor};">
          <h4><span>🔥 ${f.name}</span><span class="rarity-tag" style="background:${RARITY_COLORS[f.rarity]};">${f.rarity}</span></h4>
          <p>${f.description}</p>
          <p style="color:#fde047;font-weight:800;">Dégâts ×${formatNumber(f.damageMult)} · Pièces ×${formatNumber(f.coinMult)} · Portée +${f.rangeBonus}m</p>
          ${f.prestigeReq > 0 && !owned ? `<p style="color:#e9d5ff;">Requis : Prestige ${f.prestigeReq}</p>` : ''}
          <button class="action-btn ${eq ? 'blue' : ''}" data-flame="${f.id}" ${can && !eq ? '' : 'disabled'}>
            ${eq ? 'ÉQUIPÉE' : owned ? 'ÉQUIPER' : `${formatNumber(f.cost)} ${CURRENCY_ICONS[f.currency]}`}
          </button>
        </div>
      `;
        }).join('');
        return `<div class="card-grid">${cards}</div>`;
    }
    renderEggsBody() {
        const s = this.engine.save;
        const cards = EGGS.map((egg) => {
            const unlockedWorld = s.unlockedWorlds.includes(egg.worldId);
            const can = unlockedWorld && this.engine.economy.canAfford(s, egg.currency, egg.cost);
            const totalW = egg.pool.reduce((a, b) => a + b.weight, 0);
            const probs = egg.pool.map((entry) => {
                const p = PETS.find((x) => x.id === entry.petId);
                const pct = ((entry.weight / totalW) * 100).toFixed(1);
                return `<div style="display:flex;justify-content:space-between;font-size:11.5px;"><span style="color:${RARITY_COLORS[p.rarity]};">${p.name}</span><span>${pct}%</span></div>`;
            }).join('');
            return `
        <div class="game-card" style="border-color:${egg.color};">
          <h4><span>🥚 ${egg.name}</span><span style="font-size:11px;color:#94a3b8;">${WORLDS[egg.worldId].name}</span></h4>
          <div>${probs}</div>
          <button class="action-btn gold hatch-egg-btn" data-egg="${egg.id}" ${can ? '' : 'disabled'}>
            ${unlockedWorld ? `OUVRIR · ${formatNumber(egg.cost)} ${CURRENCY_ICONS[egg.currency]}` : `Débloque ${WORLDS[egg.worldId].name}`}
          </button>
        </div>
      `;
        }).join('');
        return `<p style="margin-bottom:10px;font-size:13px;color:#cbd5e1;">Chance actuelle : <strong>×${this.engine.stats.luckMult.toFixed(2)}</strong> · Chance Brillante / Arc en ciel incluse !</p><div class="card-grid">${cards}</div>`;
    }
    renderPrestigeBody() {
        const s = this.engine.save;
        const st = this.engine.stats;
        const req = this.engine.prestige.getRequiredCoins(s);
        const gain = this.engine.prestige.getPotentialPoints(s, st);
        const canP = this.engine.prestige.canPrestige(s);
        const canSP = this.engine.prestige.canSuperPrestige(s);
        const nodes = PRESTIGE_NODES.map((n) => {
            const lvl = s.prestigeLevels[n.id] ?? 0;
            const locked = !!n.superOnly && s.superPrestiges < 1;
            const maxed = lvl >= n.maxLevel;
            const cost = geometricCost(n.baseCost, n.costMult, lvl, 1);
            const can = !locked && !maxed && this.engine.economy.canAfford(s, 'prestigePoints', cost);
            return `
        <div class="game-card" style="border-color:${n.superOnly ? '#fde047' : '#c084fc'};">
          <h4><span>${n.icon} ${n.name}</span><span style="color:#fde047;">${lvl}/${n.maxLevel}</span></h4>
          <p>${n.desc}</p>
          <button class="action-btn purple buy-pnode-btn" data-id="${n.id}" ${can ? '' : 'disabled'}>
            ${locked ? 'Super Prestige requis' : maxed ? 'MAX' : `${formatNumber(cost)} ⭐`}
          </button>
        </div>
      `;
        }).join('');
        return `
      <div class="card-grid" style="grid-template-columns:repeat(auto-fit,minmax(280px,1fr));margin-bottom:16px;">
        <div class="game-card" style="border-color:#c084fc;">
          <h4>⭐ PRESTIGE (Actuel : ${s.prestiges})</h4>
          <p><strong>Réinitialisé :</strong> Pièces, compétences de base, mondes débloqués.</p>
          <p style="color:#86efac;"><strong>Conservé :</strong> Gemmes, Familiers, Flammes, Cosmétiques, Points & Arbre de Prestige, Succès.</p>
          <p style="color:#fde047;font-weight:800;">Requis : ${formatNumber(req)} 🪙 · Gain estimé : +${formatNumber(gain)} ⭐ (+75% global permanent)</p>
          <button class="action-btn purple" id="btn-do-prestige" ${canP ? '' : 'disabled'}>EFFECTUER UN PRESTIGE</button>
        </div>
        <div class="game-card" style="border-color:#fde047;">
          <h4>🌌 SUPER PRESTIGE (Actuel : ${s.superPrestiges})</h4>
          <p>Requis : <strong>${5 + s.superPrestiges * 5} Prestiges</strong>. Accorde un multiplicateur permanent <strong>×4</strong>, +${25 * (s.superPrestiges + 1)} ⭐, +${300 * (s.superPrestiges + 1)} 💎 et débloque l Ascension Ultime.</p>
          <button class="action-btn gold" id="btn-do-super-prestige" ${canSP ? '' : 'disabled'}>SUPER PRESTIGE</button>
        </div>
      </div>
      <h3 style="font-family:var(--font-display);margin-bottom:10px;">Arbre de Prestige Permanent (${formatNumber(s.prestigePoints)} ⭐)</h3>
      <div class="card-grid">${nodes}</div>
    `;
    }
    renderMultiBody() {
        const s = this.engine.save;
        const st = this.engine.stats;
        const flame = this.engine.getEquippedFlame();
        const rows = [
            ['🔥 Dégâts finaux', formatNumber(st.damage)],
            ['🪙 Multiplicateur de pièces total', '×' + formatNumber(st.coinMult)],
            ['🌐 Multiplicateur global', '×' + formatNumber(st.globalMult)],
            ['🔥 Flamme équipée', `${flame.name} (Dégâts ×${formatNumber(flame.damageMult)}, Pièces ×${formatNumber(flame.coinMult)})`],
            ['💥 Zone d effet & Portée', `${st.aoeRadius.toFixed(1)} m / ${st.range.toFixed(1)} m`],
            ['🎯 Coup critique', `${(st.critChance * 100).toFixed(1)}% (×${st.critMult.toFixed(1)})`],
            ['⛓️ Destruction en chaîne', `${(st.chainChance * 100).toFixed(1)}% (${Math.floor(st.chainCount)} blocs)`],
            ['💎 Chance de gemmes', `${(st.gemChance * 100).toFixed(1)}%`],
            ['🍀 Chance Œufs', `×${st.luckMult.toFixed(2)}`],
            ['⭐ Prestiges / Super Prestiges', `${s.prestiges} / ${s.superPrestiges}`],
            ['🐾 Familiers équipés', `${s.pets.filter((p) => p.equipped).length} / ${st.maxPetsEquipped}`],
            ['🧱 Blocs détruits au total', formatNumber(s.totals.blocksDestroyed)]
        ];
        return `<div class="card-grid">${rows.map(([k, v]) => `<div class="game-card"><h4>${k}</h4><p style="font-family:var(--font-display);font-size:18px;color:#fde047;">${v}</p></div>`).join('')}</div>`;
    }
    renderWorldsBody() {
        const s = this.engine.save;
        const cards = WORLDS.map((w) => {
            const unlocked = s.unlockedWorlds.includes(w.id);
            const current = s.currentWorldId === w.id;
            const destroyed = current ? this.engine.world.getDestroyedCount() : (s.worldDestroyedCounts[w.id] ?? 0);
            const pct = ((destroyed / TOTAL_BLOCKS) * 100).toFixed(1);
            const prevPct = w.id === 0 ? 100 : ((s.worldDestroyedCounts[w.id - 1] ?? 0) / TOTAL_BLOCKS) * 100;
            const canUnlock = !unlocked && s.prestiges >= w.unlockPrestige && prevPct >= w.unlockPrevPercent && this.engine.economy.canAfford(s, 'coins', w.unlockCostCoins);
            const msHtml = WORLD_MILESTONES.map((m) => {
                const done = !!s.worldMilestonesClaimed[`${w.id}_${m.percent}`];
                return `<span style="font-size:10px;padding:2px 6px;border-radius:6px;background:${done ? '#15803d' : '#334155'};">${m.percent}%</span>`;
            }).join(' ');
            return `
        <div class="game-card" style="border-color:${w.blockColors[0]};">
          <h4><span>${w.icon} ${w.name}</span><span style="color:#86efac;">${pct}%</span></h4>
          <p>${w.subtitle}</p>
          <p style="color:#fde047;">Valeur : ${formatNumber(w.coinValue)} 🪙 · Résistance : ×${w.resistance}</p>
          <div style="display:flex;gap:4px;flex-wrap:wrap;">${msHtml}</div>
          ${!unlocked ? `<p style="font-size:11px;color:#fda4af;">Requis : ${formatNumber(w.unlockCostCoins)} 🪙${w.unlockPrestige > 0 ? ` · Prestige ${w.unlockPrestige}` : ''}${w.unlockPrevPercent > 0 ? ` · ${w.unlockPrevPercent}% du monde précédent` : ''}</p>` : ''}
          <div style="display:flex;gap:6px;margin-top:auto;">
            <button class="action-btn ${current ? 'blue' : ''} world-go-btn" data-world="${w.id}" style="flex:1;" ${unlocked && !current ? '' : canUnlock ? '' : 'disabled'}>
              ${current ? 'ACTUEL' : unlocked ? 'TÉLÉPORTER' : 'DÉBLOQUER'}
            </button>
            ${current ? `<button class="action-btn gold" id="regen-world-btn" title="Régénérer tous les blocs de ce monde">♻️</button>` : ''}
          </div>
        </div>
      `;
        }).join('');
        return `<div class="card-grid">${cards}</div>`;
    }
    renderQuestsBody() {
        const s = this.engine.save;
        const tabs = `
      <div class="tab-row">
        <button class="tab-btn q-tab ${this.questTab === 'quests' ? 'active' : ''}" data-qt="quests">📜 Quêtes</button>
        <button class="tab-btn q-tab ${this.questTab === 'achievements' ? 'active' : ''}" data-qt="achievements">🏆 Succès</button>
        <button class="tab-btn q-tab ${this.questTab === 'daily' ? 'active' : ''}" data-qt="daily">🎁 Quotidien</button>
      </div>
    `;
        if (this.questTab === 'quests') {
            const cards = QUESTS.map((q) => {
                const claimed = s.claimedQuests.includes(q.id);
                const cur = this.engine.getQuestProgress(q.stat);
                const ready = !claimed && cur >= q.target;
                return `
          <div class="game-card" style="border-color:${ready ? '#22c55e' : 'rgba(255,255,255,0.14)'};">
            <h4><span>${q.title}</span><span style="color:#fde047;">${formatNumber(Math.min(cur, q.target))}/${formatNumber(q.target)}</span></h4>
            <p>${q.desc}</p>
            <p style="color:#7dd3fc;">+${formatNumber(q.rewardCoins)} 🪙 · +${q.rewardGems} 💎${q.rewardTokens > 0 ? ` · +${q.rewardTokens} 🎟️` : ''}</p>
            <button class="action-btn claim-q-btn" data-id="${q.id}" ${ready ? '' : 'disabled'}>${claimed ? 'RÉCLAMÉE ✓' : ready ? 'RÉCLAMER' : 'EN COURS'}</button>
          </div>
        `;
            }).join('');
            return tabs + `<div class="card-grid">${cards}</div>`;
        }
        if (this.questTab === 'achievements') {
            const cards = ACHIEVEMENTS.map((a) => {
                const claimed = s.claimedAchievements.includes(a.id);
                const cur = this.engine.getQuestProgress(a.stat);
                const ready = !claimed && cur >= a.target;
                return `
          <div class="game-card" style="border-color:${ready ? '#facc15' : 'rgba(255,255,255,0.14)'};">
            <h4><span>${a.icon} ${a.title}</span><span style="color:#fde047;">+${a.rewardGems} 💎</span></h4>
            <p>${a.desc} (${formatNumber(Math.min(cur, a.target))}/${formatNumber(a.target)})</p>
            <button class="action-btn gold claim-a-btn" data-id="${a.id}" ${ready ? '' : 'disabled'}>${claimed ? 'DÉBLOQUÉ ✓' : ready ? 'RÉCLAMER' : 'VERROUILLÉ'}</button>
          </div>
        `;
            }).join('');
            return tabs + `<div class="card-grid">${cards}</div>`;
        }
        const canDaily = this.engine.canClaimDaily();
        return tabs + `
      <div class="game-card" style="max-width:420px;margin:0 auto;text-align:center;border-color:#facc15;">
        <h4 style="justify-content:center;">🎁 Récompense Quotidienne (Série : Jour ${s.dailyStreak})</h4>
        <p>Reviens chaque jour pour gagner des gemmes, des pièces et une Potion Pièces ×2 gratuite !</p>
        <button class="action-btn gold" id="btn-claim-daily" ${canDaily ? '' : 'disabled'}>${canDaily ? 'RÉCLAMER MA RÉCOMPENSE' : 'DÉJÀ RÉCLAMÉE AUJOURD HUI'}</button>
      </div>
    `;
    }
    renderInventoryBody() {
        const s = this.engine.save;
        const st = this.engine.stats;
        const tabs = `
      <div class="tree-toolbar">
        <div class="tab-row" style="margin:0;">
          <button class="tab-btn inv-tab ${this.invTab === 'pets' ? 'active' : ''}" data-it="pets">🐾 Mes Familiers (${s.pets.length})</button>
          <button class="tab-btn inv-tab ${this.invTab === 'index' ? 'active' : ''}" data-it="index">📖 Index (${s.discoveredPets.length}/${PETS.length})</button>
          <button class="tab-btn inv-tab ${this.invTab === 'potions' ? 'active' : ''}" data-it="potions">🧪 Potions</button>
        </div>
        ${this.invTab === 'pets' ? `<div style="display:flex;gap:6px;"><button class="tab-btn active" id="btn-auto-equip">⚡ Équiper Meilleurs</button><button class="tab-btn" id="btn-fuse-pets">✨ Fusionner (3→1)</button></div>` : ''}
      </div>
    `;
        if (this.invTab === 'pets') {
            if (s.pets.length === 0) {
                return tabs + `<p style="text-align:center;padding:30px;color:#94a3b8;">Aucun familier pour l instant. Ouvre un œuf dans le menu 🥚 EGG !</p>`;
            }
            const sorted = [...s.pets].sort((a, b) => this.engine.pets.getPetPowerScore(b) - this.engine.pets.getPetPowerScore(a));
            const cards = sorted.map((op) => {
                const def = PETS.find((p) => p.id === op.petId);
                const tMult = op.tier === 'rainbow' ? 2.6 : op.tier === 'shiny' ? 1.6 : 1;
                const tierBadge = op.tier === 'rainbow' ? '🌈 ARC EN CIEL' : op.tier === 'shiny' ? '✨ BRILLANT' : '';
                return `
          <div class="game-card" style="border-color:${op.equipped ? '#22c55e' : RARITY_COLORS[def.rarity]};">
            <h4><span>${def.name}</span><span class="rarity-tag" style="background:${RARITY_COLORS[def.rarity]};">${def.rarity}</span></h4>
            ${tierBadge ? `<div style="font-size:11px;font-weight:800;color:#fde047;">${tierBadge}</div>` : ''}
            <p>Pièces ×${(def.coinMult * tMult).toFixed(1)} · Dégâts ×${(def.dmgMult * tMult).toFixed(1)}</p>
            <button class="action-btn ${op.equipped ? 'red' : ''} eq-pet-btn" data-uid="${op.uid}">
              ${op.equipped ? 'RETIRER' : `ÉQUIPER (${s.pets.filter((x) => x.equipped).length}/${st.maxPetsEquipped})`}
            </button>
          </div>
        `;
            }).join('');
            return tabs + `<div class="card-grid">${cards}</div>`;
        }
        if (this.invTab === 'index') {
            const cards = PETS.map((p) => {
                const found = s.discoveredPets.includes(p.id);
                return `
          <div class="game-card" style="opacity:${found ? 1 : 0.45};border-color:${RARITY_COLORS[p.rarity]};">
            <h4><span>${found ? p.name : '???'}</span><span class="rarity-tag" style="background:${RARITY_COLORS[p.rarity]};">${p.rarity}</span></h4>
            <p>${found ? `Monde : ${WORLDS[p.worldId].name} · Pièces ×${p.coinMult} · Dégâts ×${p.dmgMult}` : `À découvrir dans : ${WORLDS[p.worldId].name}`}</p>
          </div>
        `;
            }).join('');
            return tabs + `<div class="card-grid">${cards}</div>`;
        }
        const pCards = POTIONS.map((p) => {
            const have = s.potionInventory[p.id] ?? 0;
            return `
        <div class="game-card" style="border-color:${p.color};">
          <h4><span>${p.icon} ${p.name}</span><span>×${have}</span></h4>
          <p>${p.desc}</p>
          <button class="action-btn use-pot-btn" data-id="${p.id}" ${have > 0 ? '' : 'disabled'}>UTILISER</button>
        </div>
      `;
        }).join('');
        return tabs + `<div class="card-grid">${pCards}</div>`;
    }
    renderSettingsBody() {
        const cfg = this.engine.save.settings;
        const qBtns = ['low', 'medium', 'high', 'ultra'];
        const qLabels = { low: 'Faible', medium: 'Moyen', high: 'Élevé', ultra: 'Ultra' };
        return `
      <div class="card-grid" style="grid-template-columns:repeat(auto-fit,minmax(270px,1fr));">
        <div class="game-card">
          <h4>🖥️ Qualité Graphique (${this.engine.fps} FPS)</h4>
          <div class="tab-row">${qBtns.map((q) => `<button class="tab-btn q-set-btn ${cfg.quality === q ? 'active' : ''}" data-q="${q}">${qLabels[q]}</button>`).join('')}</div>
          <label style="display:flex;justify-content:space-between;align-items:center;font-size:13px;margin:6px 0;"><span>Vibrations caméra</span><input type="checkbox" id="set-shake" ${cfg.cameraShake ? 'checked' : ''} /></label>
          <label style="display:flex;justify-content:space-between;align-items:center;font-size:13px;margin:6px 0;"><span>Nombres flottants</span><input type="checkbox" id="set-floats" ${cfg.showFloatingNumbers ? 'checked' : ''} /></label>
          <label style="display:flex;justify-content:space-between;align-items:center;font-size:13px;margin:6px 0;"><span>Combustion auto ${this.engine.stats.autoBurn > 0 ? '' : '(débloque adv_1)'}</span><input type="checkbox" id="set-autoburn" ${cfg.autoBurnEnabled ? 'checked' : ''} ${this.engine.stats.autoBurn > 0 ? '' : 'disabled'} /></label>
        </div>
        <div class="game-card">
          <h4>🔊 Audio & Contrôles</h4>
          <label style="display:flex;justify-content:space-between;align-items:center;font-size:13px;margin:6px 0;"><span>Effets sonores</span><input type="checkbox" id="set-sfx" ${cfg.soundEnabled ? 'checked' : ''} /></label>
          <label style="display:flex;justify-content:space-between;align-items:center;font-size:13px;margin:6px 0;"><span>Musique d ambiance</span><input type="checkbox" id="set-music" ${cfg.musicEnabled ? 'checked' : ''} /></label>
          <label style="display:flex;justify-content:space-between;align-items:center;font-size:13px;margin:6px 0;"><span>Volume</span><input type="range" id="set-vol" min="0" max="1" step="0.05" value="${cfg.sfxVolume}" /></label>
          <div class="tab-row" style="margin-top:8px;">
            <button class="tab-btn mob-set-btn ${cfg.mobileControls === 'auto' ? 'active' : ''}" data-m="auto">Mobile Auto</button>
            <button class="tab-btn mob-set-btn ${cfg.mobileControls === 'on' ? 'active' : ''}" data-m="on">Mobile ON</button>
            <button class="tab-btn mob-set-btn ${cfg.mobileControls === 'off' ? 'active' : ''}" data-m="off">Mobile OFF</button>
          </div>
        </div>
        <div class="game-card">
          <h4>💾 Sauvegarde Locale</h4>
          <p>Sauvegarde auto toutes les 15 s et à la fermeture.</p>
          <button class="action-btn blue" id="btn-save-now">SAUVEGARDER MAINTENANT</button>
          <button class="action-btn" id="btn-export-save" style="margin-top:6px;">EXPORTER LA SAUVEGARDE</button>
          <button class="action-btn purple" id="btn-import-save" style="margin-top:6px;">IMPORTER UNE SAUVEGARDE</button>
          <button class="action-btn red" id="btn-reset-save" style="margin-top:6px;">RÉINITIALISER TOUT</button>
        </div>
      </div>
    `;
    }
    bindModalEvents() {
        // Shop tabs & actions
        this.modalRoot.querySelectorAll('.shop-tab').forEach((b) => {
            b.addEventListener('click', () => { this.shopTab = b.dataset.st; this.renderModal(); });
        });
        this.modalRoot.querySelectorAll('.buy-skill-btn').forEach((b) => {
            b.addEventListener('click', () => { this.engine.buySkill(b.dataset.id); });
        });
        this.modalRoot.querySelectorAll('.buy-pot-btn').forEach((b) => {
            b.addEventListener('click', () => { this.engine.buyPotion(b.dataset.id); });
        });
        this.modalRoot.querySelectorAll('.use-pot-btn').forEach((b) => {
            b.addEventListener('click', () => { this.engine.usePotion(b.dataset.id); });
        });
        this.modalRoot.querySelectorAll('.open-chest-btn').forEach((b) => {
            b.addEventListener('click', () => { this.engine.openChest(b.dataset.id); });
        });
        this.modalRoot.querySelectorAll('.buy-cos-btn').forEach((b) => {
            b.addEventListener('click', () => { this.engine.buyOrEquipCosmetic(b.dataset.id); });
        });
        // Skill Tree Pan/Zoom + node click
        const vp = document.getElementById('tree-viewport');
        const cv = document.getElementById('tree-canvas');
        if (vp && cv) {
            let dragging = false;
            let start = { x: 0, y: 0 };
            const applyTransform = () => {
                cv.style.transform = `translate(${this.treePan.x}px,${this.treePan.y}px) scale(${this.treePan.scale})`;
            };
            vp.addEventListener('pointerdown', (e) => {
                if (e.target.closest('.skill-node'))
                    return;
                dragging = true;
                start = { x: e.clientX - this.treePan.x, y: e.clientY - this.treePan.y };
                vp.setPointerCapture(e.pointerId);
            });
            vp.addEventListener('pointermove', (e) => {
                if (!dragging)
                    return;
                this.treePan.x = e.clientX - start.x;
                this.treePan.y = e.clientY - start.y;
                applyTransform();
            });
            vp.addEventListener('pointerup', () => { dragging = false; });
            vp.addEventListener('wheel', (e) => {
                e.preventDefault();
                this.treePan.scale = Math.max(0.38, Math.min(1.35, this.treePan.scale - e.deltaY * 0.0008));
                applyTransform();
            }, { passive: false });
            document.getElementById('tree-zoom-in')?.addEventListener('click', () => { this.treePan.scale = Math.min(1.35, this.treePan.scale + 0.14); applyTransform(); });
            document.getElementById('tree-zoom-out')?.addEventListener('click', () => { this.treePan.scale = Math.max(0.38, this.treePan.scale - 0.14); applyTransform(); });
            document.getElementById('tree-reset')?.addEventListener('click', () => { this.treePan = { x: -80, y: 10, scale: 0.72 }; applyTransform(); });
            this.modalRoot.querySelectorAll('.skill-node').forEach((node) => {
                node.addEventListener('click', () => { this.engine.buySkill(node.dataset.skill); });
            });
        }
        // Flames
        this.modalRoot.querySelectorAll('[data-flame]').forEach((b) => {
            b.addEventListener('click', () => { this.engine.buyOrEquipFlame(b.dataset.flame); });
        });
        // Eggs with Hatch Animation
        this.modalRoot.querySelectorAll('.hatch-egg-btn').forEach((b) => {
            b.addEventListener('click', () => {
                const res = this.engine.hatchEgg(b.dataset.egg);
                if (!res)
                    return;
                const overlay = document.createElement('div');
                overlay.className = 'hatch-overlay';
                overlay.innerHTML = `<div class="hatch-egg">🥚</div><div style="font-family:var(--font-display);font-size:20px;">Éclosion en cours...</div>`;
                document.body.appendChild(overlay);
                setTimeout(() => {
                    const tierTxt = res.pet.tier === 'rainbow' ? '🌈 ARC EN CIEL ' : res.pet.tier === 'shiny' ? '✨ BRILLANT ' : '';
                    overlay.innerHTML = `
            <div style="font-size:74px;">🐾</div>
            <div style="font-family:var(--font-display);font-size:26px;color:${RARITY_COLORS[res.def.rarity]};">${tierTxt}${res.def.name}</div>
            <span class="rarity-tag" style="background:${RARITY_COLORS[res.def.rarity]};font-size:14px;padding:4px 14px;">${res.def.rarity}</span>
            <p style="font-size:15px;color:#fde047;">Pièces ×${res.def.coinMult} · Dégâts ×${res.def.dmgMult}</p>
            <button class="action-btn gold" id="close-hatch" style="width:180px;">GÉNIAL !</button>
          `;
                    document.getElementById('close-hatch')?.addEventListener('click', () => overlay.remove());
                    setTimeout(() => overlay.remove(), 3500);
                }, 650);
            });
        });
        // Prestige
        document.getElementById('btn-do-prestige')?.addEventListener('click', () => { this.engine.performPrestige(); });
        document.getElementById('btn-do-super-prestige')?.addEventListener('click', () => { this.engine.performSuperPrestige(); });
        this.modalRoot.querySelectorAll('.buy-pnode-btn').forEach((b) => {
            b.addEventListener('click', () => {
                if (this.engine.prestige.buyPrestigeNode(this.engine.save, b.dataset.id)) {
                    this.engine.recomputeStats();
                    this.engine.sound.playUpgrade();
                    this.engine.persistSave();
                    this.renderModal();
                }
            });
        });
        // Worlds
        this.modalRoot.querySelectorAll('.world-go-btn').forEach((b) => {
            b.addEventListener('click', () => { this.engine.unlockOrTravelWorld(Number(b.dataset.world)); });
        });
        document.getElementById('regen-world-btn')?.addEventListener('click', () => {
            this.engine.loadCurrentWorld(true);
            this.showToast('Monde régénéré à 100% de blocs !', '#22c55e');
            this.renderModal();
        });
        // Quests
        this.modalRoot.querySelectorAll('.q-tab').forEach((b) => {
            b.addEventListener('click', () => { this.questTab = b.dataset.qt; this.renderModal(); });
        });
        this.modalRoot.querySelectorAll('.claim-q-btn').forEach((b) => {
            b.addEventListener('click', () => { this.engine.claimQuest(b.dataset.id); });
        });
        this.modalRoot.querySelectorAll('.claim-a-btn').forEach((b) => {
            b.addEventListener('click', () => { this.engine.claimAchievement(b.dataset.id); });
        });
        document.getElementById('btn-claim-daily')?.addEventListener('click', () => { this.engine.claimDailyReward(); });
        // Inventory
        this.modalRoot.querySelectorAll('.inv-tab').forEach((b) => {
            b.addEventListener('click', () => { this.invTab = b.dataset.it; this.renderModal(); });
        });
        this.modalRoot.querySelectorAll('.eq-pet-btn').forEach((b) => {
            b.addEventListener('click', () => {
                if (this.engine.pets.toggleEquip(this.engine.save, b.dataset.uid, this.engine.stats.maxPetsEquipped)) {
                    this.engine.recomputeStats();
                    this.engine.sound.playClick();
                    this.renderModal();
                }
                else {
                    this.showToast('Limite de familiers équipés atteinte !', '#ef4444');
                }
            });
        });
        document.getElementById('btn-auto-equip')?.addEventListener('click', () => {
            const c = this.engine.pets.autoEquipBest(this.engine.save, this.engine.stats.maxPetsEquipped);
            this.engine.recomputeStats();
            this.engine.sound.playUpgrade();
            this.showToast(`${c} meilleur(s) familier(s) équipé(s) !`, '#22c55e');
            this.renderModal();
        });
        document.getElementById('btn-fuse-pets')?.addEventListener('click', () => {
            const r = this.engine.pets.fuseDuplicates(this.engine.save);
            if (r.fused > 0) {
                this.engine.recomputeStats();
                this.engine.sound.playEggHatch(true);
                this.showToast(`Fusion : +${r.shinyCreated} Brillant(s), +${r.rainbowCreated} Arc en ciel !`, '#fde047');
                this.renderModal();
            }
            else {
                this.showToast('Il faut 3 doublons identiques pour fusionner.', '#94a3b8');
            }
        });
        // Settings
        this.modalRoot.querySelectorAll('.q-set-btn').forEach((b) => {
            b.addEventListener('click', () => { this.engine.setQuality(b.dataset.q); });
        });
        const bindChk = (id, cb) => {
            const el = document.getElementById(id);
            el?.addEventListener('change', () => { cb(el.checked); this.engine.applySettings(); this.engine.persistSave(); });
        };
        bindChk('set-shake', (v) => { this.engine.save.settings.cameraShake = v; });
        bindChk('set-floats', (v) => { this.engine.save.settings.showFloatingNumbers = v; });
        bindChk('set-autoburn', (v) => { this.engine.save.settings.autoBurnEnabled = v; });
        bindChk('set-sfx', (v) => { this.engine.save.settings.soundEnabled = v; });
        bindChk('set-music', (v) => { this.engine.save.settings.musicEnabled = v; });
        const vol = document.getElementById('set-vol');
        vol?.addEventListener('input', () => {
            this.engine.save.settings.sfxVolume = Number(vol.value);
            this.engine.applySettings();
        });
        this.modalRoot.querySelectorAll('.mob-set-btn').forEach((b) => {
            b.addEventListener('click', () => {
                const m = b.dataset.m;
                this.engine.save.settings.mobileControls = m;
                const mc = document.getElementById('mobile-controls');
                const isTouch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
                if (mc)
                    mc.classList.toggle('visible', m === 'on' || (m === 'auto' && isTouch));
                this.engine.persistSave();
                this.renderModal();
            });
        });
        document.getElementById('btn-save-now')?.addEventListener('click', () => {
            this.engine.persistSave();
            this.showToast('Sauvegarde effectuée !', '#22c55e');
        });
        document.getElementById('btn-export-save')?.addEventListener('click', () => {
            const str = this.engine.saveManager.exportString(this.engine.save);
            navigator.clipboard?.writeText(str).catch(() => { });
            window.prompt('Copie ton code de sauvegarde :', str);
        });
        document.getElementById('btn-import-save')?.addEventListener('click', () => {
            const raw = window.prompt('Colle ton code de sauvegarde :');
            if (raw && !this.engine.importSave(raw)) {
                this.showToast('Code de sauvegarde invalide ou corrompu.', '#ef4444');
            }
        });
        document.getElementById('btn-reset-save')?.addEventListener('click', () => {
            if (window.confirm('Réinitialiser définitivement toute ta progression ?')) {
                this.engine.resetGame();
            }
        });
    }
}
