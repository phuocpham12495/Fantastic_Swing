import { GAME_CONFIG, ENDLESS_CONFIG, PLAYER_CONFIG } from '../config/index.js';
import { clamp } from '../utils/GameMath.js';

const ENDLESS_STATE = {
  READY: 'READY',
  PLAYING: 'PLAYING',
  DEAD: 'DEAD',
};

export class EndlessMode {
  constructor(ctx, inputSystem) {
    this.ctx = ctx;
    this.input = inputSystem;
    this.state = ENDLESS_STATE.READY;
    this.time = 0;

    this.player = {
      x: ENDLESS_CONFIG.PLAYER_X,
      y: GAME_CONFIG.HEIGHT / 2,
      vy: 0,
      width: PLAYER_CONFIG.WIDTH,
      height: PLAYER_CONFIG.HEIGHT,
      rotation: 0,
      facingRight: true,
    };

    this.pipes = [];
    this.score = 0;
    this.bestScore = 0;
    this.scrollSpeed = ENDLESS_CONFIG.SCROLL_SPEED;
    this.distanceTraveled = 0;
    this.flashTimer = 0;

    this._spawnInitialPipes();
  }

  reset() {
    this.state = ENDLESS_STATE.READY;
    this.player.x = ENDLESS_CONFIG.PLAYER_X;
    this.player.y = GAME_CONFIG.HEIGHT / 2;
    this.player.vy = 0;
    this.player.rotation = 0;
    this.pipes = [];
    this.score = 0;
    this.scrollSpeed = ENDLESS_CONFIG.SCROLL_SPEED;
    this.distanceTraveled = 0;
    this.flashTimer = 0;
    this.time = 0;
    this._spawnInitialPipes();
  }

  _spawnInitialPipes() {
    const startX = GAME_CONFIG.WIDTH + 100;
    for (let i = 0; i < 4; i++) {
      this._addPipe(startX + i * ENDLESS_CONFIG.PIPE_SPACING);
    }
  }

  _addPipe(x) {
    const minTop = ENDLESS_CONFIG.MIN_PIPE_HEIGHT;
    const maxTop = GAME_CONFIG.HEIGHT - ENDLESS_CONFIG.PIPE_GAP - ENDLESS_CONFIG.MIN_PIPE_HEIGHT;
    const topHeight = minTop + Math.random() * (maxTop - minTop);
    this.pipes.push({
      x,
      topHeight,
      bottomY: topHeight + ENDLESS_CONFIG.PIPE_GAP,
      passed: false,
    });
  }

  update(dt) {
    this.time += dt;

    switch (this.state) {
      case ENDLESS_STATE.READY:
        this._updateReady(dt);
        break;
      case ENDLESS_STATE.PLAYING:
        this._updatePlaying(dt);
        break;
      case ENDLESS_STATE.DEAD:
        this._updateDead(dt);
        break;
    }
  }

  _updateReady(dt) {
    this.player.y = GAME_CONFIG.HEIGHT / 2 + Math.sin(this.time * 3) * 10;
    if (this.input.consumeClick() || this.input.isKeyDown('Space')) {
      this.state = ENDLESS_STATE.PLAYING;
      this.player.vy = ENDLESS_CONFIG.FLAP_FORCE;
    }
  }

  _updatePlaying(dt) {
    if (this.input.consumeClick() || this.input.isKeyDown('Space')) {
      this.player.vy = ENDLESS_CONFIG.FLAP_FORCE;
      this.input.keys['Space'] = false;
    }

    this.player.vy += ENDLESS_CONFIG.GRAVITY * dt;
    this.player.vy = clamp(this.player.vy, -800, ENDLESS_CONFIG.MAX_FALL_SPEED);
    this.player.y += this.player.vy * dt;

    this.player.rotation = clamp(this.player.vy / 600, -0.5, 1.0) * 0.5;

    this.distanceTraveled += this.scrollSpeed * dt;
    if (this.score > 0 && this.score % ENDLESS_CONFIG.SPEED_INCREMENT_INTERVAL === 0) {
      this.scrollSpeed = Math.min(
        ENDLESS_CONFIG.MAX_SPEED,
        ENDLESS_CONFIG.SCROLL_SPEED + Math.floor(this.score / ENDLESS_CONFIG.SPEED_INCREMENT_INTERVAL) * ENDLESS_CONFIG.SPEED_INCREMENT
      );
    }

    for (const pipe of this.pipes) {
      pipe.x -= this.scrollSpeed * dt;
    }

    this.pipes = this.pipes.filter(p => p.x + ENDLESS_CONFIG.PIPE_WIDTH > -50);

    const lastPipe = this.pipes[this.pipes.length - 1];
    if (lastPipe && lastPipe.x < GAME_CONFIG.WIDTH - ENDLESS_CONFIG.PIPE_SPACING + 50) {
      this._addPipe(lastPipe.x + ENDLESS_CONFIG.PIPE_SPACING);
    }

    for (const pipe of this.pipes) {
      if (!pipe.passed && pipe.x + ENDLESS_CONFIG.PIPE_WIDTH < this.player.x) {
        pipe.passed = true;
        this.score++;
        this.flashTimer = 0.15;
      }
    }
    if (this.flashTimer > 0) this.flashTimer -= dt;

    if (this._checkCollision()) {
      this.state = ENDLESS_STATE.DEAD;
      if (this.score > this.bestScore) this.bestScore = this.score;
      this.flashTimer = 0;
    }
  }

  _updateDead(dt) {
    this.player.vy += ENDLESS_CONFIG.GRAVITY * dt * 0.5;
    this.player.y += this.player.vy * dt * 0.3;
    this.player.rotation += dt * 5;

    if (this.input.consumeClick() || this.input.isKeyDown('Space')) {
      this.input.keys['Space'] = false;
      this.reset();
    }
  }

  _checkCollision() {
    const p = this.player;
    const hw = p.width / 2;
    const hh = p.height / 2;

    if (p.y - hh < 0 || p.y + hh > GAME_CONFIG.HEIGHT) return true;

    for (const pipe of this.pipes) {
      const pipeRight = pipe.x + ENDLESS_CONFIG.PIPE_WIDTH;
      if (p.x + hw > pipe.x && p.x - hw < pipeRight) {
        if (p.y - hh < pipe.topHeight || p.y + hh > pipe.bottomY) {
          return true;
        }
      }
    }
    return false;
  }

  render(dt) {
    const ctx = this.ctx;

    ctx.fillStyle = GAME_CONFIG.BACKGROUND_COLOR;
    ctx.fillRect(0, 0, GAME_CONFIG.WIDTH, GAME_CONFIG.HEIGHT);

    this._renderStars(ctx);
    this._renderPipes(ctx);
    this._renderPlayer(ctx);
    this._renderScore(ctx);

    if (this.state === ENDLESS_STATE.READY) {
      this._renderReadyOverlay(ctx);
    } else if (this.state === ENDLESS_STATE.DEAD) {
      this._renderDeadOverlay(ctx);
    }
  }

  _renderStars(ctx) {
    const offset = this.distanceTraveled * 0.05;
    for (let i = 0; i < 40; i++) {
      const seed = i * 7919;
      const baseX = (seed * 13) % GAME_CONFIG.WIDTH;
      const x = ((baseX - offset) % GAME_CONFIG.WIDTH + GAME_CONFIG.WIDTH) % GAME_CONFIG.WIDTH;
      const y = (seed * 17) % GAME_CONFIG.HEIGHT;
      const size = (seed % 3) + 1;
      const alpha = 0.3 + Math.sin(this.time * 2 + i) * 0.2;
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
      ctx.fillRect(x, y, size, size);
    }
  }

  _renderPipes(ctx) {
    for (const pipe of this.pipes) {
      const pw = ENDLESS_CONFIG.PIPE_WIDTH;
      const capH = ENDLESS_CONFIG.PIPE_CAP_HEIGHT;
      const capOver = ENDLESS_CONFIG.PIPE_CAP_OVERHANG;

      ctx.fillStyle = ENDLESS_CONFIG.PIPE_COLOR_TOP;
      ctx.fillRect(pipe.x, 0, pw, pipe.topHeight);

      ctx.fillStyle = '#1a5276';
      ctx.fillRect(pipe.x - capOver, pipe.topHeight - capH, pw + capOver * 2, capH);
      ctx.strokeStyle = ENDLESS_CONFIG.PIPE_BORDER_COLOR;
      ctx.lineWidth = 2;
      ctx.strokeRect(pipe.x - capOver, pipe.topHeight - capH, pw + capOver * 2, capH);
      ctx.strokeRect(pipe.x, 0, pw, pipe.topHeight - capH);

      const shimX = pipe.x + 4;
      const shimW = 6;
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.fillRect(shimX, 0, shimW, pipe.topHeight - capH);

      ctx.fillStyle = ENDLESS_CONFIG.PIPE_COLOR_BOTTOM;
      const bottomH = GAME_CONFIG.HEIGHT - pipe.bottomY;
      ctx.fillRect(pipe.x, pipe.bottomY, pw, bottomH);

      ctx.fillStyle = '#1a5276';
      ctx.fillRect(pipe.x - capOver, pipe.bottomY, pw + capOver * 2, capH);
      ctx.strokeStyle = ENDLESS_CONFIG.PIPE_BORDER_COLOR;
      ctx.lineWidth = 2;
      ctx.strokeRect(pipe.x - capOver, pipe.bottomY, pw + capOver * 2, capH);
      ctx.strokeRect(pipe.x, pipe.bottomY + capH, pw, bottomH - capH);

      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.fillRect(shimX, pipe.bottomY + capH, shimW, bottomH - capH);
    }
  }

  _renderPlayer(ctx) {
    const p = this.player;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);

    ctx.fillStyle = PLAYER_CONFIG.COLOR;
    ctx.fillRect(-p.width / 2, -p.height / 2, p.width, p.height);

    ctx.fillStyle = '#ff6b6b';
    ctx.fillRect(-p.width / 2, -p.height / 2, p.width, 12);

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(4 - 3, -p.height / 2 + 3, 6, 6);

    if (this.state === ENDLESS_STATE.PLAYING && this.player.vy < -100) {
      ctx.strokeStyle = '#ffcc00';
      ctx.lineWidth = 2;
      ctx.strokeRect(-p.width / 2 - 1, -p.height / 2 - 1, p.width + 2, p.height + 2);
    }

    ctx.restore();
  }

  _renderScore(ctx) {
    if (this.flashTimer > 0) {
      ctx.fillStyle = `rgba(0, 255, 136, ${this.flashTimer / 0.15 * 0.3})`;
      ctx.fillRect(0, 0, GAME_CONFIG.WIDTH, GAME_CONFIG.HEIGHT);
    }

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 56px monospace';
    ctx.textAlign = 'center';
    ctx.strokeStyle = 'rgba(0,0,0,0.5)';
    ctx.lineWidth = 4;
    ctx.strokeText(this.score.toString(), GAME_CONFIG.WIDTH / 2, 70);
    ctx.fillText(this.score.toString(), GAME_CONFIG.WIDTH / 2, 70);
    ctx.lineWidth = 1;
  }

  _renderReadyOverlay(ctx) {
    ctx.fillStyle = '#ffd700';
    ctx.font = 'bold 28px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('ENDLESS MODE', GAME_CONFIG.WIDTH / 2, GAME_CONFIG.HEIGHT / 2 - 60);

    ctx.fillStyle = '#ffffff';
    ctx.font = '18px monospace';
    ctx.fillText('Click or Press Space to Flap', GAME_CONFIG.WIDTH / 2, GAME_CONFIG.HEIGHT / 2 - 20);
    ctx.fillText('Navigate through the pipes!', GAME_CONFIG.WIDTH / 2, GAME_CONFIG.HEIGHT / 2 + 15);

    const pulse = Math.sin(this.time * 4) * 0.3 + 0.7;
    ctx.globalAlpha = pulse;
    ctx.fillStyle = '#00ff88';
    ctx.font = '22px monospace';
    ctx.fillText('Click or Space to Start', GAME_CONFIG.WIDTH / 2, GAME_CONFIG.HEIGHT / 2 + 70);
    ctx.globalAlpha = 1;

    if (this.bestScore > 0) {
      ctx.fillStyle = '#ffcc00';
      ctx.font = '16px monospace';
      ctx.fillText(`Best: ${this.bestScore}`, GAME_CONFIG.WIDTH / 2, GAME_CONFIG.HEIGHT / 2 + 110);
    }
  }

  _renderDeadOverlay(ctx) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.fillRect(0, 0, GAME_CONFIG.WIDTH, GAME_CONFIG.HEIGHT);

    const panelW = 340;
    const panelH = 240;
    const px = (GAME_CONFIG.WIDTH - panelW) / 2;
    const py = (GAME_CONFIG.HEIGHT - panelH) / 2 - 20;

    ctx.fillStyle = 'rgba(26, 26, 46, 0.95)';
    ctx.strokeStyle = '#e94560';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(px, py, panelW, panelH, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ff4444';
    ctx.font = 'bold 36px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('GAME OVER', GAME_CONFIG.WIDTH / 2, py + 50);

    ctx.fillStyle = '#ffffff';
    ctx.font = '22px monospace';
    ctx.fillText(`Score: ${this.score}`, GAME_CONFIG.WIDTH / 2, py + 100);

    ctx.fillStyle = '#ffd700';
    ctx.font = '18px monospace';
    ctx.fillText(`Best: ${this.bestScore}`, GAME_CONFIG.WIDTH / 2, py + 135);

    const pulse = Math.sin(this.time * 4) * 0.3 + 0.7;
    ctx.globalAlpha = pulse;
    ctx.fillStyle = '#00ff88';
    ctx.font = '18px monospace';
    ctx.fillText('Click or Space to Retry', GAME_CONFIG.WIDTH / 2, py + 195);
    ctx.globalAlpha = 1;
  }

  get isFinished() {
    return false;
  }
}
