import { GAME_CONFIG, PLAYER_CONFIG, GRAPPLE_CONFIG, LEVEL_CONFIG, HAZARD_CONFIG } from '../config/index.js';
import { distanceBetween } from '../utils/GameMath.js';

export class RenderSystem {
  constructor(ctx) {
    this.ctx = ctx;
    this.camera = { x: 0, y: 0 };
    this.time = 0;
  }

  updateCamera(player, dt) {
    const targetX = player.position.x - GAME_CONFIG.WIDTH / 2;
    const targetY = player.position.y - GAME_CONFIG.HEIGHT / 2 - 50;
    this.camera.x += (targetX - this.camera.x) * GAME_CONFIG.CAMERA_LERP;
    this.camera.y += (targetY - this.camera.y) * GAME_CONFIG.CAMERA_LERP;
  }

  render(gameState, dt) {
    this.time += dt;
    const ctx = this.ctx;
    const cam = this.camera;

    ctx.fillStyle = GAME_CONFIG.BACKGROUND_COLOR;
    ctx.fillRect(0, 0, GAME_CONFIG.WIDTH, GAME_CONFIG.HEIGHT);

    this._renderParallaxBG(ctx, cam);

    ctx.save();
    ctx.translate(-cam.x, -cam.y);

    this._renderPlatforms(ctx, gameState.platforms);
    if (gameState.deathWalls) this._renderDeathWalls(ctx, gameState.deathWalls);
    if (gameState.enemies) this._renderEnemies(ctx, gameState.enemies);
    this._renderGoal(ctx, gameState.goal);
    this._renderGrapplePoints(ctx, gameState.grapplePoints, gameState.player);
    this._renderGrappleLine(ctx, gameState.player, gameState.grappleSystem);
    this._renderPlayer(ctx, gameState.player);

    ctx.restore();

    this._renderUI(ctx, gameState);
  }

  _renderParallaxBG(ctx, cam) {
    ctx.fillStyle = '#0f0f23';
    const starCount = 60;
    for (let i = 0; i < starCount; i++) {
      const seed = i * 7919;
      const x = ((seed * 13) % GAME_CONFIG.WIDTH) - (cam.x * 0.1) % GAME_CONFIG.WIDTH;
      const y = ((seed * 17) % GAME_CONFIG.HEIGHT) - (cam.y * 0.05) % GAME_CONFIG.HEIGHT;
      const size = (seed % 3) + 1;
      const alpha = 0.3 + Math.sin(this.time * 2 + i) * 0.2;
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
      ctx.fillRect(((x % GAME_CONFIG.WIDTH) + GAME_CONFIG.WIDTH) % GAME_CONFIG.WIDTH, ((y % GAME_CONFIG.HEIGHT) + GAME_CONFIG.HEIGHT) % GAME_CONFIG.HEIGHT, size, size);
    }
  }

  _renderPlatforms(ctx, platforms) {
    for (const p of platforms) {
      ctx.fillStyle = LEVEL_CONFIG.PLATFORM_COLOR;
      ctx.fillRect(p.x, p.y, p.width, p.height);

      ctx.strokeStyle = LEVEL_CONFIG.PLATFORM_BORDER_COLOR;
      ctx.lineWidth = 2;
      ctx.strokeRect(p.x, p.y, p.width, p.height);

      ctx.fillStyle = '#1a5276';
      ctx.fillRect(p.x, p.y, p.width, 4);
    }
  }

  _renderDeathWalls(ctx, walls) {
    for (const w of walls) {
      const pulse = Math.sin(this.time * 4) * 0.15 + 0.85;

      ctx.fillStyle = HAZARD_CONFIG.DEATH_WALL_GLOW_COLOR;
      ctx.fillRect(w.x - 4, w.y - 4, w.width + 8, w.height + 8);

      ctx.globalAlpha = pulse;
      ctx.fillStyle = HAZARD_CONFIG.DEATH_WALL_COLOR;
      ctx.fillRect(w.x, w.y, w.width, w.height);
      ctx.globalAlpha = 1;

      ctx.strokeStyle = HAZARD_CONFIG.DEATH_WALL_BORDER_COLOR;
      ctx.lineWidth = 2;
      ctx.strokeRect(w.x, w.y, w.width, w.height);

      const stripeGap = 12;
      ctx.strokeStyle = 'rgba(255, 100, 100, 0.3)';
      ctx.lineWidth = 1;
      ctx.save();
      ctx.beginPath();
      ctx.rect(w.x, w.y, w.width, w.height);
      ctx.clip();
      for (let d = -w.height; d < w.width + w.height; d += stripeGap) {
        ctx.moveTo(w.x + d, w.y);
        ctx.lineTo(w.x + d - w.height, w.y + w.height);
      }
      ctx.stroke();
      ctx.restore();
    }
  }

  _renderEnemies(ctx, enemies) {
    for (const e of enemies) {
      for (let i = 0; i < e.prevPositions.length; i++) {
        const pp = e.prevPositions[i];
        const alpha = (i + 1) / (e.prevPositions.length + 1) * 0.3;
        const size = e.width * 0.6;
        ctx.fillStyle = `rgba(255, 51, 51, ${alpha})`;
        ctx.fillRect(pp.x - size / 2, pp.y - size / 2, size, size);
      }

      const ex = e.position.x;
      const ey = e.position.y;
      const ew = e.width;
      const eh = e.height;

      const pulse = Math.sin(this.time * 6) * 0.15 + 0.85;
      ctx.globalAlpha = pulse;

      ctx.fillStyle = HAZARD_CONFIG.ENEMY_COLOR;
      ctx.beginPath();
      ctx.arc(ex, ey, ew / 2, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = HAZARD_CONFIG.ENEMY_BORDER_COLOR;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.globalAlpha = 1;

      ctx.fillStyle = HAZARD_CONFIG.ENEMY_EYE_COLOR;
      ctx.fillRect(ex - 5, ey - 4, 4, 4);
      ctx.fillRect(ex + 1, ey - 4, 4, 4);

      ctx.fillStyle = '#cc0000';
      ctx.fillRect(ex - 4, ey + 1, 8, 2);
    }
  }

  _renderGoal(ctx, goal) {
    if (!goal) return;
    const pulse = Math.sin(this.time * 3) * 0.3 + 0.7;
    ctx.fillStyle = LEVEL_CONFIG.GOAL_COLOR;
    ctx.globalAlpha = pulse;
    ctx.fillRect(goal.x, goal.y, goal.width, goal.height);
    ctx.globalAlpha = 1;

    ctx.strokeStyle = '#00cc66';
    ctx.lineWidth = 2;
    ctx.strokeRect(goal.x, goal.y, goal.width, goal.height);

    ctx.fillStyle = '#ffffff';
    ctx.font = '14px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('GOAL', goal.x + goal.width / 2, goal.y + goal.height / 2 + 5);
  }

  _renderGrapplePoints(ctx, points, player) {
    for (const point of points) {
      const dist = distanceBetween(player.position, point.position);
      const inRange = dist <= GRAPPLE_CONFIG.MAX_RANGE;

      if (inRange && !point.isActive) {
        const pulse = Math.sin(this.time * 4 + point.pulsePhase) * 5 + 15;
        ctx.beginPath();
        ctx.arc(point.position.x, point.position.y, pulse, 0, Math.PI * 2);
        ctx.fillStyle = GRAPPLE_CONFIG.ATTACH_INDICATOR_COLOR;
        ctx.fill();
      }

      ctx.beginPath();
      ctx.arc(point.position.x, point.position.y, point.radius, 0, Math.PI * 2);
      ctx.fillStyle = point.isActive ? '#ff6600' : (inRange ? GRAPPLE_CONFIG.POINT_COLOR : '#666666');
      ctx.fill();

      ctx.strokeStyle = point.isActive ? '#ffaa00' : '#888888';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  _renderGrappleLine(ctx, player, grappleSystem) {
    if (!player.isGrappling || !grappleSystem.anchor) return;

    const anchor = grappleSystem.anchor.position;

    ctx.beginPath();
    ctx.moveTo(player.position.x, player.position.y);
    ctx.lineTo(anchor.x, anchor.y);
    ctx.strokeStyle = GRAPPLE_CONFIG.ROPE_COLOR;
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 4]);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  _renderPlayer(ctx, player) {
    const x = player.position.x;
    const y = player.position.y;
    const w = player.width;
    const h = player.height;

    ctx.fillStyle = PLAYER_CONFIG.COLOR;
    ctx.fillRect(x - w / 2, y - h / 2, w, h);

    ctx.fillStyle = '#ff6b6b';
    ctx.fillRect(x - w / 2, y - h / 2, w, 12);

    const eyeOffset = player.facingRight ? 4 : -4;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x + eyeOffset - 3, y - h / 2 + 3, 6, 6);

    if (player.isGrappling) {
      ctx.strokeStyle = '#ffcc00';
      ctx.lineWidth = 2;
      ctx.strokeRect(x - w / 2 - 1, y - h / 2 - 1, w + 2, h + 2);
    }
  }

  _renderUI(ctx, gameState) {
    const hudW = gameState.difficultyName ? 240 : 200;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.fillRect(10, 10, hudW, gameState.difficultyName ? 90 : 70);

    ctx.fillStyle = '#ffffff';
    ctx.font = '16px monospace';
    ctx.textAlign = 'left';

    let yOff = 35;
    if (gameState.difficultyName) {
      const dColor = gameState.difficultyName === 'Hard' ? '#ff4444' :
                      gameState.difficultyName === 'Medium' ? '#ffaa00' : '#00ff88';
      ctx.fillStyle = dColor;
      ctx.fillText(`${gameState.difficultyName}`, 20, yOff);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(` - Lv ${gameState.currentLevel + 1}/${gameState.totalLevels}`, 20 + ctx.measureText(`${gameState.difficultyName}`).width, yOff);
      yOff += 20;
    } else {
      ctx.fillText(`Level: ${gameState.currentLevel + 1} / ${gameState.totalLevels}`, 20, yOff);
      yOff += 20;
    }

    ctx.fillStyle = '#ffffff';
    ctx.fillText(`Time: ${gameState.timer.toFixed(1)}s`, 20, yOff);
    yOff += 20;
    ctx.fillText(`Deaths: ${gameState.deaths}`, 20, yOff);

    if (gameState.inputSystem && gameState.inputSystem.isTouchDevice) {
      this._renderTouchControls(ctx, gameState.inputSystem);
    } else {
      ctx.fillStyle = '#ffcc00';
      ctx.font = '12px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('A/D: Move | Space: Jump | Click: Grapple | Esc: Menu', GAME_CONFIG.WIDTH / 2, GAME_CONFIG.HEIGHT - 15);
    }
  }

  _renderTouchControls(ctx, inputSystem) {
    const zones = inputSystem.touchZones;
    const btns = inputSystem.touchButtons;
    const labels = { left: '<', right: '>', jump: 'JMP', grapple: 'GRP' };
    const colors = { left: '#4488ff', right: '#4488ff', jump: '#00ff88', grapple: '#ffd700' };

    for (const [name, z] of Object.entries(zones)) {
      const active = btns[name];
      ctx.fillStyle = active ? `rgba(255,255,255,0.25)` : `rgba(255,255,255,0.10)`;
      ctx.beginPath();
      ctx.roundRect(z.x, z.y, z.w, z.h, 12);
      ctx.fill();

      ctx.strokeStyle = active ? colors[name] : 'rgba(255,255,255,0.25)';
      ctx.lineWidth = active ? 3 : 1.5;
      ctx.beginPath();
      ctx.roundRect(z.x, z.y, z.w, z.h, 12);
      ctx.stroke();

      ctx.fillStyle = active ? '#ffffff' : colors[name];
      ctx.font = 'bold 18px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(labels[name], z.x + z.w / 2, z.y + z.h / 2 + 6);
    }
  }
}
