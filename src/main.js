import { Game } from './Game.js';
import { GAME_CONFIG } from './config/index.js';

function initGame() {
  const canvas = document.getElementById('gameCanvas');
  canvas.width = GAME_CONFIG.WIDTH;
  canvas.height = GAME_CONFIG.HEIGHT;

  const game = new Game(canvas);
  game.start();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initGame);
} else {
  initGame();
}
