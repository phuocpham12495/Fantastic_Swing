import { HAZARD_CONFIG } from '../config/index.js';

export class Enemy {
  constructor(path, speed = HAZARD_CONFIG.ENEMY_BASE_SPEED) {
    this.path = path;
    this.speed = speed;
    this.width = HAZARD_CONFIG.ENEMY_WIDTH;
    this.height = HAZARD_CONFIG.ENEMY_HEIGHT;
    this.currentIndex = 0;
    this.t = 0;
    this.position = { x: path[0].x, y: path[0].y };
    this.prevPositions = [];
  }

  update(dt) {
    if (this.path.length < 2) return;

    this.prevPositions.push({ x: this.position.x, y: this.position.y });
    if (this.prevPositions.length > 6) this.prevPositions.shift();

    const curr = this.path[this.currentIndex];
    const next = this.path[(this.currentIndex + 1) % this.path.length];
    const dx = next.x - curr.x;
    const dy = next.y - curr.y;
    const segLen = Math.sqrt(dx * dx + dy * dy);

    if (segLen > 0) {
      this.t += (this.speed * dt) / segLen;
    }

    while (this.t >= 1) {
      this.t -= 1;
      this.currentIndex = (this.currentIndex + 1) % this.path.length;
    }

    const a = this.path[this.currentIndex];
    const b = this.path[(this.currentIndex + 1) % this.path.length];
    this.position.x = a.x + (b.x - a.x) * this.t;
    this.position.y = a.y + (b.y - a.y) * this.t;
  }

  get bounds() {
    return {
      x: this.position.x - this.width / 2,
      y: this.position.y - this.height / 2,
      width: this.width,
      height: this.height,
      left: this.position.x - this.width / 2,
      right: this.position.x + this.width / 2,
      top: this.position.y - this.height / 2,
      bottom: this.position.y + this.height / 2,
    };
  }
}
