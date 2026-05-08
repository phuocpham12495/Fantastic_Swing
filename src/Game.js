import { Player } from './entities/Player.js';
import { GrapplePoint } from './entities/GrapplePoint.js';
import { Enemy } from './entities/Enemy.js';
import { InputSystem } from './systems/InputSystem.js';
import { PhysicsSystem } from './systems/PhysicsSystem.js';
import { GrappleSystem } from './systems/GrappleSystem.js';
import { CollisionSystem } from './systems/CollisionSystem.js';
import { RenderSystem } from './systems/RenderSystem.js';
import { PLAYER_CONFIG, GAME_CONFIG } from './config/index.js';
import { LEVELS, LEVELS_BY_DIFFICULTY, DIFFICULTY, DIFFICULTY_NAMES } from './levels/levelData.js';
import { EndlessMode } from './endless/EndlessMode.js';

const STATE = {
  MENU: 'MENU',
  MODE_SELECT: 'MODE_SELECT',
  DIFFICULTY_SELECT: 'DIFFICULTY_SELECT',
  PLAYING: 'PLAYING',
  LEVEL_COMPLETE: 'LEVEL_COMPLETE',
  GAME_OVER: 'GAME_OVER',
  WIN: 'WIN',
  ENDLESS: 'ENDLESS',
};

const GAME_MODE = {
  NORMAL: 'NORMAL',
  ENDLESS: 'ENDLESS',
};

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.state = STATE.MENU;
    this.gameMode = null;
    this.difficulty = DIFFICULTY.EASY;
    this.currentLevel = 0;
    this.totalLevels = 10;
    this.timer = 0;
    this.deaths = 0;

    this.inputSystem = new InputSystem(canvas);
    this.physicsSystem = new PhysicsSystem();
    this.grappleSystem = new GrappleSystem();
    this.collisionSystem = new CollisionSystem();
    this.renderSystem = new RenderSystem(this.ctx);

    this.player = null;
    this.platforms = [];
    this.grapplePoints = [];
    this.goal = null;
    this.deathWalls = [];
    this.enemies = [];

    this.lastTime = 0;
    this.transitionTimer = 0;
    this.menuTime = 0;

    this.selectedModeIndex = 0;
    this.selectedDifficultyIndex = 0;
    this.endlessMode = null;
    this.activeLevels = LEVELS;

    this._backBtnRect = null;
    this._boundLoop = this._gameLoop.bind(this);
  }

  start() {
    this.state = STATE.MENU;
    this.lastTime = performance.now();
    requestAnimationFrame(this._boundLoop);
  }

  _gameLoop(timestamp) {
    const dt = Math.min((timestamp - this.lastTime) / 1000, 0.05);
    this.lastTime = timestamp;

    this._update(dt);
    this._render(dt);

    requestAnimationFrame(this._boundLoop);
  }

  _update(dt) {
    this.menuTime += dt;

    switch (this.state) {
      case STATE.MENU:
        if (this.inputSystem.consumeClick() || this.inputSystem.isKeyDown('Space')) {
          this.inputSystem.keys['Space'] = false;
          this.state = STATE.MODE_SELECT;
          this.selectedModeIndex = 0;
          this.menuTime = 0;
        }
        break;

      case STATE.MODE_SELECT:
        this._updateModeSelect(dt);
        break;

      case STATE.DIFFICULTY_SELECT:
        this._updateDifficultySelect(dt);
        break;

      case STATE.PLAYING:
        this._updatePlaying(dt);
        break;

      case STATE.LEVEL_COMPLETE:
        this.transitionTimer -= dt;
        if (this.transitionTimer <= 0) {
          if (this.currentLevel + 1 >= this.totalLevels) {
            this.state = STATE.WIN;
          } else {
            this._loadLevel(this.currentLevel + 1);
            this.state = STATE.PLAYING;
          }
        }
        break;

      case STATE.GAME_OVER:
        this.transitionTimer -= dt;
        if (this.transitionTimer <= 0 || this.inputSystem.consumeClick() || this.inputSystem.isKeyDown('Space')) {
          this._loadLevel(this.currentLevel);
          this.state = STATE.PLAYING;
        }
        break;

      case STATE.WIN:
        if (this.inputSystem.consumeClick() || this.inputSystem.isKeyDown('KeyR')) {
          this.deaths = 0;
          this.timer = 0;
          this._loadLevel(0);
          this.state = STATE.PLAYING;
        }
        if (this.inputSystem.isKeyDown('Escape')) {
          this.inputSystem.keys['Escape'] = false;
          this._returnToMenu();
        }
        break;

      case STATE.ENDLESS:
        this.endlessMode.update(dt);
        if (this.inputSystem.isKeyDown('Escape') || this._checkBackButtonTouch()) {
          this.inputSystem.keys['Escape'] = false;
          this._returnToMenu();
        }
        break;
    }
  }

  _updateModeSelect(dt) {
    if (this.inputSystem.isKeyDown('KeyW') || this.inputSystem.isKeyDown('ArrowUp')) {
      this.inputSystem.keys['KeyW'] = false;
      this.inputSystem.keys['ArrowUp'] = false;
      this.selectedModeIndex = 0;
    }
    if (this.inputSystem.isKeyDown('KeyS') || this.inputSystem.isKeyDown('ArrowDown')) {
      this.inputSystem.keys['KeyS'] = false;
      this.inputSystem.keys['ArrowDown'] = false;
      this.selectedModeIndex = 1;
    }

    const mouseY = this.inputSystem.mouse.y;
    const centerY = GAME_CONFIG.HEIGHT / 2;
    const normalBtnY = centerY - 30;
    const endlessBtnY = centerY + 70 + 40;

    if (mouseY >= normalBtnY - 48 && mouseY <= normalBtnY + 48) {
      this.selectedModeIndex = 0;
    } else if (mouseY >= endlessBtnY - 48 && mouseY <= endlessBtnY + 48) {
      this.selectedModeIndex = 1;
    }

    if (this.inputSystem.consumeClick() || this.inputSystem.isKeyDown('Space') || this.inputSystem.isKeyDown('Enter')) {
      this.inputSystem.keys['Space'] = false;
      this.inputSystem.keys['Enter'] = false;
      if (this.selectedModeIndex === 0) {
        this.state = STATE.DIFFICULTY_SELECT;
        this.selectedDifficultyIndex = 0;
        this.menuTime = 0;
      } else {
        this._startEndlessMode();
      }
    }

    if (this.inputSystem.isKeyDown('Escape')) {
      this.inputSystem.keys['Escape'] = false;
      this.state = STATE.MENU;
      this.menuTime = 0;
    }
  }

  _updateDifficultySelect(dt) {
    if (this.inputSystem.isKeyDown('KeyW') || this.inputSystem.isKeyDown('ArrowUp')) {
      this.inputSystem.keys['KeyW'] = false;
      this.inputSystem.keys['ArrowUp'] = false;
      this.selectedDifficultyIndex = Math.max(0, this.selectedDifficultyIndex - 1);
    }
    if (this.inputSystem.isKeyDown('KeyS') || this.inputSystem.isKeyDown('ArrowDown')) {
      this.inputSystem.keys['KeyS'] = false;
      this.inputSystem.keys['ArrowDown'] = false;
      this.selectedDifficultyIndex = Math.min(2, this.selectedDifficultyIndex + 1);
    }

    const mouseY = this.inputSystem.mouse.y;
    const startY = 170;
    const spacing = 130;
    for (let i = 0; i < 3; i++) {
      const btnY = startY + i * spacing;
      if (mouseY >= btnY - 45 && mouseY <= btnY + 45) {
        this.selectedDifficultyIndex = i;
      }
    }

    if (this.inputSystem.consumeClick() || this.inputSystem.isKeyDown('Space') || this.inputSystem.isKeyDown('Enter')) {
      this.inputSystem.keys['Space'] = false;
      this.inputSystem.keys['Enter'] = false;
      this._startNormalMode(this.selectedDifficultyIndex);
    }

    if (this.inputSystem.isKeyDown('Escape')) {
      this.inputSystem.keys['Escape'] = false;
      this.state = STATE.MODE_SELECT;
      this.selectedModeIndex = 0;
      this.menuTime = 0;
    }
  }

  _startNormalMode(difficulty) {
    this.gameMode = GAME_MODE.NORMAL;
    this.difficulty = difficulty;
    this.activeLevels = LEVELS_BY_DIFFICULTY[difficulty];
    this.totalLevels = this.activeLevels.length;
    this.deaths = 0;
    this.timer = 0;
    this._loadLevel(0);
    this.state = STATE.PLAYING;
  }

  _startEndlessMode() {
    this.gameMode = GAME_MODE.ENDLESS;
    this.endlessMode = new EndlessMode(this.ctx, this.inputSystem);
    this.state = STATE.ENDLESS;
  }

  _returnToMenu() {
    this.state = STATE.MENU;
    this.gameMode = null;
    this.endlessMode = null;
    this.menuTime = 0;
  }

  _updatePlaying(dt) {
    this.timer += dt;
    const player = this.player;

    if (!player.isGrappling) {
      const moveDir = (this.inputSystem.isKeyDown('KeyD') ? 1 : 0) - (this.inputSystem.isKeyDown('KeyA') ? 1 : 0);
      const control = player.isGrounded ? 1 : PLAYER_CONFIG.AIR_CONTROL;
      player.velocity.x += moveDir * PLAYER_CONFIG.MOVE_SPEED * control * dt * 8;
      player.velocity.x = Math.max(-PLAYER_CONFIG.MOVE_SPEED, Math.min(PLAYER_CONFIG.MOVE_SPEED, player.velocity.x));

      if (moveDir !== 0) player.facingRight = moveDir > 0;

      if (this.inputSystem.isKeyDown('Space') && player.isGrounded) {
        player.velocity.y = PLAYER_CONFIG.JUMP_FORCE;
        player.isGrounded = false;
      }
    }

    const mouseWorld = this.inputSystem.getMouseWorldPosition(
      this.renderSystem.camera.x,
      this.renderSystem.camera.y
    );
    this.grappleSystem.findNearest(mouseWorld, this.grapplePoints, player.position);

    if (this.inputSystem.consumeClick()) {
      if (player.isGrappling) {
        this.grappleSystem.detach(player);
      } else if (this.grappleSystem.nearestPoint) {
        this.grappleSystem.attach(player, this.grappleSystem.nearestPoint);
      }
    }

    if (player.isGrappling && !this.inputSystem.mouse.down) {
      this.grappleSystem.detach(player);
    }

    this.grappleSystem.update(player, dt, this.inputSystem);
    this.physicsSystem.update(player, dt);
    this.collisionSystem.update(player, this.platforms);

    for (const enemy of this.enemies) {
      enemy.update(dt);
    }

    if (this.collisionSystem.checkGoal(player, this.goal)) {
      this.state = STATE.LEVEL_COMPLETE;
      this.transitionTimer = 1.5;
    }

    const hitHazard =
      this.collisionSystem.checkDeath(player) ||
      this.collisionSystem.checkDeathWalls(player, this.deathWalls) ||
      this.collisionSystem.checkEnemies(player, this.enemies);

    if (hitHazard) {
      this.deaths++;
      this.state = STATE.GAME_OVER;
      this.transitionTimer = 1.0;
    }

    this.renderSystem.updateCamera(player, dt);

    if (this.inputSystem.isKeyDown('Escape') || this._checkBackButtonTouch()) {
      this.inputSystem.keys['Escape'] = false;
      this._returnToMenu();
    }
  }

  _checkBackButtonTouch() {
    if (!this._backBtnRect || !this.inputSystem.isTouchDevice) return false;
    const b = this._backBtnRect;
    const mx = this.inputSystem.mouse.x;
    const my = this.inputSystem.mouse.y;
    if (this.inputSystem.mouse.clicked && mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h) {
      this.inputSystem.consumeClick();
      return true;
    }
    return false;
  }

  _render(dt) {
    const ctx = this.ctx;

    switch (this.state) {
      case STATE.MENU:
        this._renderMenu(ctx);
        break;
      case STATE.MODE_SELECT:
        this._renderModeSelect(ctx);
        break;
      case STATE.DIFFICULTY_SELECT:
        this._renderDifficultySelect(ctx);
        break;
      case STATE.PLAYING:
        this.renderSystem.render(this._getGameState(), dt);
        if (this.inputSystem.isTouchDevice) this._renderBackButton(ctx);
        break;
      case STATE.LEVEL_COMPLETE:
        this.renderSystem.render(this._getGameState(), dt);
        this._renderOverlay(ctx, `Level ${this.currentLevel + 1} Complete!`, '#00ff88');
        break;
      case STATE.GAME_OVER: {
        this.renderSystem.render(this._getGameState(), dt);
        const deathMsg = this.difficulty >= DIFFICULTY.MEDIUM ? 'Died! Restarting...' : 'Fell! Restarting...';
        this._renderOverlay(ctx, deathMsg, '#ff4444');
        break;
      }
      case STATE.WIN:
        this._renderWin(ctx);
        break;
      case STATE.ENDLESS:
        this.endlessMode.render(dt);
        if (this.inputSystem.isTouchDevice) this._renderEndlessTouchHint(ctx);
        this._renderBackHint(ctx);
        break;
    }
  }

  _renderMenu(ctx) {
    ctx.fillStyle = GAME_CONFIG.BACKGROUND_COLOR;
    ctx.fillRect(0, 0, GAME_CONFIG.WIDTH, GAME_CONFIG.HEIGHT);

    this._renderMenuStars(ctx);

    ctx.fillStyle = '#e94560';
    ctx.font = 'bold 52px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('FANTASTIC SWING', GAME_CONFIG.WIDTH / 2, 170);

    ctx.fillStyle = '#ffd700';
    ctx.font = '22px monospace';
    ctx.fillText('Phuoc IT 95 Game', GAME_CONFIG.WIDTH / 2, 220);

    ctx.fillStyle = '#ffffff';
    ctx.font = '16px monospace';
    const controlsY = 290;
    ctx.fillText('Controls:', GAME_CONFIG.WIDTH / 2, controlsY);
    ctx.fillText('A / D - Move Left / Right', GAME_CONFIG.WIDTH / 2, controlsY + 30);
    ctx.fillText('Space - Jump / Flap', GAME_CONFIG.WIDTH / 2, controlsY + 55);
    ctx.fillText('Click - Attach / Detach Grapple', GAME_CONFIG.WIDTH / 2, controlsY + 80);
    ctx.fillText('Esc - Back to Menu', GAME_CONFIG.WIDTH / 2, controlsY + 105);

    const pulse = Math.sin(this.menuTime * 4) * 0.3 + 0.7;
    ctx.globalAlpha = pulse;
    ctx.fillStyle = '#00ff88';
    ctx.font = '22px monospace';
    ctx.fillText('Click or Press Space to Continue', GAME_CONFIG.WIDTH / 2, 520);
    ctx.globalAlpha = 1;
  }

  _renderMenuStars(ctx) {
    for (let i = 0; i < 50; i++) {
      const seed = i * 7919;
      const x = (seed * 13) % GAME_CONFIG.WIDTH;
      const y = (seed * 17) % GAME_CONFIG.HEIGHT;
      const size = (seed % 3) + 1;
      const alpha = 0.2 + Math.sin(this.menuTime * 2 + i) * 0.15;
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
      ctx.fillRect(x, y, size, size);
    }
  }

  _renderModeSelect(ctx) {
    ctx.fillStyle = GAME_CONFIG.BACKGROUND_COLOR;
    ctx.fillRect(0, 0, GAME_CONFIG.WIDTH, GAME_CONFIG.HEIGHT);

    this._renderMenuStars(ctx);

    ctx.fillStyle = '#e94560';
    ctx.font = 'bold 42px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SELECT MODE', GAME_CONFIG.WIDTH / 2, 100);

    const centerX = GAME_CONFIG.WIDTH / 2;
    const centerY = GAME_CONFIG.HEIGHT / 2;

    this._renderModeButton(ctx, centerX, centerY - 30, 'NORMAL MODE', [
      'Classic grappling hook adventure',
      '3 difficulty levels, 10 maps each',
      'Reach the goal to win!',
    ], this.selectedModeIndex === 0, '#00ff88');

    this._renderModeButton(ctx, centerX, centerY + 70 + 40, 'ENDLESS MODE', [
      'Flappy Bird-style endless runner',
      'Fly through pipes - don\'t touch!',
      'How far can you go?',
    ], this.selectedModeIndex === 1, '#ffd700');

    ctx.fillStyle = '#888888';
    ctx.font = '14px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('W/S or Arrows to switch  |  Click / Space / Enter to select  |  Esc: back', GAME_CONFIG.WIDTH / 2, GAME_CONFIG.HEIGHT - 30);
  }

  _renderDifficultySelect(ctx) {
    ctx.fillStyle = GAME_CONFIG.BACKGROUND_COLOR;
    ctx.fillRect(0, 0, GAME_CONFIG.WIDTH, GAME_CONFIG.HEIGHT);

    this._renderMenuStars(ctx);

    ctx.fillStyle = '#e94560';
    ctx.font = 'bold 38px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SELECT DIFFICULTY', GAME_CONFIG.WIDTH / 2, 80);

    const centerX = GAME_CONFIG.WIDTH / 2;
    const startY = 170;
    const spacing = 130;

    const difficulties = [
      {
        title: 'EASY',
        desc: ['Classic grappling hook platformer', '10 maps with increasing length', 'No hazards - pure skill!'],
        color: '#00ff88',
      },
      {
        title: 'MEDIUM',
        desc: ['Red death walls added!', 'Touch red walls = instant death', '10 maps - watch your path!'],
        color: '#ffaa00',
      },
      {
        title: 'HARD',
        desc: ['Red walls + patrolling enemies!', 'Enemies loop on fixed paths', '10 maps - ultimate challenge!'],
        color: '#ff4444',
      },
    ];

    for (let i = 0; i < 3; i++) {
      const d = difficulties[i];
      this._renderModeButton(ctx, centerX, startY + i * spacing, d.title, d.desc, this.selectedDifficultyIndex === i, d.color);
    }

    ctx.fillStyle = '#888888';
    ctx.font = '14px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('W/S or Arrows to switch  |  Click / Space / Enter to select  |  Esc: back', GAME_CONFIG.WIDTH / 2, GAME_CONFIG.HEIGHT - 30);
  }

  _renderModeButton(ctx, x, y, title, descriptions, selected, accentColor) {
    const btnW = 500;
    const btnH = 95;
    const bx = x - btnW / 2;
    const by = y - btnH / 2;

    if (selected) {
      ctx.fillStyle = 'rgba(233, 69, 96, 0.12)';
      ctx.strokeStyle = accentColor;
      ctx.lineWidth = 3;
    } else {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
      ctx.strokeStyle = '#444444';
      ctx.lineWidth = 1;
    }

    ctx.beginPath();
    ctx.roundRect(bx, by, btnW, btnH, 10);
    ctx.fill();
    ctx.stroke();

    if (selected) {
      const rgb = accentColor === '#00ff88' ? '0,255,136' :
                  accentColor === '#ffaa00' ? '255,170,0' :
                  accentColor === '#ffd700' ? '255,215,0' : '255,68,68';
      const glow = Math.sin(this.menuTime * 3) * 0.1 + 0.15;
      ctx.fillStyle = `rgba(${rgb}, ${glow})`;
      ctx.beginPath();
      ctx.roundRect(bx, by, btnW, btnH, 10);
      ctx.fill();

      ctx.fillStyle = accentColor;
      ctx.font = 'bold 14px monospace';
      ctx.textAlign = 'left';
      ctx.fillText('>', bx + 12, y + 2);
    }

    ctx.fillStyle = selected ? accentColor : '#aaaaaa';
    ctx.font = 'bold 22px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(title, x, y - 15);

    ctx.fillStyle = selected ? '#cccccc' : '#666666';
    ctx.font = '13px monospace';
    for (let i = 0; i < descriptions.length; i++) {
      ctx.fillText(descriptions[i], x, y + 10 + i * 18);
    }
  }

  _renderBackHint(ctx) {
    if (this.inputSystem.isTouchDevice) {
      this._renderBackButton(ctx);
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.3)';
      ctx.font = '12px monospace';
      ctx.textAlign = 'left';
      ctx.fillText('Esc - Menu', 15, GAME_CONFIG.HEIGHT - 15);
    }
  }

  _renderBackButton(ctx) {
    const bx = 10, by = 10, bw = 60, bh = 36;
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 8);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.3)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 8);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('BACK', bx + bw / 2, by + bh / 2 + 5);
    this._backBtnRect = { x: bx, y: by, w: bw, h: bh };
  }

  _renderEndlessTouchHint(ctx) {
    const w = GAME_CONFIG.WIDTH;
    const h = GAME_CONFIG.HEIGHT;
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.font = '14px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('Tap anywhere to flap', w / 2, h - 20);
  }

  _renderOverlay(ctx, text, color) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(0, 0, GAME_CONFIG.WIDTH, GAME_CONFIG.HEIGHT);

    ctx.fillStyle = color;
    ctx.font = 'bold 36px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(text, GAME_CONFIG.WIDTH / 2, GAME_CONFIG.HEIGHT / 2);
  }

  _renderWin(ctx) {
    ctx.fillStyle = GAME_CONFIG.BACKGROUND_COLOR;
    ctx.fillRect(0, 0, GAME_CONFIG.WIDTH, GAME_CONFIG.HEIGHT);

    this._renderMenuStars(ctx);

    ctx.fillStyle = '#00ff88';
    ctx.font = 'bold 48px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('YOU WIN!', GAME_CONFIG.WIDTH / 2, 160);

    const dName = DIFFICULTY_NAMES[this.difficulty];
    const dColor = this.difficulty === 2 ? '#ff4444' : this.difficulty === 1 ? '#ffaa00' : '#00ff88';
    ctx.fillStyle = dColor;
    ctx.font = '24px monospace';
    ctx.fillText(`Difficulty: ${dName}`, GAME_CONFIG.WIDTH / 2, 210);

    ctx.fillStyle = '#ffffff';
    ctx.font = '22px monospace';
    ctx.fillText(`Time: ${this.timer.toFixed(1)}s`, GAME_CONFIG.WIDTH / 2, 270);
    ctx.fillText(`Deaths: ${this.deaths}`, GAME_CONFIG.WIDTH / 2, 305);
    ctx.fillText(`Levels: ${this.totalLevels}`, GAME_CONFIG.WIDTH / 2, 340);

    ctx.fillStyle = '#ffcc00';
    ctx.font = '18px monospace';
    ctx.fillText('Click or Press R to Play Again', GAME_CONFIG.WIDTH / 2, 420);
    ctx.fillText('Press Esc to Return to Menu', GAME_CONFIG.WIDTH / 2, 450);
  }

  _loadLevel(index) {
    this.currentLevel = index;
    const level = this.activeLevels[index];

    this.player = new Player(level.playerStart.x, level.playerStart.y);
    this.platforms = level.platforms.map(p => ({ ...p }));
    this.grapplePoints = level.grapplePoints.map(p => new GrapplePoint(p.x, p.y));
    this.goal = { ...level.goal };
    this.deathWalls = (level.deathWalls || []).map(w => ({ ...w }));
    this.enemies = (level.enemies || []).map(e =>
      new Enemy(e.path.map(p => ({ ...p })), e.speed)
    );

    this.grappleSystem.detach(this.player);
    this.grappleSystem.anchor = null;
    this.renderSystem.camera.x = level.playerStart.x - GAME_CONFIG.WIDTH / 2;
    this.renderSystem.camera.y = level.playerStart.y - GAME_CONFIG.HEIGHT / 2;
  }

  _getGameState() {
    return {
      player: this.player,
      platforms: this.platforms,
      grapplePoints: this.grapplePoints,
      grappleSystem: this.grappleSystem,
      goal: this.goal,
      deathWalls: this.deathWalls,
      enemies: this.enemies,
      currentLevel: this.currentLevel,
      totalLevels: this.totalLevels,
      timer: this.timer,
      deaths: this.deaths,
      difficultyName: DIFFICULTY_NAMES[this.difficulty],
      inputSystem: this.inputSystem,
    };
  }
}
