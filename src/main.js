import { Game } from './Game.js';
import { GAME_CONFIG } from './config/index.js';

function initGame() {
  const canvas = document.getElementById('gameCanvas');
  canvas.width = GAME_CONFIG.WIDTH;
  canvas.height = GAME_CONFIG.HEIGHT;

  resizeCanvas(canvas);
  window.addEventListener('resize', () => resizeCanvas(canvas));

  const game = new Game(canvas);
  game.start();
}

function resizeCanvas(canvas) {
  const ratio = GAME_CONFIG.WIDTH / GAME_CONFIG.HEIGHT;
  let w = window.innerWidth;
  let h = window.innerHeight;

  if (w / h > ratio) {
    w = h * ratio;
  } else {
    h = w / ratio;
  }

  canvas.style.width = w + 'px';
  canvas.style.height = h + 'px';
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initGame);
} else {
  initGame();
}
