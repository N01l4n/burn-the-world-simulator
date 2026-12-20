import './style.css';
import { GameEngine } from './core/GameEngine';
import { UIManager } from './ui/UIManager';

const canvasRoot = document.getElementById('canvas-root');
if (!canvasRoot) throw new Error('Missing #canvas-root');

const engine = new GameEngine(canvasRoot);
const ui = new UIManager(engine);

engine.start({
  onHudTick: () => ui.updateHud(),
  onModalRefresh: () => ui.refreshActiveModal(),
  onFloatLabel: (lbl) => ui.spawnFloatingLabel(lbl),
  onToast: (msg, color) => ui.showToast(msg, color),
  onOfflinePopup: (sec, coins) => ui.showOfflineModal(sec, coins),
  onOpenQuickInteract: () => ui.openModal('egg'),
  onToggleEscape: () => ui.handleEscape()
});

// Expose lightweight debug handle for QA verification
(window as unknown as { __BTW_ENGINE__?: GameEngine }).__BTW_ENGINE__ = engine;
